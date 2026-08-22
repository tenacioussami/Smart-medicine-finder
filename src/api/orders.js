import {
  collection, doc, getDocs, getDoc, addDoc, updateDoc,
  query, where, orderBy, serverTimestamp, arrayUnion, Timestamp,
} from 'firebase/firestore';
import { db } from '../firebase';

const COL = 'orders';

// Convert any Firestore Timestamp to a readable string
const toDateStr = (val) => {
  if (!val) return '';
  if (typeof val === 'string') return val;
  // Firestore Timestamp object {seconds, nanoseconds}
  if (val?.seconds !== undefined) {
    return new Date(val.seconds * 1000).toISOString().split('T')[0];
  }
  if (val instanceof Date) return val.toISOString().split('T')[0];
  return String(val);
};

const sanitize = (d) => ({
  ...d,
  createdAt: toDateStr(d.createdAt),
  updatedAt: toDateStr(d.updatedAt),
});

export const placeOrder = async (orderData) => {
  const docRef = await addDoc(collection(db, COL), {
    ...orderData,
    status:    'Pending',
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
    timeline: [{
      status: 'Pending',
      note:   'Order placed successfully',
      time:   new Date().toISOString(),
    }],
  });
  return { id: docRef.id, ...orderData, status: 'Pending', createdAt: new Date().toISOString().split('T')[0] };
};

export const getOrdersByConsumer = async (consumerId) => {
  const snap = await getDocs(
    query(collection(db, COL),
      where('consumerId', '==', consumerId),
      orderBy('createdAt', 'desc')
    )
  );
  return snap.docs.map(d => sanitize({ id: d.id, ...d.data() }));
};

export const getOrdersByPharmacy = async (pharmacyId) => {
  const snap = await getDocs(
    query(collection(db, COL),
      where('pharmacyId', '==', pharmacyId),
      orderBy('createdAt', 'desc')
    )
  );
  return snap.docs.map(d => sanitize({ id: d.id, ...d.data() }));
};

export const getAllOrders = async () => {
  const snap = await getDocs(
    query(collection(db, COL), orderBy('createdAt', 'desc'))
  );
  return snap.docs.map(d => sanitize({ id: d.id, ...d.data() }));
};

export const updateOrderStatus = async (orderId, status, note = '') => {
  const timelineEntry = { status, note, time: new Date().toISOString() };
  await updateDoc(doc(db, COL, orderId), {
    status,
    updatedAt: serverTimestamp(),
    timeline:  arrayUnion(timelineEntry),
  });
};

export const getOrderById = async (id) => {
  const snap = await getDoc(doc(db, COL, id));
  return snap.exists() ? sanitize({ id: snap.id, ...snap.data() }) : null;
};
