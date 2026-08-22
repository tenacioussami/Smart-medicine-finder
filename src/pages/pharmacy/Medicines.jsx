import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Pill, PlusCircle, Search, Edit2, Trash2, Package } from 'lucide-react';
import { medicines as allMedicines } from '../../data/medicines';
import { useAuth } from '../../context/AuthContext';
import AvailabilityBadge from '../../components/common/AvailabilityBadge';

const PharmacyMedicines = () => {
  const { user } = useAuth();
  const myMeds = allMedicines.filter(m => m.listings?.some(l => l.pharmacyId === user?.pharmacyId));
  const [query, setQuery] = useState('');
  const [deleteId, setDeleteId] = useState(null);
  const [medicines, setMedicines] = useState(myMeds);

  const filtered = medicines.filter(m =>
    !query || m.name.toLowerCase().includes(query.toLowerCase()) || m.genericName.toLowerCase().includes(query.toLowerCase())
  );

  const getListing = (m) => m.listings?.find(l => l.pharmacyId === user?.pharmacyId);

  return (
    <div className="p-6 lg:p-8 max-w-5xl">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Medicines</h1>
          <p className="text-gray-500 text-sm mt-1">{filtered.length} medicines listed</p>
        </div>
        <Link to="/pharmacy/medicines/add" className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition-colors">
          <PlusCircle className="w-4 h-4" /> Add Medicine
        </Link>
      </div>

      <div className="card mb-5 p-3">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input value={query} onChange={e => setQuery(e.target.value)}
            placeholder="Search medicines..." className="input-field pl-10 py-2 text-sm" />
        </div>
      </div>

      <div className="card overflow-hidden p-0">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead className="bg-gray-50 border-b border-gray-100">
              <tr>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Medicine</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600 hidden sm:table-cell">Category</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Price</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Stock</th>
                <th className="text-left px-4 py-3 font-medium text-gray-600">Status</th>
                <th className="text-right px-4 py-3 font-medium text-gray-600">Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} className="text-center py-12 text-gray-500">
                  <Pill className="w-10 h-10 text-gray-300 mx-auto mb-2" />
                  No medicines found
                </td></tr>
              ) : filtered.map(m => {
                const listing = getListing(m);
                return (
                  <tr key={m.id} className="border-b border-gray-50 last:border-0 hover:bg-gray-50 transition-colors">
                    <td className="px-4 py-3">
                      <p className="font-medium text-gray-900">{m.name}</p>
                      <p className="text-xs text-gray-500">{m.genericName}</p>
                    </td>
                    <td className="px-4 py-3 hidden sm:table-cell">
                      <span className="text-xs bg-primary-50 text-primary-700 px-2 py-0.5 rounded-full">{m.category}</span>
                    </td>
                    <td className="px-4 py-3 font-medium">৳{listing?.price}</td>
                    <td className="px-4 py-3 font-medium">{listing?.stock}</td>
                    <td className="px-4 py-3"><AvailabilityBadge availability={listing?.availability} /></td>
                    <td className="px-4 py-3">
                      <div className="flex items-center justify-end gap-1">
                        <button className="p-1.5 rounded-lg hover:bg-amber-50 text-amber-600 transition-colors"><Edit2 className="w-4 h-4" /></button>
                        <button onClick={() => setDeleteId(m.id)} className="p-1.5 rounded-lg hover:bg-red-50 text-red-600 transition-colors"><Trash2 className="w-4 h-4" /></button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {deleteId && (
        <div className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 px-4">
          <div className="bg-white rounded-2xl p-6 max-w-sm w-full shadow-xl">
            <h3 className="font-bold text-gray-900 mb-2">Remove Medicine?</h3>
            <p className="text-gray-600 text-sm mb-5">This will remove the medicine listing from your pharmacy.</p>
            <div className="flex gap-3">
              <button onClick={() => { setMedicines(p => p.filter(m => m.id !== deleteId)); setDeleteId(null); }}
                className="flex-1 py-2 bg-red-600 text-white rounded-xl font-medium text-sm">Remove</button>
              <button onClick={() => setDeleteId(null)} className="flex-1 py-2 border border-gray-200 rounded-xl font-medium text-sm">Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PharmacyMedicines;
