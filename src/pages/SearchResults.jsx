import { useState, useEffect } from 'react';
import { useSearchParams, useNavigate, Link } from 'react-router-dom';
import { Search, X, SlidersHorizontal, ArrowLeft, ChevronDown } from 'lucide-react';
import { medicines, categories, searchMedicines } from '../data/medicines';
import MedicineCard from '../components/medicine/MedicineCard';
import EmptyState from '../components/common/EmptyState';

const SearchResults = () => {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({ category: '', availability: '', type: '' });

  useEffect(() => {
    const q = searchParams.get('q') || '';
    setQuery(q);
    setLoading(true);
    setTimeout(() => {
      let res = searchMedicines(q);
      if (filters.category) res = res.filter((m) => m.category === filters.category);
      if (filters.availability) res = res.filter((m) => m.availability === filters.availability);
      if (filters.type) res = res.filter((m) => m.type === filters.type);
      setResults(res);
      setLoading(false);
    }, 400);
  }, [searchParams, filters]);

  const handleSearch = (e) => {
    e.preventDefault();
    if (query.trim()) setSearchParams({ q: query.trim() });
    else setSearchParams({});
  };

  const clearFilter = (key) => setFilters((f) => ({ ...f, [key]: '' }));
  const hasFilters = Object.values(filters).some(Boolean);

  const types = [...new Set(medicines.map((m) => m.type))];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
      {/* Top bar */}
      <div className="flex items-center gap-3 mb-6">
        <Link to="/" className="p-2 rounded-lg hover:bg-gray-100 transition-colors shrink-0">
          <ArrowLeft className="w-5 h-5 text-gray-600" />
        </Link>
        <form onSubmit={handleSearch} className="flex-1 flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search medicine by name, disease, or symptoms..."
              className="input-field pl-10 pr-10"
            />
            {query && (
              <button type="button" onClick={() => { setQuery(''); setSearchParams({}); }}
                className="absolute right-3 top-1/2 -translate-y-1/2">
                <X className="w-4 h-4 text-gray-400 hover:text-gray-600" />
              </button>
            )}
          </div>
          <button type="submit" className="btn-primary shrink-0">Search</button>
        </form>
        <button
          onClick={() => setShowFilters(!showFilters)}
          className={`flex items-center gap-2 px-3 py-2.5 rounded-lg border text-sm font-medium transition-colors shrink-0 ${
            showFilters || hasFilters ? 'bg-primary-50 border-primary-200 text-primary-700' : 'border-gray-200 text-gray-600 hover:bg-gray-50'
          }`}
        >
          <SlidersHorizontal className="w-4 h-4" />
          <span className="hidden sm:inline">Filter</span>
          {hasFilters && <span className="bg-primary-600 text-white text-xs px-1.5 py-0.5 rounded-full">{Object.values(filters).filter(Boolean).length}</span>}
        </button>
      </div>

      {/* Filters */}
      {showFilters && (
        <div className="card mb-6 grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Category</label>
            <select value={filters.category} onChange={(e) => setFilters((f) => ({ ...f, category: e.target.value }))}
              className="input-field text-sm py-2">
              <option value="">All Categories</option>
              {categories.map((c) => <option key={c}>{c}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Availability</label>
            <select value={filters.availability} onChange={(e) => setFilters((f) => ({ ...f, availability: e.target.value }))}
              className="input-field text-sm py-2">
              <option value="">All</option>
              <option>In Stock</option>
              <option>Out of Stock</option>
              <option>Low Stock</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">Medicine Type</label>
            <select value={filters.type} onChange={(e) => setFilters((f) => ({ ...f, type: e.target.value }))}
              className="input-field text-sm py-2">
              <option value="">All Types</option>
              {types.map((t) => <option key={t}>{t}</option>)}
            </select>
          </div>
          {hasFilters && (
            <div className="sm:col-span-3">
              <button onClick={() => setFilters({ category: '', availability: '', type: '' })}
                className="text-sm text-red-600 hover:text-red-700 font-medium">
                Clear all filters
              </button>
            </div>
          )}
        </div>
      )}

      {/* Active filter chips */}
      {hasFilters && (
        <div className="flex flex-wrap gap-2 mb-4">
          {Object.entries(filters).filter(([, v]) => v).map(([k, v]) => (
            <span key={k} className="flex items-center gap-1 text-xs bg-primary-50 border border-primary-200 text-primary-700 px-2.5 py-1 rounded-full">
              {v}
              <button onClick={() => clearFilter(k)}><X className="w-3 h-3" /></button>
            </span>
          ))}
        </div>
      )}

      {/* Results header */}
      <div className="mb-6">
        {searchParams.get('q') ? (
          <h1 className="text-xl font-bold text-gray-900">
            Search results for <span className="text-primary-600">"{searchParams.get('q')}"</span>
          </h1>
        ) : (
          <h1 className="text-xl font-bold text-gray-900">All Medicines</h1>
        )}
        {!loading && (
          <p className="text-sm text-gray-500 mt-1">{results.length} medicine{results.length !== 1 ? 's' : ''} found</p>
        )}
      </div>

      {/* Results */}
      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {[...Array(8)].map((_, i) => (
            <div key={i} className="card animate-pulse">
              <div className="h-28 bg-gray-100 rounded-xl mb-4" />
              <div className="h-3 bg-gray-100 rounded w-3/4 mb-2" />
              <div className="h-3 bg-gray-100 rounded w-1/2 mb-4" />
              <div className="h-3 bg-gray-100 rounded w-full mb-2" />
              <div className="h-8 bg-gray-100 rounded mt-4" />
            </div>
          ))}
        </div>
      ) : results.length === 0 ? (
        <EmptyState
          icon="search"
          title="No medicines found"
          description={`We couldn't find any medicines matching "${searchParams.get('q')}". Try a different search term.`}
          action={
            <button onClick={() => { setQuery(''); setSearchParams({}); }}
              className="btn-primary">
              Browse all medicines
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
          {results.map((m) => <MedicineCard key={m.id} medicine={m} />)}
        </div>
      )}
    </div>
  );
};

export default SearchResults;
