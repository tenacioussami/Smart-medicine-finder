import {
  collection, doc, getDocs, getDoc, addDoc, updateDoc,
  deleteDoc, query, where, orderBy, serverTimestamp,
} from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../firebase';

const COL = 'medicines';

// ── Read ──────────────────────────────────────────────────────────────────────
export const getAllMedicines = async () => {
  const snap = await getDocs(query(collection(db, COL), orderBy('name')));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const getMedicineById = async (id) => {
  const snap = await getDoc(doc(db, COL, id));
  return snap.exists() ? { id: snap.id, ...snap.data() } : null;
};

export const searchMedicines = async (queryText) => {
  // Firestore doesn't support full-text search natively.
  // We fetch all and filter client-side (fine for hundreds of medicines).
  // For large scale, use Algolia or Typesense.
  const all = await getAllMedicines();
  if (!queryText?.trim()) return all;
  const q = queryText.toLowerCase();
  return all.filter(m =>
    m.name?.toLowerCase().includes(q) ||
    m.genericName?.toLowerCase().includes(q) ||
    m.brandName?.toLowerCase().includes(q) ||
    m.category?.toLowerCase().includes(q) ||
    m.tags?.some(t => t.toLowerCase().includes(q)) ||
    m.uses?.toLowerCase().includes(q)
  );
};

export const getMedicinesByCategory = async (category) => {
  const snap = await getDocs(
    query(collection(db, COL), where('category', '==', category))
  );
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

// ── Write ─────────────────────────────────────────────────────────────────────
export const addMedicine = async (data, imageFile = null) => {
  let imageUrl = null;
  if (imageFile) {
    const imgRef = ref(storage, `medicines/${Date.now()}_${imageFile.name}`);
    await uploadBytes(imgRef, imageFile);
    imageUrl = await getDownloadURL(imgRef);
  }
  const docRef = await addDoc(collection(db, COL), {
    ...data,
    imageUrl,
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  });
  return docRef.id;
};

export const updateMedicine = async (id, data) => {
  await updateDoc(doc(db, COL, id), { ...data, updatedAt: serverTimestamp() });
};

export const deleteMedicine = async (id) => {
  await deleteDoc(doc(db, COL, id));
};

// ── Categories ────────────────────────────────────────────────────────────────
export const getCategories = async () => {
  const snap = await getDocs(query(collection(db, 'categories'), orderBy('name')));
  return snap.docs.map(d => ({ id: d.id, ...d.data() }));
};

export const addCategory = async (name) => {
  const docRef = await addDoc(collection(db, 'categories'), {
    name,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
};

export const deleteCategory = async (id) => {
  await deleteDoc(doc(db, 'categories', id));
};
