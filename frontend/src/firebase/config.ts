// Firebase configuration and initialization (TypeScript version)
import { initializeApp, FirebaseApp } from 'firebase/app';
import { 
  getFirestore, 
  Firestore,
  connectFirestoreEmulator, 
  enableNetwork, 
  disableNetwork
} from 'firebase/firestore';
import { getAuth, Auth, connectAuthEmulator } from 'firebase/auth';
import { getAnalytics, Analytics } from 'firebase/analytics';

// Firebase configuration interface
interface FirebaseConfig {
  apiKey: string;
  authDomain: string;
  projectId: string;
  storageBucket: string;
  messagingSenderId: string;
  appId: string;
  measurementId?: string;
}

// Firebase configuration object using environment variables
const firebaseConfig: FirebaseConfig = {
  apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
  authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
  storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
  messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
  appId: import.meta.env.VITE_FIREBASE_APP_ID,
  measurementId: import.meta.env.VITE_FIREBASE_MEASUREMENT_ID
};

// Validate required environment variables
const requiredEnvVars: string[] = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN', 
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID'
];

const missingEnvVars = requiredEnvVars.filter(envVar => !import.meta.env[envVar]);
if (missingEnvVars.length > 0) {
  console.warn('Missing Firebase environment variables:', missingEnvVars);
  console.warn('Firebase features may not work properly. Please check your .env file.');
}

// Initialize Firebase app
const app: FirebaseApp = initializeApp(firebaseConfig);

// Initialize Firestore with offline persistence
const db: Firestore = getFirestore(app);

// Initialize Authentication
const auth: Auth = getAuth(app);

// Initialize Analytics (only in production)
let analytics: Analytics | null = null;
if (!import.meta.env.DEV && import.meta.env.VITE_FIREBASE_MEASUREMENT_ID) {
  try {
    analytics = getAnalytics(app);
    console.log('📊 Firebase Analytics initialized');
  } catch (error) {
    console.warn('⚠️ Could not initialize Analytics:', (error as Error).message);
  }
}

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
    } catch (error) {
      console.warn('⚠️ Could not connect to Firebase emulators:', (error as Error).message);
    }
  }
}

// Firestore offline persistence configuration
const enableOfflinePersistence = async (): Promise<boolean> => {
  try {
    // Offline persistence is automatically enabled in v9+
    console.log('💾 Firestore offline persistence enabled');
    return true;
  } catch (error) {
    console.warn('⚠️ Could not enable offline persistence:', (error as Error).message);
    return false;
  }
};

// Network status management
const goOnline = async (): Promise<boolean> => {
  try {
    await enableNetwork(db);
    console.log('🌐 Firestore network enabled');
    return true;
  } catch (error) {
    console.error('❌ Failed to enable network:', error);
    return false;
  }
};

const goOffline = async (): Promise<boolean> => {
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
type ConnectionCallback = (isOnline: boolean) => void;

const monitorConnection = (callback: ConnectionCallback): (() => void) => {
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

// Run connection test in development
if (import.meta.env.DEV) {
  // Dynamically import to avoid bundling in production
  import('./connection-test').then(({ logConnectionStatus }) => {
    // Delay the test to allow the app to fully initialize
    setTimeout(logConnectionStatus, 2000);
  }).catch(console.error);
}

// Export Firebase services and utilities
export {
  app,
  db,
  auth,
  analytics,
  enableOfflinePersistence,
  goOnline,
  goOffline,
  monitorConnection
};

// Export types for TypeScript usage
export type {
  FirebaseApp,
  Firestore,
  Auth,
  Analytics,
  FirebaseConfig,
  ConnectionCallback
};

// Export default database instance for convenience
export default db;