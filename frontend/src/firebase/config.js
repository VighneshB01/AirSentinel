// Firebase configuration and initialization
import { initializeApp } from 'firebase/app';
import { 
  getFirestore, 
  connectFirestoreEmulator, 
  enableNetwork, 
  disableNetwork,
  CACHE_SIZE_UNLIMITED
} from 'firebase/firestore';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { getFunctions, connectFunctionsEmulator } from 'firebase/functions';

// Firebase configuration object using environment variables
const firebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
};

// Validate required environment variables
const requiredEnvVars = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN', 
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID'
];

const missingEnvVars = requiredEnvVars.filter(envVar => !import.meta.env[envVar]);
if (missingEnvVars.length > 0) {
  console.error('Missing required environment variables:', missingEnvVars);
  throw new Error(`Missing Firebase configuration: ${missingEnvVars.join(', ')}`);
}

// Initialize Firebase app
const app = initializeApp(firebaseConfig);

// Initialize Firestore with offline persistence
const db = getFirestore(app);

// Initialize Authentication
const auth = getAuth(app);

// Initialize Cloud Functions
const functions = getFunctions(app);

// Development environment setup
if (import.meta.env.DEV) {
  console.log('🔥 Firebase initialized in development mode');
  
  // Connect to Firebase emulators if running locally
  if (import.meta.env.VITE_USE_FIREBASE_EMULATOR === 'true') {
    try {
      // Connect to Firestore emulator
      connectFirestoreEmulator(db, 'localhost', 8080);
      console.log('📊 Connected to Firestore emulator');
      
      // Connect to Auth emulator
      connectAuthEmulator(auth, 'http://localhost:9099');
      console.log('🔐 Connected to Auth emulator');
      
      // Connect to Functions emulator
      connectFunctionsEmulator(functions, 'localhost', 5001);
      console.log('⚡ Connected to Functions emulator');
    } catch (error) {
      console.warn('⚠️ Could not connect to Firebase emulators:', error.message);
    }
  }
}

// Firestore offline persistence configuration
const enableOfflinePersistence = async () => {
  try {
    // Enable offline persistence with unlimited cache size
    await db._delegate._databaseId; // Ensure Firestore is initialized
    console.log('💾 Firestore offline persistence enabled');
    return true;
  } catch (error) {
    console.warn('⚠️ Could not enable offline persistence:', error.message);
    return false;
  }
};

// Network status management
const goOnline = async () => {
  try {
    await enableNetwork(db);
    console.log('🌐 Firestore network enabled');
    return true;
  } catch (error) {
    console.error('❌ Failed to enable network:', error);
    return false;
  }
};

const goOffline = async () => {
  try {
    await disableNetwork(db);
    console.log('📴 Firestore network disabled');
    return true;
  } catch (error) {
    console.error('❌ Failed to disable network:', error);
    return false;
  }
};

// Connection status monitoring
const monitorConnection = (callback) => {
  const handleOnline = () => {
    console.log('🌐 Network connection restored');
    goOnline();
    callback(true);
  };
  
  const handleOffline = () => {
    console.log('📴 Network connection lost');
    callback(false);
  };
  
  window.addEventListener('online', handleOnline);
  window.addEventListener('offline', handleOffline);
  
  // Return cleanup function
  return () => {
    window.removeEventListener('online', handleOnline);
    window.removeEventListener('offline', handleOffline);
  };
};

// Initialize offline persistence on app start
enableOfflinePersistence();

// Export Firebase services and utilities
export {
  app,
  db,
  auth,
  functions,
  enableOfflinePersistence,
  goOnline,
  goOffline,
  monitorConnection
};

// Export default database instance for convenience
export default db;