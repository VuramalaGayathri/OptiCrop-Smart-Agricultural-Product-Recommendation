import { Link } from 'react-router-dom';
import { Leaf, BarChart2, Cloud, MessageCircle, ArrowRight, CheckCircle } from 'lucide-react';

const features = [
  { icon: Leaf, title: 'Smart Crop Recommendations', desc: 'ML model trained on thousands of soil-climate profiles suggests the best crops for your land.' },
  { icon: BarChart2, title: 'Product Guidance', desc: 'Tailored fertilizer, pesticide, and biofertilizer recommendations with dosage and timing.' },
  { icon: Cloud, title: 'Weather Integration', desc: 'Live weather data auto-fills climate parameters so your analysis is always current.' },
  { icon: MessageCircle, title: 'AI Farming Assistant', desc: 'Ask AgriBot anything — crop rotation, soil health, pest control — in plain language.' },
];

const benefits = [
  'Increase yield by choosing optimal crops',
  'Reduce input costs with precise dosage advice',
  'Save time with instant AI recommendations',
  'Keep records of every past recommendation',
];

export default function Landing() {
  return (
    <div className="min-h-screen bg-white">
      {/* Navbar */}
      <nav className="flex items-center justify-between px-8 py-5 border-b border-gray-100">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
            <Leaf className="w-5 h-5 text-white" />
          </div>
          <span className="text-xl font-bold text-gray-900">OptiCrop</span>
        </div>
        <div className="flex items-center gap-4">
          <Link to="/login" className="text-sm font-medium text-gray-600 hover:text-gray-900">Sign in</Link>
          <Link to="/register" className="btn-primary text-sm">Get Started</Link>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-5xl mx-auto px-8 py-24 text-center">
        <span className="inline-block bg-primary-50 text-primary-700 text-xs font-semibold px-3 py-1 rounded-full mb-6">
          🌾 AI-Powered Farming Intelligence
        </span>
        <h1 className="text-5xl font-bold text-gray-900 leading-tight mb-6">
          Smarter decisions for<br />
          <span className="text-primary-600">every season</span>
        </h1>
        <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-10">
          OptiCrop analyses your soil conditions and local climate to recommend the right crops and agricultural products — so you farm with confidence.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Link to="/register" className="btn-primary inline-flex items-center gap-2">
            Start for Free <ArrowRight className="w-4 h-4" />
          </Link>
          <Link to="/login" className="btn-secondary">Sign In</Link>
        </div>
      </section>

      {/* Features */}
      <section className="bg-gray-50 py-20">
        <div className="max-w-5xl mx-auto px-8">
          <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">Everything you need to farm smarter</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {features.map(({ icon: Icon, title, desc }) => (
              <div key={title} className="card">
                <div className="w-10 h-10 bg-primary-100 rounded-lg flex items-center justify-center mb-4">
                  <Icon className="w-5 h-5 text-primary-600" />
                </div>
                <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
                <p className="text-gray-600 text-sm">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Benefits */}
      <section className="max-w-5xl mx-auto px-8 py-20">
        <div className="grid md:grid-cols-2 gap-12 items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-6">Why farmers choose OptiCrop</h2>
            <ul className="space-y-3">
              {benefits.map((b) => (
                <li key={b} className="flex items-start gap-3 text-gray-700">
                  <CheckCircle className="w-5 h-5 text-primary-600 flex-shrink-0 mt-0.5" />
                  {b}
                </li>
              ))}
            </ul>
            <Link to="/register" className="btn-primary inline-flex items-center gap-2 mt-8">
              Get Your First Recommendation <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="bg-gradient-to-br from-primary-600 to-primary-800 rounded-2xl p-8 text-white">
            <p className="text-4xl font-bold mb-2">93%</p>
            <p className="text-primary-100 mb-6">recommendation accuracy on test data</p>
            <p className="text-4xl font-bold mb-2">11+</p>
            <p className="text-primary-100 mb-6">crop varieties supported</p>
            <p className="text-4xl font-bold mb-2">Free</p>
            <p className="text-primary-100">to get started</p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 text-center text-sm text-gray-500">
        © {new Date().getFullYear()} OptiCrop. Built for smart farming.
      </footer>
    </div>
  );
}
