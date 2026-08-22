import { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  onAuthStateChanged,
  updateProfile as fbUpdateProfile,
} from 'firebase/auth';
import { auth } from '../firebase';
import { createUserProfile, getUserProfile, updateUserProfile } from '../api/users';

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);

  // Fetch and set the full user profile from Firestore
  const refreshUser = useCallback(async (firebaseUser) => {
    if (!firebaseUser) { setUser(null); return; }
    try {
      const profile = await getUserProfile(firebaseUser.uid);
      setUser(profile
        ? { uid: firebaseUser.uid, ...profile }
        : {
            uid:    firebaseUser.uid,
            email:  firebaseUser.email,
            name:   firebaseUser.displayName || firebaseUser.email,
            role:   'Consumer',
            status: 'Active',
          }
      );
    } catch {
      setUser(null);
    }
  }, []);

  // Listen to Firebase Auth state changes
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (firebaseUser) => {
      await refreshUser(firebaseUser);
      setLoading(false);
    });
    return unsub;
  }, [refreshUser]);

  // ── Consumer Register ──────────────────────────────────────────────────────
  const register = async ({ name, email, phone, password }) => {
    try {
      const cred = await createUserWithEmailAndPassword(auth, email, password);
      await fbUpdateProfile(cred.user, { displayName: name });
      const profile = {
        name,
        email,
        phone:      phone || '',
        role:       'Consumer',
        status:     'Active',
        joinDate:   new Date().toISOString().split('T')[0],
        pharmacyId: null,
      };
      await createUserProfile(cred.user.uid, profile);
      return { success: true };
    } catch (err) {
      return { success: false, error: friendlyError(err.code) };
    }
  };

  // ── Login ──────────────────────────────────────────────────────────────────
  const login = async (email, password) => {
    try {
      const cred    = await signInWithEmailAndPassword(auth, email, password);
      const profile = await getUserProfile(cred.user.uid);
      const role    = profile?.role || 'Consumer';
      // Check if account is active
      if (profile?.status === 'Pending') {
        await signOut(auth);
        return { success: false, error: 'Your pharmacy application is still under review. Please wait for admin approval.' };
      }
      if (profile?.status === 'Inactive') {
        await signOut(auth);
        return { success: false, error: 'Your account has been deactivated. Contact support.' };
      }
      return { success: true, role };
    } catch (err) {
      return { success: false, error: friendlyError(err.code) };
    }
  };

  // ── Logout ─────────────────────────────────────────────────────────────────
  const logout = async () => {
    await signOut(auth);
  };

  // ── Update Profile ─────────────────────────────────────────────────────────
  const updateProfile = async (data) => {
    if (!user?.uid) return;
    await updateUserProfile(user.uid, data);
    if (data.name) await fbUpdateProfile(auth.currentUser, { displayName: data.name });
    setUser(prev => ({ ...prev, ...data }));
  };

  // ── Refresh profile from Firestore (call after role change) ────────────────
  const reloadUser = async () => {
    if (auth.currentUser) await refreshUser(auth.currentUser);
  };

  const isAdmin    = user?.role === 'Admin';
  const isPharmacy = user?.role === 'Pharmacy';
  const isConsumer = user?.role === 'Consumer';

  return (
    <AuthContext.Provider value={{
      user, loading,
      login, logout, register,
      updateProfile, reloadUser,
      isAdmin, isPharmacy, isConsumer,
    }}>
      {!loading && children}
    </AuthContext.Provider>
  );
};

const friendlyError = (code) => {
  const map = {
    'auth/email-already-in-use':   'An account with this email already exists.',
    'auth/invalid-email':          'Invalid email address.',
    'auth/weak-password':          'Password must be at least 6 characters.',
    'auth/user-not-found':         'No account found with this email.',
    'auth/wrong-password':         'Incorrect password.',
    'auth/invalid-credential':     'Incorrect email or password.',
    'auth/too-many-requests':      'Too many attempts. Please try again later.',
    'auth/network-request-failed': 'Network error. Check your connection.',
  };
  return map[code] || 'Something went wrong. Please try again.';
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be inside AuthProvider');
  return ctx;
};
