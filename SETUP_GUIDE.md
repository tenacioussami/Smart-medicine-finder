# Smart Medicine Finder — Firebase Setup & Deployment Guide

## Step 1: Create Firebase Project (5 minutes)

1. Go to **https://console.firebase.google.com**
2. Click **"Add project"**
3. Enter project name: `smart-medicine-finder` (or anything you like)
4. Disable Google Analytics (not needed) → **Create project**

---

## Step 2: Enable Firebase Services

### A. Enable Authentication
1. In Firebase Console → **Authentication** → **Get started**
2. Click **Email/Password** → Enable → **Save**

### B. Enable Firestore Database
1. **Firestore Database** → **Create database**
2. Select **"Start in production mode"** → **Next**
3. Choose your region (e.g., `asia-south1` for Bangladesh) → **Enable**

### C. Enable Firebase Storage (for medicine images)
1. **Storage** → **Get started**
2. Accept defaults → **Done**

---

## Step 3: Get Your Config Keys

1. **Project Settings** (gear icon ⚙️ top left) → **General** tab
2. Scroll down to **"Your apps"** → Click **Web** icon (`</>`)
3. Register app name: `smart-medicine-finder` → **Register app**
4. Copy the `firebaseConfig` object — you'll see something like:

```js
const firebaseConfig = {
  apiKey: "AIzaSy...",
  authDomain: "your-project.firebaseapp.com",
  projectId: "your-project-id",
  storageBucket: "your-project.appspot.com",
  messagingSenderId: "123456789",
  appId: "1:123...:web:abc..."
};
```

---

## Step 4: Configure Your App

1. Copy `.env.example` to `.env`:
   ```bash
   cp .env.example .env
   ```

2. Open `.env` and paste your values:
   ```env
   VITE_FIREBASE_API_KEY=AIzaSy...
   VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
   VITE_FIREBASE_PROJECT_ID=your-project-id
   VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
   VITE_FIREBASE_MESSAGING_SENDER_ID=123456789
   VITE_FIREBASE_APP_ID=1:123...:web:abc...
   ```

3. Update `.firebaserc` — replace `YOUR_FIREBASE_PROJECT_ID` with your actual project ID.

---

## Step 5: Deploy Firestore Security Rules

```bash
# Install Firebase CLI (if not already installed)
npm install -g firebase-tools

# Login to Firebase
firebase login

# Deploy rules and indexes
firebase deploy --only firestore
```

---

## Step 6: Create Your Admin Account

1. Start the app locally:
   ```bash
   npm install
   npm run dev
   ```

2. Go to **http://localhost:5173/register**
3. Register with your details
4. Then manually set your role to `Admin` in Firestore:
   - Firebase Console → **Firestore** → **users** collection
   - Find your user document → Edit → change `role` from `"Consumer"` to `"Admin"`

> ⚡ Tip: You only do this ONCE for the first admin. After that, the admin can manage roles from the admin panel.

---

## Step 7: Seed Sample Data

1. Log in as Admin → Go to **Admin Dashboard**
2. Click the **"Seed Sample Data"** button
3. This populates Firestore with 12 medicines, 6 pharmacies, and 8 categories

---

## Step 8: Deploy to Firebase Hosting (Free!)

```bash
# Build the app
npm run build

# Deploy to Firebase Hosting
firebase deploy --only hosting
```

Your app will be live at:
**https://your-project-id.web.app** 🎉

---

## Step 9: Deploy Everything at Once

```bash
npm run build && firebase deploy
```

---

## Useful Commands

| Command | What it does |
|---------|-------------|
| `npm run dev` | Start local dev server |
| `npm run build` | Build for production |
| `firebase deploy` | Deploy hosting + rules |
| `firebase deploy --only hosting` | Deploy only the frontend |
| `firebase deploy --only firestore` | Deploy only DB rules |
| `firebase serve` | Preview build locally |

---

## Free Tier Limits (Firebase Spark Plan)

| Service | Free Limit |
|---------|-----------|
| Firestore reads | 50,000 / day |
| Firestore writes | 20,000 / day |
| Firestore storage | 1 GB |
| Firebase Storage | 5 GB |
| Hosting | 10 GB / month |
| Auth users | Unlimited |

More than enough for a live pharmacy platform! ✅

---

## Troubleshooting

**"Permission denied" errors** → Check Firestore rules are deployed (`firebase deploy --only firestore`)

**App shows blank page after deploy** → Make sure `firebase.json` has the `rewrites` rule pointing to `/index.html`

**"Firebase not configured"** → Double-check your `.env` file values and restart the dev server

**Orders not loading** → Firestore indexes may need a minute to build after first deploy
