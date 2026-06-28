import { useState } from 'react';
import { Sprout, Cloud, Loader2, ChevronDown, ChevronUp, Leaf } from 'lucide-react';
import api from '../utils/api.js';

const FIELDS = [
  { key: 'nitrogen',    label: 'Nitrogen (N)',    unit: 'kg/ha', min: 0,   max: 140, step: 1,   default: 90,  hint: 'Available N in soil' },
  { key: 'phosphorus',  label: 'Phosphorus (P)',  unit: 'kg/ha', min: 0,   max: 145, step: 1,   default: 42,  hint: 'Available P in soil' },
  { key: 'potassium',   label: 'Potassium (K)',   unit: 'kg/ha', min: 0,   max: 205, step: 1,   default: 43,  hint: 'Available K in soil' },
  { key: 'temperature', label: 'Temperature',     unit: '°C',    min: -10, max: 55,  step: 0.1, default: 20,  hint: 'Average air temperature' },
  { key: 'humidity',    label: 'Humidity',        unit: '%',     min: 0,   max: 100, step: 0.1, default: 82,  hint: 'Relative humidity' },
  { key: 'ph',          label: 'Soil pH',         unit: '',      min: 0,   max: 14,  step: 0.1, default: 6.5, hint: 'pH of soil (0-14)' },
  { key: 'rainfall',    label: 'Rainfall',        unit: 'mm',    min: 0,   max: 500, step: 1,   default: 202, hint: 'Annual average rainfall' },
];

const defaultForm = Object.fromEntries(FIELDS.map((f) => [f.key, f.default]));

export default function Recommend() {
  const [form, setForm] = useState(defaultForm);
  const [city, setCity] = useState('');
  const [results, setResults] = useState(null);
  const [loading, setLoading] = useState(false);
  const [weatherLoading, setWeatherLoading] = useState(false);
  const [error, setError] = useState('');
  const [expanded, setExpanded] = useState(null);

  const fetchWeather = async () => {
    if (!city.trim()) return;
    setWeatherLoading(true);
    try {
      const { data } = await api.get(`/weather/${encodeURIComponent(city)}`);
      setForm((f) => ({
        ...f,
        temperature: parseFloat(data.temperature.toFixed(1)),
        humidity: parseFloat(data.humidity.toFixed(1)),
        rainfall: parseFloat((data.rainfall * 30).toFixed(1)), // 1h → monthly estimate
      }));
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to fetch weather');
    } finally {
      setWeatherLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setResults(null);
    setLoading(true);
    try {
      const payload = Object.fromEntries(
        Object.entries(form).map(([k, v]) => [k, parseFloat(v)])
      );
      const { data } = await api.post('/recommend', payload);
      setResults(data.results);
      setExpanded(0);
    } catch (err) {
      setError(err.response?.data?.error || 'Recommendation failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const confidenceColor = (score) => {
    if (score >= 80) return 'text-green-700 bg-green-50';
    if (score >= 60) return 'text-amber-700 bg-amber-50';
    return 'text-red-700 bg-red-50';
  };

  return (
    <div>
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">Get Crop Recommendation</h1>
        <p className="text-gray-600 mt-1">Enter your soil parameters and climate data to find the best crops.</p>
      </div>

      <div className="grid lg:grid-cols-2 gap-8">
        {/* Form */}
        <div className="card">
          {/* Weather autofill */}
          <div className="mb-6 p-4 bg-blue-50 rounded-lg">
            <p className="text-sm font-medium text-blue-800 mb-2 flex items-center gap-2">
              <Cloud className="w-4 h-4" /> Auto-fill from weather
            </p>
            <div className="flex gap-2">
              <input
                type="text"
                className="input-field flex-1 text-sm"
                placeholder="Enter city name..."
                value={city}
                onChange={(e) => setCity(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && fetchWeather()}
              />
              <button
                onClick={fetchWeather}
                disabled={weatherLoading || !city.trim()}
                className="btn-primary text-sm px-4"
              >
                {weatherLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : 'Fetch'}
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="grid grid-cols-2 gap-4">
              {FIELDS.map(({ key, label, unit, min, max, step, hint }) => (
                <div key={key}>
                  <label className="label">
                    {label}
                    {unit && <span className="text-gray-400 ml-1 font-normal">({unit})</span>}
                  </label>
                  <input
                    type="number"
                    className="input-field"
                    min={min}
                    max={max}
                    step={step}
                    value={form[key]}
                    onChange={(e) => setForm({ ...form, [key]: e.target.value })}
                    title={hint}
                    required
                  />
                  <p className="text-xs text-gray-400 mt-0.5">{hint}</p>
                </div>
              ))}
            </div>

            {error && (
              <div className="mt-4 bg-red-50 text-red-700 text-sm px-4 py-3 rounded-lg">{error}</div>
            )}

            <button type="submit" disabled={loading} className="btn-primary w-full mt-6 flex items-center justify-center gap-2">
              {loading ? (
                <><Loader2 className="w-4 h-4 animate-spin" /> Analysing...</>
              ) : (
                <><Sprout className="w-4 h-4" /> Get Recommendation</>
              )}
            </button>
          </form>
        </div>

        {/* Results */}
        <div>
          {!results ? (
            <div className="card h-full flex flex-col items-center justify-center text-center py-16">
              <div className="w-16 h-16 bg-primary-50 rounded-full flex items-center justify-center mb-4">
                <Leaf className="w-8 h-8 text-primary-400" />
              </div>
              <p className="text-gray-500 text-sm">Fill in your soil parameters and click<br /><strong>Get Recommendation</strong> to see results.</p>
            </div>
          ) : (
            <div className="space-y-3">
              <h2 className="font-semibold text-gray-900">Top Crop Matches</h2>
              {results.map((r, i) => (
                <div key={i} className="card cursor-pointer select-none" onClick={() => setExpanded(expanded === i ? null : i)}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <span className="w-8 h-8 rounded-full bg-primary-100 flex items-center justify-center text-sm font-bold text-primary-700">
                        {i + 1}
                      </span>
                      <div>
                        <p className="font-semibold text-gray-900">{r.crop}</p>
                        <p className="text-xs text-gray-500">Est. yield: {r.estimatedYield}</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className={`text-xs font-semibold px-2 py-1 rounded-full ${confidenceColor(r.suitabilityScore)}`}>
                        {Math.round(r.suitabilityScore)}% match
                      </span>
                      {expanded === i ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
                    </div>
                  </div>

                  {expanded === i && r.products?.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-gray-100">
                      <p className="text-xs font-semibold text-gray-500 uppercase tracking-wide mb-3">Recommended Products</p>
                      <div className="space-y-2">
                        {r.products.map((p, j) => (
                          <div key={j} className="flex items-start gap-3 bg-gray-50 rounded-lg p-3">
                            <span className="text-xs font-medium bg-white border border-gray-200 text-gray-600 px-2 py-0.5 rounded mt-0.5">
                              {p.type}
                            </span>
                            <div>
                              <p className="text-sm font-medium text-gray-800">{p.name}</p>
                              <p className="text-xs text-gray-500">{p.dosage} · {p.applicationTiming}</p>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
