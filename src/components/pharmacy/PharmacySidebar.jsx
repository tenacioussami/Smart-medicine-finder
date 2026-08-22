import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Pill, ShoppingBag, PlusCircle, LogOut, Menu, X, Store, ChevronRight, BarChart3 } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { pharmacies } from '../../data/pharmacies';

const navItems = [
  { to: '/pharmacy/dashboard', label: 'Dashboard', icon: LayoutDashboard, exact: true },
  { to: '/pharmacy/medicines', label: 'My Medicines', icon: Pill },
  { to: '/pharmacy/medicines/add', label: 'Add Medicine', icon: PlusCircle },
  { to: '/pharmacy/orders', label: 'Orders', icon: ShoppingBag },
];

const PharmacySidebar = () => {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const pharmacy = pharmacies.find(p => p.id === user?.pharmacyId);
  const isActive = (to, exact) => exact ? location.pathname === to : location.pathname.startsWith(to);

  const Nav = () => (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-teal-600 to-primary-500 rounded-xl flex items-center justify-center shadow">
            <Store className="w-4 h-4 text-white" />
          </div>
          <div className="min-w-0">
            <p className="font-bold text-gray-900 text-sm truncate">{pharmacy?.name || 'Pharmacy'}</p>
            <p className={`text-xs font-medium ${pharmacy?.verificationStatus === 'Verified' ? 'text-emerald-600' : 'text-amber-600'}`}>
              ● {pharmacy?.verificationStatus || 'Pending'}
            </p>
          </div>
        </div>
      </div>
      {user && (
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-teal-500 flex items-center justify-center text-white font-semibold text-sm">{user.name.charAt(0)}</div>
            <div className="min-w-0"><p className="text-sm font-semibold text-gray-900 truncate">{user.name}</p><p className="text-xs text-gray-500 truncate">{user.email}</p></div>
          </div>
        </div>
      )}
      <nav className="flex-1 p-3 space-y-0.5">
        {navItems.map(({ to, label, icon: Icon, exact }) => {
          const active = isActive(to, exact);
          return (
            <Link key={to} to={to} onClick={() => setOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${active ? 'bg-teal-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'}`}>
              <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-gray-400 group-hover:text-gray-600'}`} />
              {label}
              {active && <ChevronRight className="w-3 h-3 ml-auto" />}
            </Link>
          );
        })}
      </nav>
      <div className="p-3 border-t border-gray-100">
        <button onClick={() => { logout(); navigate('/'); }}
          className="flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium text-red-600 hover:bg-red-50 w-full transition-colors">
          <LogOut className="w-4 h-4" /> Sign Out
        </button>
      </div>
    </div>
  );

  return (
    <>
      <button className="lg:hidden fixed top-4 left-4 z-50 p-2 bg-white rounded-xl shadow-md border border-gray-100" onClick={() => setOpen(!open)}>
        {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
      </button>
      {open && <div className="lg:hidden fixed inset-0 z-40 bg-black/30" onClick={() => setOpen(false)} />}
      <aside className={`lg:hidden fixed left-0 top-0 h-full z-40 w-64 bg-white shadow-xl transform transition-transform ${open ? 'translate-x-0' : '-translate-x-full'}`}><Nav /></aside>
      <aside className="hidden lg:flex flex-col w-64 bg-white border-r border-gray-100 min-h-screen sticky top-0 shrink-0"><Nav /></aside>
    </>
  );
};

export default PharmacySidebar;
