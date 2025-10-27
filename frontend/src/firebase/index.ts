// Firebase module exports
export { 
  app, 
  db, 
  auth, 
  analytics,
  enableOfflinePersistence,
  goOnline,
  goOffline,
  monitorConnection
} from './config';

export {
  COLLECTIONS,
  handleFirestoreError,
  createDocument,
  updateDocument,
  deleteDocument,
  getDocument,
  getDocuments,
  createTimestamp,
  timestampToDate,
  timestampToString,
  batchOperation,
  checkConnection,
  validateCoordinates,
  validateCO2Level,
  validateBatteryLevel,
  validateDeviceId,
  where,
  orderBy,
  limit,
  startAfter,
  Timestamp
} from './utils';

export {
  processSensorData,
  getAnalyticsData,
  acknowledgeAlert,
  batchProcessSensorData,
  THRESHOLDS
} from './client-api';

export type {
  FirebaseApp,
  Firestore,
  Auth,
  Analytics,
  FirebaseConfig,
  ConnectionCallback
} from './config';