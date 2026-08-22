import { initializeApp } from 'firebase/app';
import { getAuth }       from 'firebase/auth';
import { getFirestore }  from 'firebase/firestore';
import { getStorage }    from 'firebase/storage';

const firebaseConfig = {
  apiKey:            "AIzaSyCeSn4vIUp7FEfX2gVWJ6a3MgTEvUHhHyY",
  authDomain:        "smart-medicine-finder-6649a.firebaseapp.com",
  projectId:         "smart-medicine-finder-6649a",
  storageBucket:     "smart-medicine-finder-6649a.firebasestorage.app",
  messagingSenderId: "226935001597",
  appId:             "1:226935001597:web:e2f2abce9bd3a0274f0994",
};

const app = initializeApp(firebaseConfig);

export const auth    = getAuth(app);
export const db      = getFirestore(app);
export const storage = getStorage(app);
export default app;
