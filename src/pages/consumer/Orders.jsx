import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, ChevronDown, ChevronUp, X, Clock } from 'lucide-react';
import { useOrders } from '../../context/OrderContext';
import { useAuth } from '../../context/AuthContext';

const STATUS_COLORS = { Pending:'bg-yellow-50 text-yellow-700 border-yellow-200', Confirmed:'bg-blue-50 text-blue-700 border-blue-200', Preparing:'bg-indigo-50 text-indigo-700 border-indigo-200', 'Out for Delivery':'bg-orange-50 text-orange-700 border-orange-200', Delivered:'bg-emerald-50 text-emerald-700 border-emerald-200', Cancelled:'bg-red-50 text-red-700 border-red-200', Rejected:'bg-red-50 text-red-700 border-red-200' };
const PAYMENT_LABELS = { cod:'Cash on Delivery', mobile:'Mobile Payment', card:'Card Payment' };

const ConsumerOrders = () => {
  const { user } = useAuth();
  const { getOrdersByConsumer, cancelOrder } = useOrders();
  const orders = getOrdersByConsumer(user?.id);
  const [expanded, setExpanded] = useState(null);
  const [filter, setFilter] = useState('');

  const filtered = filter ? orders.filter(o => o.status === filter) : orders;
  const STATUSES = ['Pending','Confirmed','Preparing','Out for Delivery','Delivered','Cancelled'];

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 py-8">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-primary-50 rounded-xl flex items-center justify-center">
          <Package className="w-5 h-5 text-primary-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">My Orders</h1>
          <p className="text-sm text-gray-500">{orders.length} order{orders.length !== 1 ? 's' : ''}</p>
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2 mb-5">
        {['', ...STATUSES].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${filter === s ? 'bg-primary-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {s || 'All'} {s && `(${orders.filter(o => o.status === s).length})`}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16">
          <Package className="w-12 h-12 text-gray-300 mx-auto mb-3" />
          <p className="text-gray-600 font-semibold">No orders found</p>
          <Link to="/search" className="btn-primary inline-flex mt-4">Start Shopping</Link>
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map(order => (
            <div key={order.id} className="card">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-mono text-sm font-semibold text-gray-700">{order.id}</span>
                    <span className={`text-xs font-medium px-2 py-0.5 rounded-full border ${STATUS_COLORS[order.status] || 'bg-gray-50 text-gray-500 border-gray-200'}`}>{order.status}</span>
                  </div>
                  <p className="text-sm text-gray-600 mt-1">{order.pharmacyName}</p>
                  <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString('en-BD', { day:'numeric', month:'short', year:'numeric', hour:'2-digit', minute:'2-digit' })}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-primary-600">৳{order.total.toFixed(2)}</p>
                  <p className="text-xs text-gray-400">{order.items.length} item{order.items.length !== 1 ? 's' : ''}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-3">
                <button onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                  className="flex items-center gap-1 text-xs text-gray-600 hover:text-gray-900 bg-gray-50 hover:bg-gray-100 px-3 py-1.5 rounded-lg transition-colors">
                  {expanded === order.id ? <><ChevronUp className="w-3 h-3" /> Hide</> : <><ChevronDown className="w-3 h-3" /> Details</>}
                </button>
                {order.status === 'Pending' && (
                  <button onClick={() => cancelOrder(order.id)}
                    className="flex items-center gap-1 text-xs text-red-600 hover:text-red-700 bg-red-50 hover:bg-red-100 px-3 py-1.5 rounded-lg transition-colors">
                    <X className="w-3 h-3" /> Cancel
                  </button>
                )}
              </div>

              {expanded === order.id && (
                <div className="mt-4 pt-4 border-t border-gray-100 space-y-4">
                  {/* Items */}
                  <div>
                    <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">Items</h4>
                    {order.items.map((item, i) => (
                      <div key={i} className="flex justify-between text-sm py-1.5">
                        <span className="text-gray-700">{item.medicine.name} × {item.qty}</span>
                        <span className="font-medium">৳{(item.price * item.qty).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  {/* Timeline */}
                  <div>
                    <h4 className="text-xs font-semibold text-gray-500 uppercase mb-2">Timeline</h4>
                    <div className="space-y-2">
                      {order.timeline.map((t, i) => (
                        <div key={i} className="flex items-start gap-2 text-xs">
                          <Clock className="w-3 h-3 text-primary-500 mt-0.5 shrink-0" />
                          <div>
                            <span className="font-medium text-gray-700">{t.status}</span>
                            {t.note && <span className="text-gray-500"> — {t.note}</span>}
                            <span className="text-gray-400 ml-2">{new Date(t.time).toLocaleTimeString()}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                  {/* Address */}
                  <div className="text-xs text-gray-500 bg-gray-50 rounded-lg p-3">
                    <span className="font-medium text-gray-700">Delivery: </span>
                    {order.deliveryAddress.address}, {order.deliveryAddress.city} · {PAYMENT_LABELS[order.paymentMethod]}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default ConsumerOrders;
