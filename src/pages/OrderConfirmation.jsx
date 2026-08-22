import { useParams, useLocation, Link } from 'react-router-dom';
import { CheckCircle, Package, MapPin, Clock, ArrowRight, Printer } from 'lucide-react';
import { useOrders } from '../context/OrderContext';

const PAYMENT_LABELS = { cod: 'Cash on Delivery', mobile: 'Mobile Payment', card: 'Card Payment' };
const STATUS_COLORS = { Pending: 'bg-yellow-100 text-yellow-700', Confirmed: 'bg-blue-100 text-blue-700', Preparing: 'bg-indigo-100 text-indigo-700', 'Out for Delivery': 'bg-orange-100 text-orange-700', Delivered: 'bg-green-100 text-green-700' };

const OrderConfirmation = () => {
  const { orderId } = useParams();
  const { orders } = useOrders();
  const order = orders.find(o => o.id === orderId);

  if (!order) return (
    <div className="max-w-md mx-auto px-4 py-20 text-center">
      <p className="text-gray-500">Order not found.</p>
      <Link to="/" className="btn-primary inline-flex mt-4">Go Home</Link>
    </div>
  );

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 py-8">
      {/* Success banner */}
      <div className="text-center mb-8">
        <div className="w-20 h-20 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <CheckCircle className="w-10 h-10 text-emerald-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900">Order Placed!</h1>
        <p className="text-gray-500 mt-1">Your order has been received and is being processed.</p>
        <div className="flex items-center justify-center gap-3 mt-3">
          <span className="text-sm font-mono bg-gray-100 px-3 py-1.5 rounded-lg text-gray-700 font-semibold">{order.id}</span>
          <span className={`text-xs font-medium px-2.5 py-1 rounded-full ${STATUS_COLORS[order.status]}`}>{order.status}</span>
        </div>
      </div>

      {/* Order info */}
      <div className="space-y-4">
        <div className="card">
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2"><Package className="w-5 h-5 text-primary-600" /> Order Items</h2>
          <div className="space-y-2 mb-4">
            {order.items.map((item, i) => (
              <div key={i} className="flex justify-between text-sm py-2 border-b border-gray-50 last:border-0">
                <div>
                  <p className="font-medium text-gray-900">{item.medicine.name}</p>
                  <p className="text-xs text-gray-500">Qty: {item.qty} × ৳{item.price}</p>
                </div>
                <span className="font-semibold">৳{(item.price * item.qty).toFixed(2)}</span>
              </div>
            ))}
          </div>
          <div className="bg-gray-50 rounded-xl p-3 space-y-1">
            <div className="flex justify-between text-sm"><span className="text-gray-600">Subtotal</span><span>৳{order.subtotal.toFixed(2)}</span></div>
            <div className="flex justify-between text-sm"><span className="text-gray-600">Delivery</span><span>৳{order.deliveryCharge.toFixed(2)}</span></div>
            <div className="flex justify-between font-bold pt-1 border-t border-gray-200"><span>Total</span><span className="text-primary-600">৳{order.total.toFixed(2)}</span></div>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-3 flex items-center gap-2"><MapPin className="w-4 h-4 text-primary-600" /> Delivery Address</h3>
            <p className="text-sm text-gray-700 font-medium">{order.deliveryAddress.fullName}</p>
            <p className="text-sm text-gray-600">{order.deliveryAddress.phone}</p>
            <p className="text-sm text-gray-600">{order.deliveryAddress.address}</p>
            <p className="text-sm text-gray-600">{order.deliveryAddress.city} {order.deliveryAddress.postalCode}</p>
          </div>
          <div className="card">
            <h3 className="font-semibold text-gray-900 mb-3">Order Details</h3>
            <div className="space-y-1.5 text-sm">
              <div className="flex justify-between"><span className="text-gray-500">Pharmacy</span><span className="font-medium text-right">{order.pharmacyName}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Payment</span><span className="font-medium">{PAYMENT_LABELS[order.paymentMethod]}</span></div>
              <div className="flex justify-between"><span className="text-gray-500">Est. Delivery</span><span className="font-medium text-emerald-600">{order.estimatedDelivery}</span></div>
            </div>
          </div>
        </div>

        {/* Order timeline */}
        <div className="card">
          <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2"><Clock className="w-4 h-4 text-primary-600" /> Order Timeline</h3>
          <div className="space-y-3">
            {['Pending','Confirmed','Preparing','Out for Delivery','Delivered'].map((step, i) => {
              const done = order.timeline.some(t => t.status === step);
              const current = order.status === step;
              return (
                <div key={step} className="flex items-center gap-3">
                  <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 text-xs font-bold ${done ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-400'}`}>
                    {done ? '✓' : i + 1}
                  </div>
                  <span className={`text-sm ${current ? 'font-semibold text-primary-600' : done ? 'text-gray-700' : 'text-gray-400'}`}>{step}</span>
                  {current && <span className="text-xs bg-primary-100 text-primary-600 px-2 py-0.5 rounded-full">Current</span>}
                </div>
              );
            })}
          </div>
        </div>
      </div>

      <div className="flex gap-3 mt-6">
        <Link to="/consumer/orders" className="flex-1 btn-primary justify-center py-3">
          Track Order <ArrowRight className="w-4 h-4" />
        </Link>
        <Link to="/" className="flex-1 btn-secondary justify-center py-3">Continue Shopping</Link>
      </div>
    </div>
  );
};

export default OrderConfirmation;
