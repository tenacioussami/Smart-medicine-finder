import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Pill, MapPin, Users, PlusCircle, ArrowRight,
  Activity, CheckCircle, Clock, Database, Loader2, UserPlus,
} from 'lucide-react';
import { getAllMedicines } from '../../api/medicines';
import { getAllUsers } from '../../api/users';
import { usePharmacyRequests } from '../../context/PharmacyRequestsContext';
import { seedDatabase } from '../../api/seed';
import { seedDemoAccounts } from '../../api/seedAuth';

const AdminDashboard = () => {
  const { requests, pendingCount } = usePharmacyRequests();

  const [medicines, setMedicines]       = useState([]);
  const [users, setUsers]               = useState([]);
  const [seeding, setSeeding]           = useState(false);
  const [seedMsg, setSeedMsg]           = useState('');
  const [seedProgress, setSeedProgress] = useState('');
  const [authSeeding, setAuthSeeding]   = useState(false);
  const [authSeedMsg, setAuthSeedMsg]   = useState('');

  useEffect(() => {
    getAllMedicines().then(setMedicines).catch(console.error);
    getAllUsers().then(setUsers).catch(console.error);
  }, []);

  // Seed Firestore sample data
  const handleSeed = async () => {
    if (!window.confirm('Seed the database with sample medicines and pharmacies? This only runs once.')) return;
    setSeeding(true);
    setSeedMsg('');
    const result = await seedDatabase((msg) => setSeedProgress(msg));
    setSeedMsg(result.message);
    setSeeding(false);
    setSeedProgress('');
    if (result.success) getAllMedicines().then(setMedicines);
  };

  // Seed Firebase Auth demo accounts
  const handleSeedAuth = async () => {
    if (!window.confirm('Create demo Auth accounts (admin, pharmacy, consumer)? Safe to run multiple times.')) return;
    setAuthSeeding(true);
    setAuthSeedMsg('');
    try {
      const results = await seedDemoAccounts((msg) => setSeedProgress(msg));
      const summary = results.map(r => `${r.email}: ${r.status}`).join(' | ');
      setAuthSeedMsg('✅ Done! ' + summary);
      getAllUsers().then(setUsers);
    } catch (err) {
      setAuthSeedMsg('❌ Error: ' + err.message);
    }
    setAuthSeeding(false);
    setSeedProgress('');
  };

  const inStock    = medicines.filter(m => m.listings?.some(l => l.availability === 'In Stock')).length;
  const lowStock   = medicines.filter(m => m.listings?.some(l => l.availability === 'Low Stock') && !m.listings?.some(l => l.availability === 'In Stock')).length;
  const outOfStock = medicines.length - inStock - lowStock;
  const verifiedPh = requests.filter(r => r.verificationStatus === 'Verified').length;

  const stats = [
    { label: 'Total Medicines',   value: medicines.length, icon: Pill,    color: 'bg-blue-50 text-blue-600',    trend: `${inStock} in stock` },
    { label: 'Pharmacy Requests', value: requests.length,  icon: MapPin,  color: 'bg-teal-50 text-teal-600',    trend: `${verifiedPh} verified` },
    { label: 'Pending Review',    value: pendingCount,     icon: Clock,   color: 'bg-yellow-50 text-yellow-600', trend: 'Awaiting decision' },
    { label: 'Registered Users',  value: users.length,     icon: Users,   color: 'bg-purple-50 text-purple-600', trend: 'All roles' },
  ];

  const catMap  = medicines.reduce((a, m) => { a[m.category] = (a[m.category] || 0) + 1; return a; }, {});
  const pending = requests.filter(r => r.verificationStatus === 'Pending').slice(0, 5);
  const recent  = medicines.slice(0, 5);

  return (
    <div className="p-6 lg:p-8 max-w-6xl">
      {/* Header */}
      <div className="flex items-center justify-between mb-8 flex-wrap gap-3">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">Smart Medicine Finder — Admin Overview</p>
        </div>
        <div className="flex items-center gap-3 flex-wrap">
          {/* Seed Demo Auth Accounts button */}
          <button onClick={handleSeedAuth} disabled={authSeeding}
            className="flex items-center gap-2 px-4 py-2 bg-purple-500 hover:bg-purple-600 disabled:bg-purple-300 text-white text-sm font-semibold rounded-xl transition-colors">
            {authSeeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <UserPlus className="w-4 h-4" />}
            {authSeeding ? (seedProgress || 'Creating accounts…') : 'Seed Demo Accounts'}
          </button>

          {/* Seed DB button — shows only when db is empty */}
          {medicines.length === 0 && (
            <button onClick={handleSeed} disabled={seeding}
              className="flex items-center gap-2 px-4 py-2 bg-amber-500 hover:bg-amber-600 disabled:bg-amber-300 text-white text-sm font-semibold rounded-xl transition-colors">
              {seeding ? <Loader2 className="w-4 h-4 animate-spin" /> : <Database className="w-4 h-4" />}
              {seeding ? (seedProgress || 'Seeding…') : 'Seed Sample Data'}
            </button>
          )}

          <Link to="/admin/medicines/add" className="btn-primary text-sm">
            <PlusCircle className="w-4 h-4" /> Add Medicine
          </Link>
        </div>
      </div>

      {/* Seed feedback */}
      {seedMsg && (
        <div className={`mb-4 px-4 py-3 rounded-xl text-sm font-medium ${seedMsg.includes('success') ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-amber-50 text-amber-700 border border-amber-200'}`}>
          {seedMsg}
        </div>
      )}
      {authSeedMsg && (
        <div className={`mb-5 px-4 py-3 rounded-xl text-sm font-medium ${authSeedMsg.startsWith('✅') ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-red-50 text-red-700 border border-red-200'}`}>
          {authSeedMsg}
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
        {stats.map(({ label, value, icon: Icon, color, trend }) => (
          <div key={label} className="card hover:shadow-md transition-shadow">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-sm text-gray-500 mb-1">{label}</p>
                <p className="text-3xl font-bold text-gray-900">{value}</p>
                <p className="text-xs text-gray-400 mt-1">{trend}</p>
              </div>
              <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center`}>
                <Icon className="w-5 h-5" />
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Stock */}
        <div className="card">
          <h2 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
            <Activity className="w-4 h-4 text-primary-600" /> Stock Overview
          </h2>
          <div className="space-y-3">
            {[
              { label: 'In Stock',     value: inStock,    color: 'bg-emerald-500' },
              { label: 'Low Stock',    value: lowStock,   color: 'bg-amber-400' },
              { label: 'Out of Stock', value: outOfStock, color: 'bg-red-400' },
            ].map(({ label, value, color }) => (
              <div key={label}>
                <div className="flex justify-between text-sm mb-1">
                  <span className="text-gray-600">{label}</span>
                  <span className="font-semibold">{value}</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div className={`${color} h-2 rounded-full`}
                    style={{ width: medicines.length ? `${(value / medicines.length) * 100}%` : '0%' }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Categories */}
        <div className="card lg:col-span-2">
          <h2 className="font-semibold text-gray-900 mb-4">Medicines by Category</h2>
          {Object.keys(catMap).length === 0
            ? <p className="text-sm text-gray-400">No medicines yet. Seed sample data to get started.</p>
            : <div className="grid grid-cols-2 gap-2">
                {Object.entries(catMap).map(([cat, count]) => (
                  <div key={cat} className="flex items-center justify-between bg-gray-50 rounded-lg px-3 py-2">
                    <span className="text-sm text-gray-700 truncate">{cat}</span>
                    <span className="text-sm font-bold text-primary-600 ml-2 shrink-0">{count}</span>
                  </div>
                ))}
              </div>
          }
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending pharmacy requests */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900 flex items-center gap-2">
              <Clock className="w-4 h-4 text-yellow-500" /> Pending Requests
              {pendingCount > 0 && (
                <span className="bg-yellow-400 text-yellow-900 text-xs font-bold px-1.5 py-0.5 rounded-full">{pendingCount}</span>
              )}
            </h2>
            <Link to="/admin/pharmacies" className="text-sm text-primary-600 flex items-center gap-1">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {pending.length === 0
            ? <div className="text-center py-8"><CheckCircle className="w-10 h-10 text-emerald-300 mx-auto mb-2" /><p className="text-sm text-gray-500">No pending requests</p></div>
            : pending.map(r => (
              <Link key={r.id} to="/admin/pharmacies"
                className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0 hover:bg-gray-50 -mx-2 px-2 rounded-lg transition-colors">
                <div>
                  <p className="text-sm font-semibold text-gray-900">{r.pharmacyName}</p>
                  <p className="text-xs text-gray-500">{r.ownerName}</p>
                </div>
                <span className="text-xs bg-yellow-50 border border-yellow-200 text-yellow-700 px-2.5 py-1 rounded-full font-medium">Pending</span>
              </Link>
            ))
          }
        </div>

        {/* Recent medicines */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-semibold text-gray-900">Recent Medicines</h2>
            <Link to="/admin/medicines" className="text-sm text-primary-600 flex items-center gap-1">
              View all <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {recent.length === 0
            ? <p className="text-sm text-gray-400 text-center py-8">No medicines yet.</p>
            : recent.map(m => {
                const minPrice = m.listings?.length ? Math.min(...m.listings.map(l => l.price)) : null;
                const hasStock = m.listings?.some(l => l.availability === 'In Stock');
                return (
                  <div key={m.id} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{m.name}</p>
                      <p className="text-xs text-gray-500">{m.category} · {m.type}</p>
                    </div>
                    <div className="text-right">
                      {minPrice && <p className="text-sm font-bold text-gray-900">From ৳{minPrice}</p>}
                      <span className={`text-xs font-medium ${hasStock ? 'text-emerald-600' : 'text-red-500'}`}>
                        {hasStock ? 'In Stock' : 'Out of Stock'}
                      </span>
                    </div>
                  </div>
                );
              })
          }
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
