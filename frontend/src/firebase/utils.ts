// Firebase utility functions for common operations
import { 
  collection, 
  doc, 
  addDoc, 
  updateDoc, 
  deleteDoc, 
  getDoc, 
  getDocs, 
  query, 
  where, 
  orderBy, 
  limit, 
  startAfter, 
  Timestamp,
  DocumentReference,
  QuerySnapshot,
  DocumentSnapshot,
  FirestoreError
} from 'firebase/firestore';
import { db } from './config';

// Collection names constants
export const COLLECTIONS = {
  SENSOR_DATA: 'sensor_data',
  GEOFENCES: 'geofences',
  ALERTS: 'alerts',
  BLOCKCHAIN_TRANSACTIONS: 'blockchain_transactions',
  ROUTES: 'routes'
} as const;

// Error handling utility
export const handleFirestoreError = (error: FirestoreError): string => {
  console.error('Firestore Error:', error);
  
  switch (error.code) {
    case 'permission-denied':
      return 'Access denied. Please check your permissions.';
    case 'unavailable':
      return 'Service temporarily unavailable. Please try again.';
    case 'failed-precondition':
      return 'Operation failed. Please check your connection.';
    case 'not-found':
      return 'Requested data not found.';
    case 'already-exists':
      return 'Data already exists.';
    case 'resource-exhausted':
      return 'Too many requests. Please try again later.';
    case 'cancelled':
      return 'Operation was cancelled.';
    case 'data-loss':
      return 'Data loss detected. Please contact support.';
    case 'unauthenticated':
      return 'Authentication required.';
    case 'deadline-exceeded':
      return 'Request timeout. Please try again.';
    default:
      return 'An unexpected error occurred. Please try again.';
  }
};

// Generic document operations
export const createDocument = async <T extends Record<string, any>>(
  collectionName: string, 
  data: T
): Promise<DocumentReference | null> => {
  try {
    const docRef = await addDoc(collection(db, collectionName), {
      ...data,
      created_at: Timestamp.now()
    });
    console.log(`✅ Document created in ${collectionName}:`, docRef.id);
    return docRef;
  } catch (error) {
    console.error(`❌ Error creating document in ${collectionName}:`, error);
    throw new Error(handleFirestoreError(error as FirestoreError));
  }
};

export const updateDocument = async <T extends Record<string, any>>(
  collectionName: string, 
  docId: string, 
  data: Partial<T>
): Promise<void> => {
  try {
    const docRef = doc(db, collectionName, docId);
    await updateDoc(docRef, {
      ...data,
      updated_at: Timestamp.now()
    });
    console.log(`✅ Document updated in ${collectionName}:`, docId);
  } catch (error) {
    console.error(`❌ Error updating document in ${collectionName}:`, error);
    throw new Error(handleFirestoreError(error as FirestoreError));
  }
};

export const deleteDocument = async (
  collectionName: string, 
  docId: string
): Promise<void> => {
  try {
    const docRef = doc(db, collectionName, docId);
    await deleteDoc(docRef);
    console.log(`✅ Document deleted from ${collectionName}:`, docId);
  } catch (error) {
    console.error(`❌ Error deleting document from ${collectionName}:`, error);
    throw new Error(handleFirestoreError(error as FirestoreError));
  }
};

export const getDocument = async <T = any>(
  collectionName: string, 
  docId: string
): Promise<T | null> => {
  try {
    const docRef = doc(db, collectionName, docId);
    const docSnap = await getDoc(docRef);
    
    if (docSnap.exists()) {
      return { id: docSnap.id, ...docSnap.data() } as T;
    } else {
      console.warn(`📄 Document not found in ${collectionName}:`, docId);
      return null;
    }
  } catch (error) {
    console.error(`❌ Error getting document from ${collectionName}:`, error);
    throw new Error(handleFirestoreError(error as FirestoreError));
  }
};

// Query utilities
export const getDocuments = async <T = any>(
  collectionName: string,
  constraints: any[] = []
): Promise<T[]> => {
  try {
    const q = query(collection(db, collectionName), ...constraints);
    const querySnapshot = await getDocs(q);
    
    const documents = querySnapshot.docs.map(doc => ({
      id: doc.id,
      ...doc.data()
    })) as T[];
    
    console.log(`📚 Retrieved ${documents.length} documents from ${collectionName}`);
    return documents;
  } catch (error) {
    console.error(`❌ Error getting documents from ${collectionName}:`, error);
    throw new Error(handleFirestoreError(error as FirestoreError));
  }
};

// Timestamp utilities
export const createTimestamp = (date?: Date): Timestamp => {
  return date ? Timestamp.fromDate(date) : Timestamp.now();
};

export const timestampToDate = (timestamp: Timestamp): Date => {
  return timestamp.toDate();
};

export const timestampToString = (timestamp: Timestamp, locale = 'en-US'): string => {
  return timestamp.toDate().toLocaleString(locale);
};

// Batch operations utility
export const batchOperation = async (operations: (() => Promise<any>)[]): Promise<any[]> => {
  try {
    const results = await Promise.allSettled(operations.map(op => op()));
    
    const successful = results.filter(result => result.status === 'fulfilled');
    const failed = results.filter(result => result.status === 'rejected');
    
    if (failed.length > 0) {
      console.warn(`⚠️ ${failed.length} operations failed out of ${operations.length}`);
      failed.forEach((failure, index) => {
        console.error(`Operation ${index} failed:`, failure.reason);
      });
    }
    
    console.log(`✅ ${successful.length} operations completed successfully`);
    return successful.map(result => (result as PromiseFulfilledResult<any>).value);
  } catch (error) {
    console.error('❌ Batch operation failed:', error);
    throw error;
  }
};

// Connection status utility
export const checkConnection = (): boolean => {
  return navigator.onLine;
};

// Data validation utilities
export const validateCoordinates = (lat: number, lng: number): boolean => {
  return lat >= -90 && lat <= 90 && lng >= -180 && lng <= 180;
};

export const validateCO2Level = (level: number): boolean => {
  return level >= 0 && level <= 10000; // Reasonable CO2 range in PPM
};

export const validateBatteryLevel = (level: number): boolean => {
  return level >= 0 && level <= 100;
};

export const validateDeviceId = (deviceId: string): boolean => {
  return /^[a-zA-Z0-9_-]+$/.test(deviceId) && deviceId.length > 0 && deviceId.length <= 50;
};

// Export commonly used query constraints
export { 
  where, 
  orderBy, 
  limit, 
  startAfter, 
  Timestamp 
} from 'firebase/firestore';