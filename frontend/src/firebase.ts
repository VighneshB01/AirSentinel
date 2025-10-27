import { initializeApp } from 'firebase/app';
import { getFirestore } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { getAnalytics } from 'firebase/analytics';

const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
};

// Initialize Firebase
const app = initializeApp(firebaseConfig);

// Initialize Firebase services
export const db = getFirestore(app);
export const auth = getAuth(app);
export const analytics = typeof window !== 'undefined' ? getAnalytics(app) : null;

// Collection names
export const COLLECTIONS = {
  SENSOR_DATA: 'sensor_data',
  ALERTS: 'alerts',
  GEOFENCES: 'geofences'
};

// Error handling utility
export const handleFirestoreError = (error: any) => {
  console.error('Firestore error:', error);
  return {
    success: false,
    error: error.message || 'An unknown error occurred'
  };
};

// Document operations
export const createDocument = async (collection: string, data: any) => {
  try {
    // Implementation would go here
    return { success: true, id: 'mock-id' };
  } catch (error) {
    return handleFirestoreError(error);
  }
};

export const updateDocument = async (collection: string, id: string, data: any) => {
  try {
    // Implementation would go here
    return { success: true };
  } catch (error) {
    return handleFirestoreError(error);
  }
};

export const deleteDocument = async (collection: string, id: string) => {
  try {
    // Implementation would go here
    return { success: true };
  } catch (error) {
    return handleFirestoreError(error);
  }
};

export default app;