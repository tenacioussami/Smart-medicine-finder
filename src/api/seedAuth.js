/**
 * AUTO SETUP — Demo Accounts
 * Uses a secondary Firebase app instance so creating accounts
 * never disturbs the currently logged-in user's session.
 */
import { initializeApp, getApps } from 'firebase/app';
import {
  getAuth,
  createUserWithEmailAndPassword,
  updateProfile,
  signOut,
} from 'firebase/auth';
import { doc, setDoc, getDoc, serverTimestamp } from 'firebase/firestore';
import { db } from '../firebase';

const DEMO_ACCOUNTS = [
  { email: 'admin@medicinefinder.com',    password: 'admin123', name: 'Admin User',     role: 'Admin',    phone: '01700000001' },
  { email: 'pharmacy@medicinefinder.com', password: 'pharm123', name: 'Pharmacy Owner', role: 'Pharmacy', phone: '01700000002' },
  { email: 'consumer@example.com',        password: 'pass123',  name: 'Demo Consumer',  role: 'Consumer', phone: '01700000003' },
];

// ── Secondary app — isolated from the main auth session ───────────────────────
const getSecondaryAuth = () => {
  const secondaryAppName = 'seed-helper';
  const existing = getApps().find(a => a.name === secondaryAppName);
  if (existing) return getAuth(existing);

  // Re-use the same firebase config from the primary app
  const primaryApp = getApps().find(a => a.name === '[DEFAULT]');
  const config = primaryApp.options;
  const secondary = initializeApp(config, secondaryAppName);
  return getAuth(secondary);
};

// ── Check if first-time setup is done ─────────────────────────────────────────
export const isSetupDone = async () => {
  try {
    const snap = await getDoc(doc(db, '_config', 'setup'));
    return snap.exists() && snap.data().done === true;
  } catch {
    return false;
  }
};

// ── Create all demo accounts without touching main session ────────────────────
export const seedDemoAccounts = async (onProgress = () => {}) => {
  const secondaryAuth = getSecondaryAuth();
  const results = [];

  for (const account of DEMO_ACCOUNTS) {
    onProgress(`Setting up ${account.role} account…`);
    try {
      let uid;

      try {
        // Create in secondary auth — main session untouched
        const cred = await createUserWithEmailAndPassword(secondaryAuth, account.email, account.password);
        uid = cred.user.uid;
        await updateProfile(cred.user, { displayName: account.name });
        // Sign out of secondary app only
        await signOut(secondaryAuth);
        results.push({ email: account.email, status: 'created' });
      } catch (err) {
        if (err.code === 'auth/email-already-in-use') {
          // Account exists — get UID from Firestore by email
          results.push({ email: account.email, status: 'already exists' });
          // Still ensure Firestore profile has the correct role
          // We'll handle this below via a query-free approach using a known path
          // Since we can't get UID without signing in, skip Firestore update if already exists
          continue;
        } else {
          throw err;
        }
      }

      // Write Firestore profile using the UID from secondary auth
      if (uid) {
        await setDoc(doc(db, 'users', uid), {
          name:       account.name,
          email:      account.email,
          phone:      account.phone,
          role:       account.role,
          status:     'Active',
          joinDate:   new Date().toISOString().split('T')[0],
          pharmacyId: null,
          createdAt:  serverTimestamp(),
          updatedAt:  serverTimestamp(),
        }, { merge: true });
      }

    } catch (err) {
      results.push({ email: account.email, status: 'error', error: err.message });
    }
  }

  // Mark setup done in Firestore
  await setDoc(doc(db, '_config', 'setup'), {
    done:   true,
    doneAt: serverTimestamp(),
  });

  onProgress('Done!');
  return { success: true, results };
};
