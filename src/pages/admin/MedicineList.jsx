import { useState } from 'react';
import { Link } from 'react-router-dom';
import { PlusCircle, Search, Edit2, Trash2, Eye, ChevronUp, ChevronDown } from 'lucide-react';
import { medicines as initialMeds, categories } from '../../data/medicines';
import AvailabilityBadge from '../../components/common/AvailabilityBadge';

const MedicineList = () => {
  const [medicines, setMedicines] = useState(initialMeds);
  const [query, setQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [availFilter, setAvailFilter] = useState('');
  const [sortField, setSortField] = useState('name');
  const [sortDir, setSortDir] = useState('asc');
  const [deleteId, setDeleteId] = useState(null);

  const toggleSort = (field) => {
    if (sortField === field) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortField(field); setSortDir('asc'); }
  };

  const SortIcon = ({ field }) => (
    <span className="ml-1 inline-flex flex-col">
      <ChevronUp className={`w-3 h-3 ${sortField === field && sortDir === 'asc' ? 'text-primary-600' : 'text-gray-300'}`} />
      <ChevronDown className={`w-3 h-3 -mt-1 ${sortField === field && sortDir === 'desc' ? 'text-primary-600' : 'text-gray-300'}`} />
    </span>
  );

  const filtered = medicines
    .filter((m) => !query || m.name.toLowerCase().includes(query.toLowerCase()) || m.genericName.toLowerCase().includes(query.toLowerCase()))
    .filter((m) => !categoryFilter || m.category === categoryFilter)
    .filter((m) => !availFilter || m.availability === availFilter)
    .sort((a, b) => {
      const va = sortField === 'price' ? a.price : a[sortField]?.toLowerCase?.() || '';
      const vb = sortField === 'price' ? b.price : b[sortField]?.toLowerCase?.() || '';
      return sortDir === 'asc' ? (va > vb ? 1 : -1) : (va < vb ? 1 : -1);
    });

  const handleDelete = (id) => {
    setMedicines((prev) => prev.filter((m) => m.id !== id));
    setDeleteId(null);
  };

  return (
    <div className="p-6 lg:p-8 max-w-6xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Medicine List</h1>
          <p className="text-gray-500 text-sm mt-1">{filtered.length} of {medicines.length} medicines</p>
        </div>
        <Link to="/admin/medicines/add" className="btn-primary text-sm">
          <PlusCircle className="w-4 h-4" /> Add Medicine
        </Link>
      </div>

      {/* Filters */}
      <div className="card mb-6 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={query} onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by name or generic name..." className="input-field pl-10 py-2 text-sm" />
        </div>
        <select value={categoryFilter} onChange={(e) => setCategoryFilter(e.target.value)} className="input-field py-2 text-sm sm:w-44">
          <option value="">All Categories</option>
          {categories.map((c) => <option key={c}>{c}</option>)}
        </select>
        <select value={availFilter} onChange={(e) => setAvailFilter(e.target.value)} className="input-field py-2 text-sm sm:w-36">
          <option value="">All Status</option>
          <option>In Stock</option>
          <option>Out of Stock</option>
          <option>Low Stock</option>
        </select>
      </div>

      {/* Table */}
      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600 cursor-pointer hover:text-gray-900" onClick={() => toggleSort('name')}>
                  Medicine <SortIcon field="name" />
                </th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 hidden md:table-cell">Generic</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 hidden sm:table-cell">Category</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 cursor-pointer hover:text-gray-900" onClick={() => toggleSort('price')}>
                  Price <SortIcon field="price" />
                </th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={6} className="text-center py-10 text-gray-500">No medicines found</td>
                </tr>
              ) : filtered.map((m) => (
                <tr key={m.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                  <td className="px-4 py-3">
                    <p className="font-medium text-gray-900">{m.name}</p>
                    <p className="text-xs text-gray-500">{m.type}</p>
                  </td>
                  <td className="px-4 py-3 text-gray-600 hidden md:table-cell">{m.genericName}</td>
                  <td className="px-4 py-3 hidden sm:table-cell">
                    <span className="text-xs bg-primary-50 text-primary-700 px-2 py-0.5 rounded-full">{m.category}</span>
                  </td>
                  <td className="px-4 py-3 font-medium text-gray-900">৳{m.price}</td>
                  <td className="px-4 py-3"><AvailabilityBadge availability={m.availability} /></td>
                  <td className="px-4 py-3">
                    <div className="flex items-center justify-end gap-1">
                      <Link to={`/medicine/${m.id}`} className="p-1.5 rounded-lg hover:bg-blue-50 text-blue-600 transition-colors" title="View">
                        <Eye className="w-4 h-4" />
                      </Link>
                      <button className="p-1.5 rounded-lg hover:bg-amber-50 text-amber-600 transition-colors" title="Edit">
                        <Edit2 className="w-4 h-4" />
                      </button>
                      <button onClick={() => setDeleteId(m.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-600 transition-colors" title="Delete">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Delete confirm modal */}
      {deleteId && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="font-bold text-gray-900 mb-2">Delete Medicine?</h3>
            <p className="text-gray-600 text-sm mb-5">This will permanently remove the medicine from the list. This action cannot be undone.</p>
            <div className="flex gap-3">
              <button onClick={() => handleDelete(deleteId)} className="flex-1 py-2 bg-red-600 text-white rounded-xl font-medium hover:bg-red-700 text-sm">
                Delete
              </button>
              <button onClick={() => setDeleteId(null)} className="flex-1 py-2 border border-gray-200 text-gray-700 rounded-xl font-medium hover:bg-gray-50 text-sm">
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default MedicineList;
