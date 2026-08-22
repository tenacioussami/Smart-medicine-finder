import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { MapPin, CreditCard, Smartphone, Banknote, ChevronRight, Package, AlertCircle } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useOrders } from '../context/OrderContext';
import { useAuth } from '../context/AuthContext';

const DELIVERY_CHARGE = 50;
const PAYMENT_METHODS = [
  { id: 'cod',    label: 'Cash on Delivery',  icon: Banknote,    desc: 'Pay when you receive' },
  { id: 'mobile', label: 'Mobile Payment',    icon: Smartphone,  desc: 'bKash / Nagad / Rocket' },
  { id: 'card',   label: 'Debit/Credit Card', icon: CreditCard,  desc: 'Visa / Mastercard' },
];

const Checkout = () => {
  const { items, subtotal, clearCart } = useCart();
  const { placeOrder } = useOrders();
  const { user } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: user?.name || '', phone: user?.phone || '',
    address: '', city: 'Dhaka', postalCode: '', notes: '',
  });
  const [paymentMethod, setPaymentMethod] = useState('cod');
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);

  const set = (f, v) => { setForm(p => ({ ...p, [f]: v })); setErrors(p => ({ ...p, [f]: '' })); };

  const validate = () => {
    const e = {};
    if (!form.fullName.trim()) e.fullName = 'Name required';
    if (!form.phone.trim()) e.phone = 'Phone required';
    if (!form.address.trim()) e.address = 'Address required';
    return e;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const errs = validate();
    if (Object.keys(errs).length) return setErrors(errs);
    setLoading(true);
    await new Promise(r => setTimeout(r, 800));

    // Group items by pharmacy
    const pharmacyGroups = {};
    items.forEach(item => {
      if (!pharmacyGroups[item.pharmacyId]) pharmacyGroups[item.pharmacyId] = { pharmacyId: item.pharmacyId, pharmacyName: item.pharmacyName, items: [] };
      pharmacyGroups[item.pharmacyId].items.push(item);
    });

    // Place one order per pharmacy
    const orders = Object.values(pharmacyGroups).map(group => placeOrder({
      consumerId: user.id,
      consumerName: form.fullName,
      pharmacyId: group.pharmacyId,
      pharmacyName: group.pharmacyName,
      items: group.items,
      subtotal: group.items.reduce((s, i) => s + i.price * i.qty, 0),
      deliveryCharge: DELIVERY_CHARGE,
      total: group.items.reduce((s, i) => s + i.price * i.qty, 0) + DELIVERY_CHARGE,
      paymentMethod,
      deliveryAddress: form,
      estimatedDelivery: '2–4 hours',
    }));

    clearCart();
    navigate(`/order-confirmation/${orders[0].id}`, { state: { orders } });
    setLoading(false);
  };

  const total = subtotal + DELIVERY_CHARGE;

  if (items.length === 0) return (
    <div className="max-w-md mx-auto px-4 py-20 text-center">
      <Package className="w-16 h-16 text-gray-300 mx-auto mb-4" />
      <h2 className="text-xl font-bold text-gray-800 mb-2">Cart is empty</h2>
      <Link to="/search" className="btn-primary inline-flex mt-4">Browse Medicines</Link>
    </div>
  );

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Checkout</h1>

      <form onSubmit={handleSubmit}>
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-5">
            {/* Delivery address */}
            <div className="card">
              <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <MapPin className="w-5 h-5 text-primary-600" /> Delivery Address
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { id: 'fullName', label: 'Full Name *', placeholder: 'Your full name' },
                  { id: 'phone', label: 'Phone Number *', placeholder: '+880 1XXX-XXXXXX' },
                ].map(({ id, label, placeholder }) => (
                  <div key={id}>
                    <label htmlFor={`co-${id}`} className="block text-sm font-medium text-gray-700 mb-1">{label}</label>
                    <input id={`co-${id}`} value={form[id]} onChange={e => set(id, e.target.value)}
                      placeholder={placeholder} className={`input-field text-sm ${errors[id] ? 'border-red-400' : ''}`} />
                    {errors[id] && <p className="text-xs text-red-600 mt-1">{errors[id]}</p>}
                  </div>
                ))}
                <div className="sm:col-span-2">
                  <label htmlFor="co-address" className="block text-sm font-medium text-gray-700 mb-1">Delivery Address *</label>
                  <input id="co-address" value={form.address} onChange={e => set('address', e.target.value)}
                    placeholder="House no, Road, Area..." className={`input-field text-sm ${errors.address ? 'border-red-400' : ''}`} />
                  {errors.address && <p className="text-xs text-red-600 mt-1">{errors.address}</p>}
                </div>
                <div>
                  <label htmlFor="co-city" className="block text-sm font-medium text-gray-700 mb-1">City</label>
                  <input id="co-city" value={form.city} onChange={e => set('city', e.target.value)} className="input-field text-sm" />
                </div>
                <div>
                  <label htmlFor="co-postal" className="block text-sm font-medium text-gray-700 mb-1">Postal Code</label>
                  <input id="co-postal" value={form.postalCode} onChange={e => set('postalCode', e.target.value)} placeholder="e.g. 1209" className="input-field text-sm" />
                </div>
                <div className="sm:col-span-2">
                  <label htmlFor="co-notes" className="block text-sm font-medium text-gray-700 mb-1">Delivery Instructions (optional)</label>
                  <textarea id="co-notes" value={form.notes} onChange={e => set('notes', e.target.value)} rows={2}
                    placeholder="Any special instructions for delivery..." className="input-field text-sm resize-none" />
                </div>
              </div>
            </div>

            {/* Payment method */}
            <div className="card">
              <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-primary-600" /> Payment Method
              </h2>
              <div className="space-y-2">
                {PAYMENT_METHODS.map(({ id, label, icon: Icon, desc }) => (
                  <label key={id} className={`flex items-center gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${paymentMethod === id ? 'border-primary-500 bg-primary-50' : 'border-gray-100 hover:border-gray-200'}`}>
                    <input type="radio" name="payment" value={id} checked={paymentMethod === id} onChange={() => setPaymentMethod(id)} className="accent-primary-600" />
                    <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${paymentMethod === id ? 'bg-primary-100' : 'bg-gray-100'}`}>
                      <Icon className={`w-5 h-5 ${paymentMethod === id ? 'text-primary-600' : 'text-gray-500'}`} />
                    </div>
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{label}</p>
                      <p className="text-xs text-gray-500">{desc}</p>
                    </div>
                  </label>
                ))}
              </div>
            </div>
          </div>

          {/* Order summary */}
          <div className="lg:col-span-1">
            <div className="card sticky top-24">
              <h2 className="font-bold text-gray-900 mb-4">Order Summary</h2>
              <div className="space-y-2 mb-4 max-h-48 overflow-y-auto">
                {items.map(item => (
                  <div key={item.key} className="flex justify-between text-sm py-1.5 border-b border-gray-50">
                    <div className="min-w-0 mr-2">
                      <p className="font-medium text-gray-900 truncate">{item.medicine.name}</p>
                      <p className="text-xs text-gray-500">× {item.qty}</p>
                    </div>
                    <span className="font-medium shrink-0">৳{(item.price * item.qty).toFixed(2)}</span>
                  </div>
                ))}
              </div>
              <div className="space-y-2 pt-2 border-t border-gray-100">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span>৳{subtotal.toFixed(2)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Delivery</span>
                  <span>৳{DELIVERY_CHARGE.toFixed(2)}</span>
                </div>
                <div className="flex justify-between font-bold text-gray-900 pt-2 border-t border-gray-100">
                  <span>Total</span>
                  <span className="text-primary-600">৳{total.toFixed(2)}</span>
                </div>
              </div>
              <button type="submit" disabled={loading}
                className="mt-4 w-full py-3 bg-primary-600 hover:bg-primary-700 disabled:bg-primary-400 text-white font-semibold rounded-xl transition-colors flex items-center justify-center gap-2">
                {loading ? 'Placing Order…' : <>Place Order <ChevronRight className="w-4 h-4" /></>}
              </button>
              <p className="text-xs text-gray-400 text-center mt-2">By placing order you agree to our terms</p>
            </div>
          </div>
        </div>
      </form>
    </div>
  );
};

export default Checkout;
