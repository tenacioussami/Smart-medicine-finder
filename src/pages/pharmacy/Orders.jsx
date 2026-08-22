import { useState } from 'react';
import { ShoppingBag, ChevronDown, ChevronUp, CheckCircle, Truck, Package } from 'lucide-react';
import { useOrders } from '../../context/OrderContext';
import { useAuth } from '../../context/AuthContext';

const STATUS_COLORS = { Pending:'bg-yellow-50 text-yellow-700 border-yellow-200', Confirmed:'bg-blue-50 text-blue-700 border-blue-200', Preparing:'bg-indigo-50 text-indigo-700 border-indigo-200', 'Out for Delivery':'bg-orange-50 text-orange-700 border-orange-200', Delivered:'bg-emerald-50 text-emerald-700 border-emerald-200', Cancelled:'bg-red-50 text-red-700 border-red-200' };
const NEXT_STATUS = { Confirmed:'Preparing', Preparing:'Out for Delivery', 'Out for Delivery':'Delivered' };
const NEXT_LABEL = { Confirmed:'Mark Preparing', Preparing:'Out for Delivery', 'Out for Delivery':'Mark Delivered' };

const PharmacyOrders = () => {
  const { user } = useAuth();
  const { getOrdersByPharmacy, updateStatus } = useOrders();
  const orders = getOrdersByPharmacy(user?.pharmacyId);
  const [expanded, setExpanded] = useState(null);
  const [filter, setFilter] = useState('');
  const filtered = filter ? orders.filter(o => o.status === filter) : orders;
  const STATUSES = ['Pending','Confirmed','Preparing','Out for Delivery','Delivered','Cancelled'];

  return (
    <div className="p-6 lg:p-8 max-w-4xl">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 bg-teal-50 rounded-xl flex items-center justify-center">
          <ShoppingBag className="w-5 h-5 text-teal-600" />
        </div>
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Orders</h1>
          <p className="text-sm text-gray-500">{orders.length} total orders</p>
        </div>
      </div>

      <div className="flex gap-2 overflow-x-auto pb-2 mb-5">
        {['', ...STATUSES].map(s => (
          <button key={s} onClick={() => setFilter(s)}
            className={`px-3 py-1.5 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${filter === s ? 'bg-teal-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'}`}>
            {s || 'All'} {s && `(${orders.filter(o => o.status === s).length})`}
          </button>
        ))}
      </div>

      {filtered.length === 0 ? (
        <div className="text-center py-16 text-gray-400">
          <ShoppingBag className="w-12 h-12 mx-auto mb-3" />
          <p className="font-semibold text-gray-600">No orders found</p>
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
                  <p className="text-sm text-gray-700 mt-1 font-medium">{order.consumerName}</p>
                  <p className="text-xs text-gray-400">{new Date(order.createdAt).toLocaleDateString('en-BD', { day:'numeric', month:'short', hour:'2-digit', minute:'2-digit' })}</p>
                </div>
                <div className="text-right shrink-0">
                  <p className="font-bold text-teal-600">৳{order.total.toFixed(2)}</p>
                  <p className="text-xs text-gray-400">{order.items.length} item{order.items.length !== 1 ? 's' : ''}</p>
                </div>
              </div>

              <div className="flex items-center gap-2 mt-3 flex-wrap">
                <button onClick={() => setExpanded(expanded === order.id ? null : order.id)}
                  className="flex items-center gap-1 text-xs text-gray-600 bg-gray-50 hover:bg-gray-100 px-3 py-1.5 rounded-lg transition-colors">
                  {expanded === order.id ? <><ChevronUp className="w-3 h-3" /> Hide</> : <><ChevronDown className="w-3 h-3" /> Details</>}
                </button>
                {order.status === 'Pending' && (
                  <>
                    <button onClick={() => updateStatus(order.id, 'Confirmed', 'Order accepted by pharmacy')}
                      className="flex items-center gap-1 text-xs bg-emerald-50 text-emerald-700 hover:bg-emerald-100 px-3 py-1.5 rounded-lg font-medium transition-colors">
                      <CheckCircle className="w-3 h-3" /> Accept
                    </button>
                    <button onClick={() => updateStatus(order.id, 'Cancelled', 'Rejected by pharmacy')}
                      className="flex items-center gap-1 text-xs bg-red-50 text-red-700 hover:bg-red-100 px-3 py-1.5 rounded-lg font-medium transition-colors">
                      Reject
                    </button>
                  </>
                )}
                {NEXT_STATUS[order.status] && (
                  <button onClick={() => updateStatus(order.id, NEXT_STATUS[order.status])}
                    className="flex items-center gap-1 text-xs bg-teal-50 text-teal-700 hover:bg-teal-100 px-3 py-1.5 rounded-lg font-medium transition-colors">
                    <Truck className="w-3 h-3" /> {NEXT_LABEL[order.status]}
                  </button>
                )}
              </div>

              {expanded === order.id && (
                <div className="mt-4 pt-4 border-t border-gray-100 space-y-3">
                  <div>
                    {order.items.map((item, i) => (
                      <div key={i} className="flex justify-between text-sm py-1.5">
                        <span>{item.medicine.name} × {item.qty}</span>
                        <span className="font-medium">৳{(item.price * item.qty).toFixed(2)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="text-xs text-gray-500 bg-gray-50 rounded-lg p-3">
                    <p><strong>Deliver to:</strong> {order.deliveryAddress.fullName} · {order.deliveryAddress.phone}</p>
                    <p>{order.deliveryAddress.address}, {order.deliveryAddress.city}</p>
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

export default PharmacyOrders;
