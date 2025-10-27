// Custom React hooks for Firebase integration
// Centralized exports for all AirSentinel hooks

export { useSensorData } from './useSensorData';
export { useAddSensorData } from './useAddSensorData';
export { useSensorDataRange } from './useSensorDataRange';
export { useGeofences } from './useGeofences';
export { useAlerts } from './useAlerts';
export { useDataSimulator } from './useDataSimulator';
export { useAddGeofence } from './useAddGeofence';
export { useBreachDetection } from './useBreachDetection';
export { useLocationService } from './useLocationService';

// Re-export types for convenience
export type {
  SensorReading,
  SensorDataInput,
  Geofence,
  GeofenceInput,
  Alert,
  VerificationResult,
  AnalyticsData
} from '../types';