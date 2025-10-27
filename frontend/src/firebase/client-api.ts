// Client-side API functions to replace Firebase Functions
// These functions handle business logic that would typically be in cloud functions
import { 
  db, 
  COLLECTIONS, 
  createDocument, 
  updateDocument, 
  getDocuments, 
  where, 
  orderBy, 
  limit, 
  Timestamp 
} from './index';

// Types for our data structures
interface SensorReading {
  device_id: string;
  co2_level: number;
  battery_level: number;
  location: {
    latitude: number;
    longitude: number;
  };
  timestamp: any;
  status: string;
}

interface Alert {
  device_id: string;
  type: string;
  severity: 'low' | 'medium' | 'high';
  message: string;
  timestamp: any;
  acknowledged: boolean;
  location?: {
    latitude: number;
    longitude: number;
  };
}

interface Geofence {
  name: string;
  center: {
    latitude: number;
    longitude: number;
  };
  radius: number;
  active: boolean;
  alert_threshold: number;
}

// Configuration thresholds
const THRESHOLDS = {
  CO2_WARNING: parseInt(import.meta.env.VITE_CO2_THRESHOLD_WARNING) || 600,
  CO2_DANGER: parseInt(import.meta.env.VITE_CO2_THRESHOLD_DANGER) || 800,
  BATTERY_LOW: parseInt(import.meta.env.VITE_BATTERY_THRESHOLD_LOW) || 20,
  BATTERY_CRITICAL: parseInt(import.meta.env.VITE_BATTERY_THRESHOLD_CRITICAL) || 10
};

// Process sensor data and create alerts if needed
export const processSensorData = async (sensorData: Omit<SensorReading, 'timestamp'>) => {
  try {
    // Add timestamp and save sensor data
    const dataWithTimestamp = {
      ...sensorData,
      timestamp: Timestamp.now()
    };
    
    const docRef = await createDocument(COLLECTIONS.SENSOR_DATA, dataWithTimestamp);
    console.log('✅ Sensor data processed and saved:', docRef?.id);
    
    // Check for alerts
    const alerts = await checkForAlerts(sensorData);
    
    // Process any alerts
    for (const alert of alerts) {
      await createDocument(COLLECTIONS.ALERTS, {
        ...alert,
        timestamp: Timestamp.now(),
        acknowledged: false,
        location: sensorData.location
      });
      console.log(`🚨 Alert created: ${alert.type} - ${alert.severity}`);
    }
    
    return { docRef, alertsCreated: alerts.length };
  } catch (error) {
    console.error('❌ Failed to process sensor data:', error);
    throw error;
  }
};

// Check sensor data against thresholds and return alerts
const checkForAlerts = async (sensorData: Omit<SensorReading, 'timestamp'>): Promise<Omit<Alert, 'timestamp' | 'acknowledged' | 'location'>[]> => {
  const alerts: Omit<Alert, 'timestamp' | 'acknowledged' | 'location'>[] = [];
  
  // CO2 Level Alerts
  if (sensorData.co2_level >= THRESHOLDS.CO2_DANGER) {
    alerts.push({
      device_id: sensorData.device_id,
      type: 'co2_danger',
      severity: 'high',
      message: `Critical CO2 level detected: ${sensorData.co2_level}ppm (Threshold: ${THRESHOLDS.CO2_DANGER}ppm)`
    });
  } else if (sensorData.co2_level >= THRESHOLDS.CO2_WARNING) {
    alerts.push({
      device_id: sensorData.device_id,
      type: 'co2_warning',
      severity: 'medium',
      message: `High CO2 level detected: ${sensorData.co2_level}ppm (Threshold: ${THRESHOLDS.CO2_WARNING}ppm)`
    });
  }
  
  // Battery Level Alerts
  if (sensorData.battery_level <= THRESHOLDS.BATTERY_CRITICAL) {
    alerts.push({
      device_id: sensorData.device_id,
      type: 'battery_critical',
      severity: 'high',
      message: `Critical battery level: ${sensorData.battery_level}% (Threshold: ${THRESHOLDS.BATTERY_CRITICAL}%)`
    });
  } else if (sensorData.battery_level <= THRESHOLDS.BATTERY_LOW) {
    alerts.push({
      device_id: sensorData.device_id,
      type: 'battery_low',
      severity: 'medium',
      message: `Low battery level: ${sensorData.battery_level}% (Threshold: ${THRESHOLDS.BATTERY_LOW}%)`
    });
  }
  
  // Check geofence violations
  const geofenceAlerts = await checkGeofenceViolations(sensorData);
  alerts.push(...geofenceAlerts);
  
  return alerts;
};

// Check if sensor location violates any geofences
const checkGeofenceViolations = async (sensorData: Omit<SensorReading, 'timestamp'>): Promise<Omit<Alert, 'timestamp' | 'acknowledged' | 'location'>[]> => {
  const alerts: Omit<Alert, 'timestamp' | 'acknowledged' | 'location'>[] = [];
  
  try {
    // Get active geofences
    const geofences = await getDocuments<Geofence>(COLLECTIONS.GEOFENCES, [
      where('active', '==', true)
    ]);
    
    for (const geofence of geofences) {
      const distance = calculateDistance(
        sensorData.location.latitude,
        sensorData.location.longitude,
        geofence.center.latitude,
        geofence.center.longitude
      );
      
      // Check if device is within geofence and CO2 exceeds threshold
      if (distance <= geofence.radius && sensorData.co2_level >= geofence.alert_threshold) {
        alerts.push({
          device_id: sensorData.device_id,
          type: 'geofence_violation',
          severity: 'high',
          message: `CO2 threshold exceeded in geofence "${geofence.name}": ${sensorData.co2_level}ppm (Threshold: ${geofence.alert_threshold}ppm)`
        });
      }
    }
  } catch (error) {
    console.error('❌ Failed to check geofence violations:', error);
  }
  
  return alerts;
};

// Calculate distance between two coordinates (Haversine formula)
const calculateDistance = (lat1: number, lon1: number, lat2: number, lon2: number): number => {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));

  return R * c; // Distance in meters
};

// Get analytics data
export const getAnalyticsData = async (timeRange: 'hour' | 'day' | 'week' | 'month' = 'day') => {
  try {
    const now = new Date();
    let startTime: Date;
    
    switch (timeRange) {
      case 'hour':
        startTime = new Date(now.getTime() - 60 * 60 * 1000);
        break;
      case 'day':
        startTime = new Date(now.getTime() - 24 * 60 * 60 * 1000);
        break;
      case 'week':
        startTime = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
        break;
      case 'month':
        startTime = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
        break;
    }
    
    // Get sensor data for the time range
    const sensorData = await getDocuments<SensorReading>(COLLECTIONS.SENSOR_DATA, [
      where('timestamp', '>=', Timestamp.fromDate(startTime)),
      orderBy('timestamp', 'desc')
    ]);
    
    // Get alerts for the time range
    const alerts = await getDocuments<Alert>(COLLECTIONS.ALERTS, [
      where('timestamp', '>=', Timestamp.fromDate(startTime)),
      orderBy('timestamp', 'desc')
    ]);
    
    // Calculate analytics
    const analytics = {
      totalReadings: sensorData.length,
      averageCO2: sensorData.length > 0 ? sensorData.reduce((sum, reading) => sum + reading.co2_level, 0) / sensorData.length : 0,
      maxCO2: sensorData.length > 0 ? Math.max(...sensorData.map(r => r.co2_level)) : 0,
      minCO2: sensorData.length > 0 ? Math.min(...sensorData.map(r => r.co2_level)) : 0,
      totalAlerts: alerts.length,
      alertsBySeverity: {
        high: alerts.filter(a => a.severity === 'high').length,
        medium: alerts.filter(a => a.severity === 'medium').length,
        low: alerts.filter(a => a.severity === 'low').length
      },
      activeDevices: [...new Set(sensorData.map(r => r.device_id))].length,
      timeRange,
      generatedAt: new Date()
    };
    
    console.log(`📊 Analytics generated for ${timeRange}:`, analytics);
    return analytics;
  } catch (error) {
    console.error('❌ Failed to generate analytics:', error);
    throw error;
  }
};

// Acknowledge an alert
export const acknowledgeAlert = async (alertId: string, acknowledgedBy?: string) => {
  try {
    await updateDocument(COLLECTIONS.ALERTS, alertId, {
      acknowledged: true,
      acknowledged_at: Timestamp.now(),
      acknowledged_by: acknowledgedBy || 'system'
    });
    console.log('✅ Alert acknowledged:', alertId);
  } catch (error) {
    console.error('❌ Failed to acknowledge alert:', error);
    throw error;
  }
};

// Batch process multiple sensor readings
export const batchProcessSensorData = async (sensorReadings: Omit<SensorReading, 'timestamp'>[]) => {
  try {
    const results = [];
    
    for (const reading of sensorReadings) {
      const result = await processSensorData(reading);
      results.push(result);
    }
    
    const totalAlerts = results.reduce((sum, result) => sum + result.alertsCreated, 0);
    console.log(`✅ Batch processed ${sensorReadings.length} readings, created ${totalAlerts} alerts`);
    
    return results;
  } catch (error) {
    console.error('❌ Failed to batch process sensor data:', error);
    throw error;
  }
};

// Export thresholds for use in components
export { THRESHOLDS };