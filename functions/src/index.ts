import { initializeApp } from 'firebase-admin/app';
import { getFirestore } from 'firebase-admin/firestore';

// Initialize Firebase Admin
initializeApp();
export const db = getFirestore();

// Configure Firestore settings
db.settings({
  ignoreUndefinedProperties: true
});

// Export all functions
export { receiveSensorData } from './receiveSensorData';
export { onSensorDataAdded } from './onSensorDataAdded';
export { verifyData } from './verifyData';
export { getAnalytics } from './getAnalytics';