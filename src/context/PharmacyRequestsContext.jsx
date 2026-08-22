import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  createUserWithEmailAndPassword,
  updateProfile as fbUpdateProfile,
  signOut,
} from 'firebase/auth';
import { doc, setDoc, serverTimestamp } from 'firebase/firestore';
import {
  getAllPharmacyRequests,
  submitPharmacyRequest as apiSubmit,
  reviewPharmacyRequest as apiReview,
} from '../api/pharmacies';
import { db } from '../firebase';

const PharmacyRequestsContext = createContext(null);

// Secondary Firebase app — won't disturb the main logged-in session
const getSecondaryAuth = () => {
  const name = 'pharmacy-reg-helper';
  const existing = getApps().find(a => a.name === name);
  if (existing) return getAuth(existing);
  const primary = getApps().find(a => a.name === '[DEFAULT]');
  const secondary = initializeApp(primary.options, name);
  return getAuth(secondary);
};

export const PharmacyRequestsProvider = ({ children }) => {
  const [requests, setRequests] = useState([]);
  const [loading, setLoading]   = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getAllPharmacyRequests();
      setRequests(data);
    } catch (e) {
      console.error('Failed to load pharmacy requests:', e);
    }
    setLoading(false);
  }, []);

  useEffect(() => { load(); }, [load]);

  // ── Submit pharmacy registration ───────────────────────────────────────────
  // 1. Create Firebase Auth account (via secondary app so admin stays logged in)
  // 2. Save Firestore profile with role 'Pharmacy' + status 'Pending'
  // 3. Save pharmacyRequests doc for admin review
  const submitRequest = async (formData) => {
    try {
      const secondaryAuth = getSecondaryAuth();

      // Step 1: Create Auth account
      let uid;
      try {
        const cred = await createUserWithEmailAndPassword(
          secondaryAuth, formData.email, formData.password
        );
        uid = cred.user.uid;
        await fbUpdateProfile(cred.user, { displayName: formData.ownerName });
        await signOut(secondaryAuth); // sign out of secondary only
      } catch (err) {
        if (err.code === 'auth/email-already-in-use') {
          return { success: false, error: 'An account with this email already exists.' };
        }
        throw err;
      }

      // Step 2: Create Firestore user profile (role: Pharmacy, status: Pending)
      await setDoc(doc(db, 'users', uid), {
        name:       formData.ownerName,
        email:      formData.email,
        phone:      formData.phone || '',
        role:       'Pharmacy',
        status:     'Pending',          // can't login until admin approves
        joinDate:   new Date().toISOString().split('T')[0],
        pharmacyId: null,
        createdAt:  serverTimestamp(),
        updatedAt:  serverTimestamp(),
      });

      // Step 3: Save pharmacy request for admin review
      const id = await apiSubmit({ ...formData, uid });

      const newReq = {
        id,
        uid,
        ...formData,
        verificationStatus: 'Pending',
        reviewNote:  '',
        reviewedAt:  null,
        submittedAt: new Date().toISOString().split('T')[0],
      };
      setRequests(prev => [newReq, ...prev]);
      return { success: true, request: newReq };

    } catch (e) {
      console.error('submitRequest error:', e);
      return { success: false, error: e.message || 'Something went wrong.' };
    }
  };

  // ── Admin reviews (approve/reject) a request ───────────────────────────────
  // When approved → set user status to 'Active' so they can login
  const reviewRequest = async (requestId, status, note = '') => {
    try {
      await apiReview(requestId, status, note);

      // Find the request to get the uid
      const req = requests.find(r => r.id === requestId);

      // Update Firestore user status based on admin decision
      if (req?.uid) {
        if (status === 'Verified') {
          // Approved → activate account so pharmacy can login
          await setDoc(doc(db, 'users', req.uid), {
            status:    'Active',
            updatedAt: serverTimestamp(),
          }, { merge: true });
        } else if (status === 'Rejected' || status === 'Suspended') {
          // Rejected/Suspended → deactivate account
          await setDoc(doc(db, 'users', req.uid), {
            status:    'Inactive',
            updatedAt: serverTimestamp(),
          }, { merge: true });
        }
      }

      setRequests(prev => prev.map(r =>
        r.id === requestId
          ? { ...r, verificationStatus: status, reviewNote: note, reviewedAt: new Date().toISOString().split('T')[0] }
          : r
      ));
    } catch (e) {
      console.error('Failed to review request:', e);
    }
  };

  const pendingCount = requests.filter(r => r.verificationStatus === 'Pending').length;

  return (
    <PharmacyRequestsContext.Provider value={{
      requests, loading,
      submitRequest, reviewRequest,
      pendingCount, reload: load,
    }}>
      {children}
    </PharmacyRequestsContext.Provider>
  );
};

export const usePharmacyRequests = () => {
  const ctx = useContext(PharmacyRequestsContext);
  if (!ctx) throw new Error('usePharmacyRequests must be inside PharmacyRequestsProvider');
  return ctx;
};
