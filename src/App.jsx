import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { CartProvider } from './context/CartContext';
import { OrderProvider } from './context/OrderContext';
import { PharmacyRequestsProvider } from './context/PharmacyRequestsContext';

import Navbar from './components/layout/Navbar';
import Footer from './components/layout/Footer';
import AdminSidebar from './components/admin/AdminSidebar';
import PharmacySidebar from './components/pharmacy/PharmacySidebar';

// Public pages
import Home from './pages/Home';
import SearchResults from './pages/SearchResults';
import MedicineDetails from './pages/MedicineDetails';
import Pharmacies from './pages/Pharmacies';
import Favorites from './pages/Favorites';
import Profile from './pages/Profile';
import Cart from './pages/Cart';
import Checkout from './pages/Checkout';
import OrderConfirmation from './pages/OrderConfirmation';

// Auth pages
import Login from './pages/Login';
import Register from './pages/Register';

// Consumer pages
import ConsumerDashboard from './pages/consumer/Dashboard';
import ConsumerOrders from './pages/consumer/Orders';

// Pharmacy pages
import PharmacyRegister from './pages/pharmacy/Register';
import PharmacyDashboard from './pages/pharmacy/Dashboard';
import PharmacyOrders from './pages/pharmacy/Orders';
import PharmacyMedicines from './pages/pharmacy/Medicines';
import PharmacyAddMedicine from './pages/pharmacy/AddMedicine';

// Admin pages
import AdminDashboard from './pages/admin/Dashboard';
import AdminMedicineList from './pages/admin/MedicineList';
import AdminAddMedicine from './pages/admin/AddMedicine';
import AdminPharmacyManagement from './pages/admin/PharmacyManagement';
import AdminUserManagement from './pages/admin/UserManagement';
import AdminCategories from './pages/admin/Categories';

// ── Guards ─────────────────────────────────────────────────────────────────
const AdminGuard = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user || user.role !== 'Admin') return <Navigate to="/login" replace />;
  return children;
};
const PharmacyGuard = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user || user.role !== 'Pharmacy') return <Navigate to="/login" replace />;
  return children;
};
const ConsumerGuard = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  if (!user) return <Navigate to="/login" replace />;
  return children;
};

// ── Layouts ────────────────────────────────────────────────────────────────
const PublicLayout = ({ children }) => (
  <div className="flex flex-col min-h-screen">
    <Navbar />
    <main className="flex-1">{children}</main>
    <Footer />
  </div>
);
const AdminLayout = ({ children }) => (
  <div className="flex min-h-screen bg-gray-50">
    <AdminSidebar />
    <main className="flex-1 min-w-0 overflow-auto">{children}</main>
  </div>
);
const PharmacyLayout = ({ children }) => (
  <div className="flex min-h-screen bg-gray-50">
    <PharmacySidebar />
    <main className="flex-1 min-w-0 overflow-auto">{children}</main>
  </div>
);

const AppRoutes = () => (
  <Routes>
    {/* Public */}
    <Route path="/"             element={<PublicLayout><Home /></PublicLayout>} />
    <Route path="/search"       element={<PublicLayout><SearchResults /></PublicLayout>} />
    <Route path="/medicine/:id" element={<PublicLayout><MedicineDetails /></PublicLayout>} />
    <Route path="/pharmacies"   element={<PublicLayout><Pharmacies /></PublicLayout>} />
    <Route path="/favorites"    element={<PublicLayout><Favorites /></PublicLayout>} />
    <Route path="/profile"      element={<PublicLayout><Profile /></PublicLayout>} />
    <Route path="/cart"         element={<PublicLayout><Cart /></PublicLayout>} />
    <Route path="/checkout"     element={<PublicLayout><ConsumerGuard><Checkout /></ConsumerGuard></PublicLayout>} />
    <Route path="/order-confirmation/:orderId" element={<PublicLayout><OrderConfirmation /></PublicLayout>} />

    {/* Auth */}
    <Route path="/login"             element={<Login />} />
    <Route path="/register"          element={<Register />} />
    <Route path="/pharmacy/register" element={<PharmacyRegister />} />

    {/* Consumer */}
    <Route path="/consumer/dashboard" element={<PublicLayout><ConsumerGuard><ConsumerDashboard /></ConsumerGuard></PublicLayout>} />
    <Route path="/consumer/orders"    element={<PublicLayout><ConsumerGuard><ConsumerOrders /></ConsumerGuard></PublicLayout>} />

    {/* Pharmacy */}
    <Route path="/pharmacy/dashboard"     element={<PharmacyGuard><PharmacyLayout><PharmacyDashboard /></PharmacyLayout></PharmacyGuard>} />
    <Route path="/pharmacy/orders"        element={<PharmacyGuard><PharmacyLayout><PharmacyOrders /></PharmacyLayout></PharmacyGuard>} />
    <Route path="/pharmacy/medicines"     element={<PharmacyGuard><PharmacyLayout><PharmacyMedicines /></PharmacyLayout></PharmacyGuard>} />
    <Route path="/pharmacy/medicines/add" element={<PharmacyGuard><PharmacyLayout><PharmacyAddMedicine /></PharmacyLayout></PharmacyGuard>} />

    {/* Admin */}
    <Route path="/admin"               element={<AdminGuard><AdminLayout><AdminDashboard /></AdminLayout></AdminGuard>} />
    <Route path="/admin/medicines"     element={<AdminGuard><AdminLayout><AdminMedicineList /></AdminLayout></AdminGuard>} />
    <Route path="/admin/medicines/add" element={<AdminGuard><AdminLayout><AdminAddMedicine /></AdminLayout></AdminGuard>} />
    <Route path="/admin/pharmacies"    element={<AdminGuard><AdminLayout><AdminPharmacyManagement /></AdminLayout></AdminGuard>} />
    <Route path="/admin/users"         element={<AdminGuard><AdminLayout><AdminUserManagement /></AdminLayout></AdminGuard>} />
    <Route path="/admin/categories"    element={<AdminGuard><AdminLayout><AdminCategories /></AdminLayout></AdminGuard>} />

    <Route path="*" element={<Navigate to="/" replace />} />
  </Routes>
);

const App = () => (
  <BrowserRouter>
    <AuthProvider>
      <PharmacyRequestsProvider>
        <FavoritesProvider>
          <CartProvider>
            <OrderProvider>
              <AppRoutes />
            </OrderProvider>
          </CartProvider>
        </FavoritesProvider>
      </PharmacyRequestsProvider>
    </AuthProvider>
  </BrowserRouter>
);

export default App;
