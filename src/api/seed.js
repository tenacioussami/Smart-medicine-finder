/**
 * FIRESTORE SEED SCRIPT
 * Run once to populate your Firestore database with initial data.
 * Import and call seedDatabase() from any admin page or browser console.
 *
 * Usage: In AdminDashboard, add a "Seed DB" button that calls seedDatabase()
 * or call it directly from browser console after signing in as admin.
 */
import {
  collection, doc, setDoc, getDocs, writeBatch, serverTimestamp,
} from 'firebase/firestore';
import { db } from '../firebase';
import { medicines }  from '../data/medicines';
import { pharmacies } from '../data/pharmacies';
import { categories } from '../data/medicines';

export const seedDatabase = async (onProgress = () => {}) => {
  const batch = writeBatch(db);

  // ── Check if already seeded ───────────────────────────────────────────────
  const existing = await getDocs(collection(db, 'medicines'));
  if (!existing.empty) {
    return { success: false, message: 'Database already has data — skipping seed.' };
  }

  onProgress('Seeding medicines…');

  // ── Medicines ─────────────────────────────────────────────────────────────
  for (const m of medicines) {
    const ref = doc(collection(db, 'medicines'));
    batch.set(ref, {
      name:         m.name,
      genericName:  m.genericName,
      brandName:    m.brandName || '',
      category:     m.category,
      type:         m.type,
      manufacturer: m.manufacturer,
      strength:     m.strength,
      packSize:     m.packSize,
      expiryDate:   m.expiryDate || '',
      imageUrl:     null,
      uses:         m.uses,
      dosage:       m.dosage,
      sideEffects:  m.sideEffects,
      precautions:  m.precautions,
      genericInfo:  m.genericInfo,
      tags:         m.tags,
      featured:     m.featured || false,
      listings:     m.listings || [],
      createdAt:    serverTimestamp(),
      updatedAt:    serverTimestamp(),
    });
  }

  onProgress('Seeding pharmacies…');

  // ── Pharmacies ────────────────────────────────────────────────────────────
  for (const p of pharmacies) {
    const ref = doc(collection(db, 'pharmacies'));
    batch.set(ref, {
      name:               p.name,
      ownerName:          p.ownerName,
      email:              p.email,
      phone:              p.phone,
      address:            p.address,
      licenseNo:          p.licenseNo,
      description:        p.description || '',
      verificationStatus: p.verificationStatus,
      status:             p.status,
      hours:              p.hours,
      lat:                p.lat,
      lng:                p.lng,
      medicineCount:      p.medicineCount,
      rating:             p.rating,
      reviews:            p.reviews,
      deliveryCharge:     p.deliveryCharge,
      minOrder:           p.minOrder,
      joinDate:           p.joinDate,
      createdAt:          serverTimestamp(),
    });
  }

  onProgress('Seeding categories…');

  // ── Categories ────────────────────────────────────────────────────────────
  for (const name of categories) {
    const ref = doc(collection(db, 'categories'));
    batch.set(ref, { name, createdAt: serverTimestamp() });
  }

  await batch.commit();
  onProgress('Done!');
  return { success: true, message: 'Database seeded successfully!' };
};
