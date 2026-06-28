import { useState, useEffect } from 'react';
import { Trash2, ChevronDown, ChevronUp } from 'lucide-react';
import api from '../utils/api.js';

export default function History() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [expanded, setExpanded] = useState(null);
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({});

  const fetchHistory = async (p = 1) => {
    setLoading(true);
    try {
      const { data } = await api.get(`/history?page=${p}&limit=10`);
      setRecords(data.recommendations);
      setPagination(data.pagination);
    } catch {}
    finally { setLoading(false); }
  };

  useEffect(() => { fetchHistory(page); }, [page]);

  const handleDelete = async (id) => {
    if (!confirm('Delete this recommendation?')) return;
    try {
      await api.delete(`/history/${id}`);
      setRecords((r) => r.filter((rec) => rec._id !== id));
    } catch {}
  };

  if (loading) return <p className="text-gray-500 text-sm">Loading history...</p>;

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Recommendation History</h1>
        <p className="text-gray-600 mt-1">All your past soil analyses and crop recommendations.</p>
      </div>

      {records.length === 0 ? (
        <div className="card text-center py-16 text-gray-400">
          <p>No recommendations yet.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {records.map((rec, i) => (
            <div key={rec._id} className="card">
              <div
                className="flex items-center justify-between cursor-pointer"
                onClick={() => setExpanded(expanded === i ? null : i)}
              >
                <div>
                  <p className="font-semibold text-gray-900">
                    {rec.results?.[0]?.crop || 'N/A'}{' '}
                    <span className="text-sm font-normal text-gray-500">
                      (and {rec.results?.length - 1} other{rec.results?.length !== 2 ? 's' : ''})
                    </span>
                  </p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {new Date(rec.createdAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs bg-primary-50 text-primary-700 font-semibold px-2 py-1 rounded-full">
                    {Math.round(rec.results?.[0]?.suitabilityScore || 0)}% match
                  </span>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(rec._id); }}
                    className="text-red-400 hover:text-red-600 p-1"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                  {expanded === i ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                </div>
              </div>

              {expanded === i && (
                <div className="mt-4 pt-4 border-t border-gray-100 grid md:grid-cols-2 gap-6">
                  {/* Inputs */}
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Soil Parameters</p>
                    <div className="grid grid-cols-2 gap-2 text-sm">
                      {Object.entries(rec.inputs || {}).map(([k, v]) => (
                        <div key={k} className="flex justify-between bg-gray-50 rounded px-3 py-1.5">
                          <span className="text-gray-500 capitalize">{k}</span>
                          <span className="font-medium text-gray-800">{v}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                  {/* Results */}
                  <div>
                    <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-2">Recommended Crops</p>
                    <ul className="space-y-1 text-sm">
                      {rec.results?.map((r, j) => (
                        <li key={j} className="flex justify-between bg-gray-50 rounded px-3 py-1.5">
                          <span className="font-medium text-gray-800">{r.crop}</span>
                          <span className="text-primary-600 font-semibold">{Math.round(r.suitabilityScore)}%</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Pagination */}
      {pagination.pages > 1 && (
        <div className="flex items-center justify-center gap-2 mt-6">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="btn-secondary text-sm"
          >
            Previous
          </button>
          <span className="text-sm text-gray-600">Page {page} of {pagination.pages}</span>
          <button
            onClick={() => setPage((p) => Math.min(pagination.pages, p + 1))}
            disabled={page === pagination.pages}
            className="btn-secondary text-sm"
          >
            Next
          </button>
        </div>
      )}
    </div>
  );
}
