import { Link } from 'react-router-dom';
import { Pill, ShoppingBag, TrendingUp, Package, ArrowRight, CheckCircle, Clock, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../context/OrderContext';
import { medicines } from '../../data/medicines';
import { pharmacies } from '../../data/pharmacies';

const STATUS_COLORS = { Pending:'bg-yellow-50 text-yellow-700', Confirmed:'bg-blue-50 text-blue-700', Preparing:'bg-indigo-50 text-indigo-700', 'Out for Delivery':'bg-orange-50 text-orange-700', Delivered:'bg-emerald-50 text-emerald-700', Cancelled:'bg-red-50 text-red-700' };

const PharmacyDashboard = () => {
  const { user } = useAuth();
  const { getOrdersByPharmacy, updateStatus } = useOrders();
  const pharmacy = pharmacies.find(p => p.id === user?.pharmacyId);
  const orders = getOrdersByPharmacy(user?.pharmacyId);
  const myMeds = medicines.filter(m => m.listings?.some(l => l.pharmacyId === user?.pharmacyId));

  const inStockCount = myMeds.filter(m => m.listings.find(l => l.pharmacyId === user?.pharmacyId)?.availability === 'In Stock').length;
  const lowStockCount = myMeds.filter(m => m.listings.find(l => l.pharmacyId === user?.pharmacyId)?.availability === 'Low Stock').length;
  const pendingOrders = orders.filter(o => o.status === 'Pending');
  const revenue = orders.filter(o => o.status === 'Delivered').reduce((s, o) => s + o.subtotal, 0);

  if (pharmacy?.verificationStatus !== 'Verified') return (
    <div className="p-8 max-w-lg">
      <div className={`card border-2 ${pharmacy?.verificationStatus === 'Pending' ? 'border-amber-200 bg-amber-50' : 'border-red-200 bg-red-50'}`}>
        <div className="flex items-start gap-4">
          <AlertTriangle className={`w-8 h-8 shrink-0 mt-1 ${pharmacy?.verificationStatus === 'Pending' ? 'text-amber-600' : 'text-red-600'}`} />
          <div>
            <h2 className="font-bold text-gray-900 text-lg mb-1">
              {pharmacy?.verificationStatus === 'Pending' ? 'Verification Pending' : `Pharmacy ${pharmacy?.verificationStatus}`}
            </h2>
            <p className="text-gray-600 text-sm">
              {pharmacy?.verificationStatus === 'Pending'
                ? 'Your pharmacy is awaiting admin verification. You will be able to list medicines once verified.'
                : 'Your pharmacy registration has been rejected. Please contact support for more information.'}
            </p>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6 lg:p-8 max-w-5xl">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">{pharmacy?.name}</h1>
          <p className="text-gray-500 text-sm mt-1">Pharmacy Dashboard</p>
        </div>
        <Link to="/pharmacy/medicines/add" className="bg-teal-600 hover:bg-teal-700 text-white px-4 py-2 rounded-xl text-sm font-medium flex items-center gap-2 transition-colors">
          <Pill className="w-4 h-4" /> Add Medicine
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'My Medicines', value: myMeds.length, icon: Pill, color: 'bg-blue-50 text-blue-600' },
          { label: 'Pending Orders', value: pendingOrders.length, icon: Clock, color: 'bg-yellow-50 text-yellow-600' },
          { label: 'Total Orders', value: orders.length, icon: ShoppingBag, color: 'bg-indigo-50 text-indigo-600' },
          { label: 'Revenue', value: `৳${revenue}`, icon: TrendingUp, color: 'bg-emerald-50 text-emerald-600' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card">
            <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mb-3`}>
              <Icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Pending orders */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900">Pending Orders</h2>
            <Link to="/pharmacy/orders" className="text-sm text-teal-600 flex items-center gap-1">All orders <ArrowRight className="w-3.5 h-3.5" /></Link>
          </div>
          {pendingOrders.length === 0 ? (
            <div className="text-center py-8 text-gray-400">
              <CheckCircle className="w-10 h-10 mx-auto mb-2" />
              <p className="text-sm">No pending orders</p>
            </div>
          ) : pendingOrders.slice(0, 4).map(o => (
            <div key={o.id} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
              <div>
                <p className="text-sm font-semibold text-gray-900">{o.id}</p>
                <p className="text-xs text-gray-500">{o.consumerName} · ৳{o.total}</p>
              </div>
              <div className="flex gap-1.5">
                <button onClick={() => updateStatus(o.id, 'Confirmed', 'Accepted by pharmacy')}
                  className="text-xs bg-emerald-50 text-emerald-700 hover:bg-emerald-100 px-2.5 py-1.5 rounded-lg font-medium transition-colors">Accept</button>
                <button onClick={() => updateStatus(o.id, 'Cancelled', 'Rejected by pharmacy')}
                  className="text-xs bg-red-50 text-red-700 hover:bg-red-100 px-2.5 py-1.5 rounded-lg font-medium transition-colors">Reject</button>
              </div>
            </div>
          ))}
        </div>

        {/* Stock alert */}
        <div className="card">
          <h2 className="font-bold text-gray-900 mb-4">Stock Status</h2>
          <div className="space-y-3 mb-4">
            {[
              { label: 'In Stock', value: inStockCount, color: 'bg-emerald-500' },
              { label: 'Low Stock', value: lowStockCount, color: 'bg-amber-400' },
              { label: 'Out of Stock', value: myMeds.length - inStockCount - lowStockCount, color: 'bg-red-400' },
            ].map(({ label, value, color }) => (
              <div key={label}>
                <div className="flex justify-between text-sm mb-1"><span className="text-gray-600">{label}</span><span className="font-semibold">{value}</span></div>
                <div className="w-full bg-gray-100 rounded-full h-2">
                  <div className={`${color} h-2 rounded-full`} style={{ width: myMeds.length ? `${(value / myMeds.length) * 100}%` : '0%' }} />
                </div>
              </div>
            ))}
          </div>
          <Link to="/pharmacy/medicines" className="text-sm text-teal-600 hover:text-teal-700 font-medium">Manage medicines →</Link>
        </div>
      </div>
    </div>
  );
};

export default PharmacyDashboard;
