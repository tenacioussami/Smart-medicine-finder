import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  placeOrder as apiPlaceOrder,
  getOrdersByConsumer as apiGetConsumerOrders,
  getOrdersByPharmacy as apiGetPharmacyOrders,
  getAllOrders         as apiGetAllOrders,
  updateOrderStatus   as apiUpdateStatus,
} from '../api/orders';
import { useAuth } from './AuthContext';

const OrderContext = createContext(null);

export const OrderProvider = ({ children }) => {
  const { user, isAdmin, isPharmacy, isConsumer } = useAuth();
  const [orders, setOrders]   = useState([]);
  const [loading, setLoading] = useState(false);

  // Load orders whenever the logged-in user changes
  const loadOrders = useCallback(async () => {
    if (!user?.uid) { setOrders([]); return; }
    setLoading(true);
    try {
      let data = [];
      if (isAdmin)    data = await apiGetAllOrders();
      else if (isPharmacy && user.pharmacyId)
                      data = await apiGetPharmacyOrders(user.pharmacyId);
      else if (isConsumer)
                      data = await apiGetConsumerOrders(user.uid);
      setOrders(data);
    } catch (e) {
      console.error('Failed to load orders:', e);
    }
    setLoading(false);
  }, [user, isAdmin, isPharmacy, isConsumer]);

  useEffect(() => { loadOrders(); }, [loadOrders]);

  const placeOrder = async (orderData) => {
    const order = await apiPlaceOrder({ ...orderData, consumerId: user.uid });
    setOrders(prev => [order, ...prev]);
    return order;
  };

  const updateStatus = async (orderId, status, note = '') => {
    await apiUpdateStatus(orderId, status, note);
    setOrders(prev => prev.map(o =>
      o.id === orderId
        ? { ...o, status, timeline: [...(o.timeline || []), { status, note, time: new Date().toISOString() }] }
        : o
    ));
  };

  const cancelOrder = (orderId) => updateStatus(orderId, 'Cancelled', 'Cancelled by consumer');

  const getOrdersByConsumer = (uid) => orders.filter(o => o.consumerId === uid);
  const getOrdersByPharmacy = (pid) => orders.filter(o => o.pharmacyId === pid);

  return (
    <OrderContext.Provider value={{
      orders, loading, loadOrders,
      placeOrder, updateStatus, cancelOrder,
      getOrdersByConsumer, getOrdersByPharmacy,
    }}>
      {children}
    </OrderContext.Provider>
  );
};

export const useOrders = () => {
  const ctx = useContext(OrderContext);
  if (!ctx) throw new Error('useOrders must be inside OrderProvider');
  return ctx;
};
