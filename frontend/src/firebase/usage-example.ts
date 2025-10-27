// Firebase usage examples for AirSentinel project
import { 
  db, 
  COLLECTIONS, 
  createDocument, 
  getDocuments, 
  updateDocument,
  where,
  orderBy,
  limit,
  Timestamp
} from './index';
import { 
  processSensorData, 
  getAnalyticsData, 
  acknowledgeAlert,
  THRESHOLDS 
} from './client-api';

// Example: Add sensor data with automatic alert processing
export const addSensorData = async (deviceId: string, co2Level: number, batteryLevel: number, location: { lat: number; lng: number }) => {
  try {
    const sensorData = {
      device_id: deviceId,
      co2_level: co2Level,
      battery_level: batteryLevel,
      location: {
        latitude: location.lat,
        longitude: location.lng
      },
      status: 'active'
    };

    // Use client-side API to process data and create alerts automatically
    const result = await processSensorData(sensorData);
    console.log('✅ Sensor data processed:', result.docRef?.id, `(${result.alertsCreated} alerts created)`);
    return result;
  } catch (error) {
    console.error('❌ Failed to add sensor data:', error);
    throw error;
  }
};

// Example: Get recent sensor data
export const getRecentSensorData = async (deviceId?: string, limitCount = 10) => {
  try {
    const constraints = [
      orderBy('timestamp', 'desc'),
      limit(limitCount)
    ];

    if (deviceId) {
      constraints.unshift(where('device_id', '==', deviceId));
    }

    const data = await getDocuments(COLLECTIONS.SENSOR_DATA, constraints);
    console.log(`✅ Retrieved ${data.length} sensor readings`);
    return data;
  } catch (error) {
    console.error('❌ Failed to get sensor data:', error);
    throw error;
  }
};

// Example: Create geofence
export const createGeofence = async (name: string, center: { lat: number; lng: number }, radius: number) => {
  try {
    const geofence = {
      name,
      center: {
        latitude: center.lat,
        longitude: center.lng
      },
      radius,
      active: true,
      created_at: Timestamp.now(),
      alert_threshold: 600 // CO2 threshold for alerts
    };

    const docRef = await createDocument(COLLECTIONS.GEOFENCES, geofence);
    console.log('✅ Geofence created:', docRef?.id);
    return docRef;
  } catch (error) {
    console.error('❌ Failed to create geofence:', error);
    throw error;
  }
};

// Example: Create alert
export const createAlert = async (deviceId: string, alertType: string, severity: 'low' | 'medium' | 'high', message: string) => {
  try {
    const alert = {
      device_id: deviceId,
      type: alertType,
      severity,
      message,
      timestamp: Timestamp.now(),
      acknowledged: false,
      location: null // Will be populated by the calling function
    };

    const docRef = await createDocument(COLLECTIONS.ALERTS, alert);
    console.log('✅ Alert created:', docRef?.id);
    return docRef;
  } catch (error) {
    console.error('❌ Failed to create alert:', error);
    throw error;
  }
};

// Example: Get active geofences
export const getActiveGeofences = async () => {
  try {
    const constraints = [
      where('active', '==', true),
      orderBy('created_at', 'desc')
    ];

    const geofences = await getDocuments(COLLECTIONS.GEOFENCES, constraints);
    console.log(`✅ Retrieved ${geofences.length} active geofences`);
    return geofences;
  } catch (error) {
    console.error('❌ Failed to get geofences:', error);
    throw error;
  }
};

// Example: Get recent alerts
export const getRecentAlerts = async (severity?: string, limitCount = 20) => {
  try {
    const constraints = [
      orderBy('timestamp', 'desc'),
      limit(limitCount)
    ];

    if (severity) {
      constraints.unshift(where('severity', '==', severity));
    }

    const alerts = await getDocuments(COLLECTIONS.ALERTS, constraints);
    console.log(`✅ Retrieved ${alerts.length} alerts`);
    return alerts;
  } catch (error) {
    console.error('❌ Failed to get alerts:', error);
    throw error;
  }
};

// Example: Update device status
export const updateDeviceStatus = async (deviceId: string, status: string, batteryLevel?: number) => {
  try {
    // First get the most recent sensor data for this device
    const recentData = await getRecentSensorData(deviceId, 1);
    
    if (recentData.length > 0) {
      const updateData: any = { status };
      if (batteryLevel !== undefined) {
        updateData.battery_level = batteryLevel;
      }

      await updateDocument(COLLECTIONS.SENSOR_DATA, recentData[0].id, updateData);
      console.log(`✅ Device ${deviceId} status updated to: ${status}`);
    } else {
      console.warn(`⚠️ No data found for device: ${deviceId}`);
    }
  } catch (error) {
    console.error('❌ Failed to update device status:', error);
    throw error;
  }
};

// Example usage in a React component:
/*
import { useEffect, useState } from 'react';
import { getRecentSensorData, addSensorData } from '../firebase/usage-example';

export const SensorDashboard = () => {
  const [sensorData, setSensorData] = useState([]);

  useEffect(() => {
    const loadData = async () => {
      try {
        const data = await getRecentSensorData();
        setSensorData(data);
      } catch (error) {
        console.error('Failed to load sensor data:', error);
      }
    };

    loadData();
  }, []);

  const handleAddData = async () => {
    try {
      await addSensorData('drone-001', 450, 85, { lat: 29.8660, lng: 77.8946 });
      // Refresh data
      const data = await getRecentSensorData();
      setSensorData(data);
    } catch (error) {
      console.error('Failed to add sensor data:', error);
    }
  };

  return (
    <div>
      <button onClick={handleAddData}>Add Test Data</button>
      {sensorData.map(data => (
        <div key={data.id}>
          Device: {data.device_id}, CO2: {data.co2_level}ppm
        </div>
      ))}
    </div>
  );
};
*/

// Example: Get analytics dashboard data
export const getDashboardAnalytics = async () => {
  try {
    const [hourlyData, dailyData] = await Promise.all([
      getAnalyticsData('hour'),
      getAnalyticsData('day')
    ]);
    
    console.log('📊 Dashboard analytics loaded');
    return { hourlyData, dailyData };
  } catch (error) {
    console.error('❌ Failed to get dashboard analytics:', error);
    throw error;
  }
};

// Example: Handle alert acknowledgment
export const handleAlertAcknowledgment = async (alertId: string, userId?: string) => {
  try {
    await acknowledgeAlert(alertId, userId);
    console.log('✅ Alert acknowledged successfully');
  } catch (error) {
    console.error('❌ Failed to acknowledge alert:', error);
    throw error;
  }
};

// Example: Simulate drone data collection
export const simulateDroneData = async (droneId: string, route: { lat: number; lng: number }[]) => {
  try {
    const results = [];
    
    for (let i = 0; i < route.length; i++) {
      const point = route[i];
      
      // Simulate realistic sensor data
      const co2Level = 400 + Math.random() * 400; // 400-800 ppm range
      const batteryLevel = Math.max(10, 100 - (i * 2)); // Decreasing battery
      
      const result = await addSensorData(droneId, co2Level, batteryLevel, point);
      results.push(result);
      
      // Add small delay to simulate real-time data collection
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    console.log(`🚁 Simulated ${route.length} data points for drone ${droneId}`);
    return results;
  } catch (error) {
    console.error('❌ Failed to simulate drone data:', error);
    throw error;
  }
};

// Example: Check current thresholds
export const getCurrentThresholds = () => {
  console.log('⚙️ Current alert thresholds:', THRESHOLDS);
  return THRESHOLDS;
};

// Example React hook for real-time sensor data
/*
import { useEffect, useState } from 'react';
import { getRecentSensorData, addSensorData, getDashboardAnalytics } from '../firebase/usage-example';

export const useSensorData = (deviceId?: string, refreshInterval = 5000) => {
  const [data, setData] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const [sensorData, analyticsData] = await Promise.all([
          getRecentSensorData(deviceId, 50),
          getDashboardAnalytics()
        ]);
        setData(sensorData);
        setAnalytics(analyticsData);
        setError(null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    loadData();
    
    // Set up refresh interval
    const interval = setInterval(loadData, refreshInterval);
    
    return () => clearInterval(interval);
  }, [deviceId, refreshInterval]);

  const addData = async (co2Level, batteryLevel, location) => {
    try {
      const result = await addSensorData(deviceId || 'default', co2Level, batteryLevel, location);
      // Refresh data after adding
      const newData = await getRecentSensorData(deviceId, 50);
      setData(newData);
      return result;
    } catch (err) {
      setError(err.message);
      throw err;
    }
  };

  return { data, analytics, loading, error, addData };
};
*/