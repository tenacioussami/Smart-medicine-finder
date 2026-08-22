import { Link } from 'react-router-dom';
import { ShoppingBag, Clock, Heart, User, Package, ArrowRight, CheckCircle } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../context/OrderContext';
import { useFavorites } from '../../context/FavoritesContext';
import { medicines } from '../../data/medicines';

const STATUS_COLORS = { Pending:'bg-yellow-50 text-yellow-700 border-yellow-200', Confirmed:'bg-blue-50 text-blue-700 border-blue-200', Preparing:'bg-indigo-50 text-indigo-700 border-indigo-200', 'Out for Delivery':'bg-orange-50 text-orange-700 border-orange-200', Delivered:'bg-emerald-50 text-emerald-700 border-emerald-200', Cancelled:'bg-red-50 text-red-700 border-red-200' };

const ConsumerDashboard = () => {
  const { user } = useAuth();
  const { getOrdersByConsumer } = useOrders();
  const { favorites } = useFavorites();
  const orders = getOrdersByConsumer(user?.id);
  const recent = orders.slice(0, 3);
  const favMeds = medicines.filter(m => favorites.includes(m.id)).slice(0, 3);

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-8">
        <h1 className="text-2xl font-bold text-gray-900">My Dashboard</h1>
        <p className="text-gray-500 text-sm mt-1">Welcome back, {user?.name?.split(' ')[0]}!</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
        {[
          { label: 'Total Orders', value: orders.length, icon: ShoppingBag, color: 'bg-blue-50 text-blue-600' },
          { label: 'Active Orders', value: orders.filter(o => !['Delivered','Cancelled'].includes(o.status)).length, icon: Clock, color: 'bg-orange-50 text-orange-600' },
          { label: 'Delivered', value: orders.filter(o => o.status === 'Delivered').length, icon: CheckCircle, color: 'bg-emerald-50 text-emerald-600' },
          { label: 'Favorites', value: favorites.length, icon: Heart, color: 'bg-red-50 text-red-600' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="card text-center">
            <div className={`w-10 h-10 rounded-xl ${color} flex items-center justify-center mx-auto mb-2`}>
              <Icon className="w-5 h-5" />
            </div>
            <p className="text-2xl font-bold text-gray-900">{value}</p>
            <p className="text-xs text-gray-500 mt-0.5">{label}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent orders */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900">Recent Orders</h2>
            <Link to="/consumer/orders" className="text-sm text-primary-600 flex items-center gap-1">View all <ArrowRight className="w-3.5 h-3.5" /></Link>
          </div>
          {recent.length === 0 ? (
            <div className="text-center py-8">
              <Package className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No orders yet</p>
              <Link to="/search" className="text-sm text-primary-600 font-medium">Start shopping →</Link>
            </div>
          ) : recent.map(o => (
            <div key={o.id} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0">
              <div>
                <p className="text-sm font-semibold text-gray-900">{o.id}</p>
                <p className="text-xs text-gray-500">{o.pharmacyName} · ৳{o.total.toFixed(2)}</p>
              </div>
              <span className={`text-xs font-medium px-2.5 py-1 rounded-full border ${STATUS_COLORS[o.status] || 'bg-gray-50 text-gray-600 border-gray-200'}`}>{o.status}</span>
            </div>
          ))}
        </div>

        {/* Saved medicines */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900">Saved Medicines</h2>
            <Link to="/favorites" className="text-sm text-primary-600 flex items-center gap-1">View all <ArrowRight className="w-3.5 h-3.5" /></Link>
          </div>
          {favMeds.length === 0 ? (
            <div className="text-center py-8">
              <Heart className="w-10 h-10 text-gray-300 mx-auto mb-2" />
              <p className="text-sm text-gray-500">No saved medicines</p>
              <Link to="/search" className="text-sm text-primary-600 font-medium">Browse medicines →</Link>
            </div>
          ) : favMeds.map(m => (
            <Link key={m.id} to={`/medicine/${m.id}`} className="flex items-center justify-between py-3 border-b border-gray-50 last:border-0 hover:bg-gray-50 -mx-2 px-2 rounded-lg transition-colors">
              <div>
                <p className="text-sm font-semibold text-gray-900">{m.name}</p>
                <p className="text-xs text-gray-500">{m.genericName}</p>
              </div>
              <span className="text-sm font-bold text-primary-600">৳{m.listings?.[0]?.price}</span>
            </Link>
          ))}
        </div>
      </div>

      {/* Quick links */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-6">
        {[
          { to: '/search', label: 'Find Medicine', icon: Package },
          { to: '/consumer/orders', label: 'My Orders', icon: ShoppingBag },
          { to: '/favorites', label: 'Favorites', icon: Heart },
          { to: '/profile', label: 'My Profile', icon: User },
        ].map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} className="card text-center hover:shadow-md transition-shadow py-4">
            <Icon className="w-6 h-6 text-primary-600 mx-auto mb-2" />
            <p className="text-sm font-medium text-gray-700">{label}</p>
          </Link>
        ))}
      </div>
    </div>
  );
};

export default ConsumerDashboard;
