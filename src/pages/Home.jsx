import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Search, MapPin, ChevronRight, Shield, Clock, Pill, ArrowRight, Zap } from 'lucide-react';
import { getFeaturedMedicines } from '../data/medicines';
import { pharmacies } from '../data/pharmacies';
import MedicineCard from '../components/medicine/MedicineCard';
import PharmacyCard from '../components/pharmacy/PharmacyCard';

const quickCategories = [
  { label: 'Pain Relief', icon: '💊', query: 'pain' },
  { label: 'Fever', icon: '🌡️', query: 'fever' },
  { label: 'Allergy', icon: '🌿', query: 'allergy' },
  { label: 'Cold & Flu', icon: '🤧', query: 'cold' },
  { label: 'Diabetes', icon: '🩺', query: 'diabetes' },
  { label: 'Gastric', icon: '🫁', query: 'gastric' },
];

const stats = [
  { value: '12,000+', label: 'Medicines Listed' },
  { value: '500+', label: 'Partner Pharmacies' },
  { value: '50,000+', label: 'Users Served' },
  { value: '24/7', label: 'Available' },
];

const Home = () => {
  const [query, setQuery] = useState('');
  const navigate = useNavigate();
  const featured = getFeaturedMedicines();
  const nearbyPharmacies = pharmacies.slice(0, 3);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) navigate(`/search?q=${encodeURIComponent(query.trim())}`);
    else navigate('/search');
  };

  return (
    <div>
      {/* Hero */}
      <section className="bg-gradient-to-br from-primary-700 via-primary-600 to-teal-600 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-10 left-10 w-64 h-64 rounded-full bg-white blur-3xl" />
          <div className="absolute bottom-10 right-10 w-48 h-48 rounded-full bg-teal-300 blur-3xl" />
        </div>
        <div className="relative max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-20 text-center">
          <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 rounded-full px-4 py-1.5 text-sm mb-6">
            <Zap className="w-3.5 h-3.5" /> Bangladesh's Trusted Medicine Finder
          </div>
          <h1 className="text-4xl sm:text-5xl font-bold mb-4 leading-tight">
            Find the Right Medicine<br />
            <span className="text-teal-300">& Nearby Pharmacies</span>
          </h1>
          <p className="text-primary-100 text-lg mb-8 max-w-xl mx-auto">
            Search by medicine name, disease, or symptoms and locate pharmacies near you — quickly and reliably.
          </p>

          <form onSubmit={handleSearch} className="relative max-w-2xl mx-auto mb-6">
            <div className="flex items-center bg-white rounded-2xl shadow-2xl overflow-hidden">
              <Search className="w-5 h-5 text-gray-400 ml-5 shrink-0" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search medicine by name, disease, or symptoms..."
                className="flex-1 px-4 py-4 text-gray-800 text-base focus:outline-none"
              />
              <button type="submit" className="m-2 bg-primary-600 hover:bg-primary-700 text-white px-6 py-3 rounded-xl font-semibold transition-colors shrink-0">
                Search
              </button>
            </div>
          </form>

          {/* Quick categories */}
          <div className="flex flex-wrap justify-center gap-2">
            {quickCategories.map(({ label, icon, query: q }) => (
              <button
                key={label}
                onClick={() => navigate(`/search?q=${encodeURIComponent(q)}`)}
                className="flex items-center gap-1.5 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full px-3 py-1.5 text-sm transition-colors"
              >
                <span>{icon}</span> {label}
              </button>
            ))}
          </div>
        </div>
      </section>

      {/* Stats */}
      <section className="bg-white border-b border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-6">
            {stats.map(({ value, label }) => (
              <div key={label} className="text-center">
                <p className="text-3xl font-bold text-primary-600">{value}</p>
                <p className="text-sm text-gray-500 mt-1">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Medicines */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">Popular Medicines</h2>
            <p className="text-gray-500 mt-1 text-sm">Most searched medicines in Bangladesh</p>
          </div>
          <Link to="/search" className="flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700">
            View all <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {featured.map((m) => <MedicineCard key={m.id} medicine={m} />)}
        </div>
      </section>

      {/* Pharmacies section */}
      <section className="bg-gradient-to-br from-gray-50 to-primary-50 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Find Nearby Pharmacies</h2>
              <p className="text-gray-500 mt-1 text-sm flex items-center gap-1.5">
                <MapPin className="w-4 h-4" /> Showing pharmacies near Dhaka
              </p>
            </div>
            <Link to="/pharmacies" className="flex items-center gap-1 text-sm font-medium text-primary-600 hover:text-primary-700">
              See all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {nearbyPharmacies.map((p) => <PharmacyCard key={p.id} pharmacy={p} />)}
          </div>
          <div className="mt-6 text-center">
            <Link to="/pharmacies" className="btn-primary inline-flex mx-auto">
              <MapPin className="w-4 h-4" /> Find Pharmacies Near Me
            </Link>
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="text-center mb-10">
          <h2 className="text-2xl font-bold text-gray-900">Why Smart Medicine Finder?</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            { icon: Search, title: 'Easy Search', desc: 'Search by medicine name, disease, generic name, or symptoms to find exactly what you need.' },
            { icon: Shield, title: 'Reliable Information', desc: 'All medicine data is sourced from verified pharmaceutical references. Always consult a doctor.' },
            { icon: Clock, title: 'Real-time Availability', desc: 'Check which pharmacies near you have the medicine in stock before you make the trip.' },
          ].map(({ icon: Icon, title, desc }) => (
            <div key={title} className="card text-center group hover:shadow-md transition-shadow">
              <div className="w-14 h-14 bg-primary-50 rounded-2xl flex items-center justify-center mx-auto mb-4 group-hover:bg-primary-100 transition-colors">
                <Icon className="w-7 h-7 text-primary-600" />
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">{title}</h3>
              <p className="text-sm text-gray-500 leading-relaxed">{desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Disclaimer */}
      <div className="bg-amber-50 border-y border-amber-100 py-3 px-4">
        <p className="text-amber-800 text-xs text-center max-w-3xl mx-auto">
          ⚕️ <strong>Medical Disclaimer:</strong> This platform is for informational purposes only. The information provided does not constitute medical advice. Always consult a qualified healthcare professional before starting, stopping, or changing any medication.
        </p>
      </div>
    </div>
  );
};

export default Home;
