import {
  collection, doc, getDocs, getDoc, setDoc, updateDoc,
  deleteDoc, query, orderBy, serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase';

const COL = 'users';

const toDateStr = (val) => {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (val?.seconds !== undefined) return new Date(val.seconds * 1000).toISOString().split('T')[0];
  if (val instanceof Date) return val.toISOString().split('T')[0];
  return String(val);
};

const sanitize = (d) => ({
  ...d,
  createdAt: toDateStr(d.createdAt),
  updatedAt: toDateStr(d.updatedAt),
  joinDate:  d.joinDate || toDateStr(d.createdAt),
});

export const createUserProfile = async (uid, data) => {
  await setDoc(doc(db, COL, uid), {
    ...data,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
};

export const getUserProfile = async (uid) => {
  const snap = await getDoc(doc(db, COL, uid));
  return snap.exists() ? sanitize({ id: snap.id, ...snap.data() }) : null;
};

export const updateUserProfile = async (uid, data) => {
  await updateDoc(doc(db, COL, uid), {
    ...data,
    updatedAt: serverTimestamp(),
  });
};

export const getAllUsers = async () => {
  const snap = await getDocs(query(collection(db, COL), orderBy('createdAt', 'desc')));
  return snap.docs.map(d => sanitize({ id: d.id, ...d.data() }));
};

export const toggleUserStatus = async (uid, currentStatus) => {
  await updateDoc(doc(db, COL, uid), {
    status:    currentStatus === 'Active' ? 'Inactive' : 'Active',
    updatedAt: serverTimestamp(),
  });
};

export const deleteUser = async (uid) => {
  await deleteDoc(doc(db, COL, uid));
};
