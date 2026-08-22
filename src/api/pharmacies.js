import {
  collection, doc, getDocs, getDoc, addDoc, updateDoc,
  deleteDoc, query, where, orderBy, serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase';

const COL     = 'pharmacies';
const REQ_COL = 'pharmacyRequests';

// Convert Firestore Timestamp → readable date string
const toDateStr = (val) => {
  if (!val) return '';
  if (typeof val === 'string') return val;
  if (val?.seconds !== undefined) return new Date(val.seconds * 1000).toISOString().split('T')[0];
  if (val instanceof Date) return val.toISOString().split('T')[0];
  return String(val);
};

const sanitizeReq = (d) => ({
  ...d,
  submittedAt: toDateStr(d.submittedAt),
  reviewedAt:  toDateStr(d.reviewedAt),
  createdAt:   toDateStr(d.createdAt),
  updatedAt:   toDateStr(d.updatedAt),
});

// ── Pharmacies ────────────────────────────────────────────────────────────────
export const getAllPharmacies = async () => {
  const snap = await getDocs(query(collection(db, COL), orderBy('name')));
  return snap.docs.map(d => sanitizeReq({ id: d.id, ...d.data() }));
};

export const getVerifiedPharmacies = async () => {
  const snap = await getDocs(
    query(collection(db, COL), where('verificationStatus', '==', 'Verified'))
  );
  return snap.docs.map(d => sanitizeReq({ id: d.id, ...d.data() }));
};

export const getPharmacyById = async (id) => {
  const snap = await getDoc(doc(db, COL, id));
  return snap.exists() ? sanitizeReq({ id: snap.id, ...snap.data() }) : null;
};

export const updatePharmacy = async (id, data) => {
  await updateDoc(doc(db, COL, id), { ...data, updatedAt: serverTimestamp() });
};

export const deletePharmacy = async (id) => {
  await deleteDoc(doc(db, COL, id));
};

// ── Pharmacy Registration Requests ────────────────────────────────────────────
export const submitPharmacyRequest = async (formData) => {
  const docRef = await addDoc(collection(db, REQ_COL), {
    uid:                formData.uid || null,   // Firebase Auth UID
    pharmacyName:       formData.pharmacyName,
    ownerName:          formData.ownerName,
    email:              formData.email,
    phone:              formData.phone,
    address:            formData.address,
    licenseNo:          formData.licenseNo,
    description:        formData.description || '',
    verificationStatus: 'Pending',
    reviewNote:         '',
    reviewedAt:         null,
    submittedAt:        serverTimestamp(),
  });
  return docRef.id;
};

export const getAllPharmacyRequests = async () => {
  const snap = await getDocs(
    query(collection(db, REQ_COL), orderBy('submittedAt', 'desc'))
  );
  return snap.docs.map(d => sanitizeReq({ id: d.id, ...d.data() }));
};

export const reviewPharmacyRequest = async (requestId, status, note = '') => {
  await updateDoc(doc(db, REQ_COL, requestId), {
    verificationStatus: status,
    reviewNote:         note,
    reviewedAt:         serverTimestamp(),
  });

  if (status === 'Verified') {
    const reqSnap = await getDoc(doc(db, REQ_COL, requestId));
    const req     = reqSnap.data();
    await addDoc(collection(db, COL), {
      name:               req.pharmacyName,
      ownerName:          req.ownerName,
      email:              req.email,
      phone:              req.phone,
      address:            req.address,
      licenseNo:          req.licenseNo,
      description:        req.description,
      verificationStatus: 'Verified',
      status:             'Open',
      hours:              '9:00 AM – 9:00 PM',
      rating:             0,
      reviews:            0,
      medicineCount:      0,
      deliveryCharge:     50,
      minOrder:           100,
      joinDate:           new Date().toISOString().split('T')[0],
      createdAt:          serverTimestamp(),
    });
  }
};
