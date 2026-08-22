import { useState } from 'react';
import { MapPin, Search, Navigation, SlidersHorizontal } from 'lucide-react';
import { pharmacies } from '../data/pharmacies';
import PharmacyCard from '../components/pharmacy/PharmacyCard';

const Pharmacies = () => {
  const [query, setQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('');

  const filtered = pharmacies
    .filter((p) => !query || p.name.toLowerCase().includes(query.toLowerCase()) || p.address.toLowerCase().includes(query.toLowerCase()))
    .filter((p) => !statusFilter || p.status === statusFilter)
    .sort((a, b) => a.distanceNum - b.distanceNum);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900 mb-1">Nearby Pharmacies</h1>
        <p className="text-gray-500 text-sm flex items-center gap-1.5">
          <MapPin className="w-4 h-4" /> Showing pharmacies in Dhaka
        </p>
      </div>

      {/* Map placeholder */}
      <div className="relative rounded-2xl overflow-hidden mb-8 h-56 bg-gradient-to-br from-primary-50 to-teal-50 border border-primary-100 flex flex-col items-center justify-center gap-3">
        <div className="absolute inset-0 opacity-20">
          <svg width="100%" height="100%" xmlns="http://www.w3.org/2000/svg">
            <defs>
              <pattern id="grid" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="#0ea5e9" strokeWidth="0.5"/>
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>
        <div className="relative text-center">
          <div className="w-12 h-12 bg-primary-600 rounded-full flex items-center justify-center mx-auto mb-3 shadow-lg">
            <MapPin className="w-6 h-6 text-white" />
          </div>
          <p className="text-gray-700 font-semibold">Interactive Map</p>
          <p className="text-gray-500 text-sm">Map integration available in next phase</p>
          <button className="mt-3 flex items-center gap-2 bg-primary-600 text-white px-4 py-2 rounded-lg text-sm font-medium mx-auto hover:bg-primary-700 transition-colors">
            <Navigation className="w-4 h-4" /> Use My Current Location
          </button>
        </div>
        {/* Fake map pins */}
        {[{x: '20%', y: '30%'}, {x: '45%', y: '60%'}, {x: '70%', y: '25%'}, {x: '80%', y: '65%'}, {x: '30%', y: '70%'}].map((pos, i) => (
          <div key={i} className="absolute" style={{left: pos.x, top: pos.y}}>
            <div className="w-6 h-6 bg-primary-600 rounded-full border-2 border-white shadow-md flex items-center justify-center">
              <span className="text-white text-xs font-bold">{i+1}</span>
            </div>
          </div>
        ))}
      </div>

      {/* Search and filter */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search pharmacy by name or area..."
            className="input-field pl-10"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="input-field sm:w-40"
        >
          <option value="">All Status</option>
          <option value="Open">Open Now</option>
          <option value="Closed">Closed</option>
        </select>
      </div>

      {/* Results count */}
      <p className="text-sm text-gray-500 mb-4">{filtered.length} pharmacies found</p>

      {/* Pharmacy list */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {filtered.map((p) => <PharmacyCard key={p.id} pharmacy={p} />)}
      </div>

      {filtered.length === 0 && (
        <div className="text-center py-16">
          <MapPin className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600 font-semibold">No pharmacies found</p>
          <p className="text-sm text-gray-500">Try a different search term</p>
        </div>
      )}
    </div>
  );
};

export default Pharmacies;
