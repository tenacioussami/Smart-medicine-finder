import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Pill, MapPin, Users, PlusCircle, LogOut, Menu, X, Shield, ChevronRight, Tag } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { usePharmacyRequests } from '../../context/PharmacyRequestsContext';

const AdminSidebar = () => {
  const [open, setOpen] = useState(false);
  const { user, logout } = useAuth();
  const { pendingCount } = usePharmacyRequests();
  const location = useLocation();
  const navigate = useNavigate();

  const isActive = (to, exact) => exact ? location.pathname === to : location.pathname.startsWith(to);

  const navItems = [
    { to: '/admin',                label: 'Dashboard',           icon: LayoutDashboard, exact: true },
    { to: '/admin/medicines',      label: 'Medicine List',        icon: Pill },
    { to: '/admin/medicines/add',  label: 'Add Medicine',         icon: PlusCircle },
    {
      to: '/admin/pharmacies',
      label: 'Pharmacy Requests',
      icon: MapPin,
      badge: pendingCount > 0 ? pendingCount : null,
    },
    { to: '/admin/categories',     label: 'Categories',           icon: Tag },
    { to: '/admin/users',          label: 'Users',                icon: Users },
  ];

  const Nav = () => (
    <div className="flex flex-col h-full">
      <div className="p-5 border-b border-gray-100">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 bg-gradient-to-br from-primary-600 to-teal-500 rounded-xl flex items-center justify-center shadow">
            <Shield className="w-4 h-4 text-white" />
          </div>
          <div>
            <p className="font-bold text-gray-900 text-sm">Admin Panel</p>
            <p className="text-xs text-gray-500">Smart Medicine Finder</p>
          </div>
        </div>
      </div>

      {user && (
        <div className="p-4 border-b border-gray-100">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-red-500 flex items-center justify-center text-white font-semibold text-sm">
              {user.name.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{user.name}</p>
              <p className="text-xs text-gray-500 truncate">{user.email}</p>
            </div>
          </div>
        </div>
      )}

      <nav className="flex-1 p-3 space-y-0.5">
        {navItems.map(({ to, label, icon: Icon, exact, badge }) => {
          const active = isActive(to, exact);
          return (
            <Link key={to} to={to} onClick={() => setOpen(false)}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-xl text-sm font-medium transition-all group ${
                active ? 'bg-primary-600 text-white shadow-sm' : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
              }`}>
              <Icon className={`w-4 h-4 shrink-0 ${active ? 'text-white' : 'text-gray-400 group-hover:text-gray-600'}`} />
              <span className="flex-1">{label}</span>
              {badge && (
                <span className={`text-xs font-bold px-1.5 py-0.5 rounded-full ${active ? 'bg-white/20 text-white' : 'bg-yellow-400 text-yellow-900'}`}>
                  {badge}
                </span>
              )}
              {active && !badge && <ChevronRight className="w-3 h-3 ml-auto" />}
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

export default AdminSidebar;
