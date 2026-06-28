import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sprout, Clock, TrendingUp, ArrowRight } from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from 'recharts';
import { useAuth } from '../hooks/useAuth.jsx';
import api from '../utils/api.js';

const COLORS = ['#22c55e', '#16a34a', '#86efac', '#4ade80', '#bbf7d0'];

export default function Dashboard() {
  const { user } = useAuth();
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/history?limit=5')
      .then(({ data }) => setHistory(data.recommendations || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  // Aggregate top crops from history
  const cropCount = {};
  history.forEach((rec) => {
    rec.results?.forEach((r, i) => {
      if (i === 0) cropCount[r.crop] = (cropCount[r.crop] || 0) + 1;
    });
  });
  const chartData = Object.entries(cropCount).map(([name, count]) => ({ name, count }));

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">
          Good {new Date().getHours() < 12 ? 'morning' : 'afternoon'}, {user?.name?.split(' ')[0]} 👋
        </h1>
        <p className="text-gray-600 mt-1">Here's an overview of your farm analytics.</p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 bg-primary-100 rounded-xl flex items-center justify-center">
            <Sprout className="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">{history.length}</p>
            <p className="text-sm text-gray-600">Total recommendations</p>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 bg-amber-100 rounded-xl flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-amber-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">
              {history[0]?.results?.[0]
                ? `${Math.round(history[0].results[0].suitabilityScore)}%`
                : '—'}
            </p>
            <p className="text-sm text-gray-600">Last top match score</p>
          </div>
        </div>
        <div className="card flex items-center gap-4">
          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
            <Clock className="w-6 h-6 text-blue-600" />
          </div>
          <div>
            <p className="text-2xl font-bold text-gray-900">
              {history[0] ? new Date(history[0].createdAt).toLocaleDateString() : '—'}
            </p>
            <p className="text-sm text-gray-600">Last analysis</p>
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-2 gap-6">
        {/* Chart */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4">Top recommended crops</h2>
          {chartData.length > 0 ? (
            <ResponsiveContainer width="100%" height={200}>
              <BarChart data={chartData} barCategoryGap="30%">
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                  {chartData.map((_, i) => (
                    <Cell key={i} fill={COLORS[i % COLORS.length]} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-48 flex items-center justify-center text-gray-400 text-sm">
              No data yet — run your first recommendation!
            </div>
          )}
        </div>

        {/* Recent activity */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Recent recommendations</h2>
            <Link to="/history" className="text-sm text-primary-600 hover:underline">View all</Link>
          </div>
          {loading ? (
            <p className="text-sm text-gray-400">Loading...</p>
          ) : history.length === 0 ? (
            <p className="text-sm text-gray-400">No recommendations yet.</p>
          ) : (
            <ul className="space-y-3">
              {history.slice(0, 4).map((rec) => (
                <li key={rec._id} className="flex items-center justify-between text-sm">
                  <div>
                    <p className="font-medium text-gray-800">
                      {rec.results?.[0]?.crop || 'N/A'}
                    </p>
                    <p className="text-gray-500 text-xs">
                      {new Date(rec.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                  <span className="bg-primary-50 text-primary-700 text-xs px-2 py-0.5 rounded-full font-medium">
                    {Math.round(rec.results?.[0]?.suitabilityScore || 0)}% match
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>

      {/* CTA */}
      <div className="mt-6 bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl p-6 text-white flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-lg">Ready to analyse your field?</h3>
          <p className="text-primary-100 text-sm mt-1">Enter your soil data and get instant recommendations.</p>
        </div>
        <Link
          to="/recommend"
          className="flex items-center gap-2 bg-white text-primary-700 font-semibold px-5 py-2.5 rounded-lg hover:bg-primary-50 transition-colors whitespace-nowrap"
        >
          Analyse Now <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
