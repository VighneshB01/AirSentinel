import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  getDocs, 
  Timestamp 
} from 'firebase/firestore';
import { db, COLLECTIONS, handleFirestoreError } from '../firebase';
import { SensorReading } from '../types';

interface UseSensorDataRangeOptions {
  startDate: Date;
  endDate: Date;
  deviceId?: string;
  minCO2?: number;
  maxCO2?: number;
  autoFetch?: boolean;
}

interface UseSensorDataRangeReturn {
  data: SensorReading[];
  loading: boolean;
  error: string | null;
  fetchData: () => Promise<void>;
  totalCount: number;
}

/**
 * Custom hook for querying sensor data within date ranges for analytics
 * Supports filtering by device, CO2 levels, and date ranges
 * Requirements: 6.1 - Analytics data querying
 */
export const useSensorDataRange = (options: UseSensorDataRangeOptions): UseSensorDataRangeReturn => {
  const {
    startDate,
    endDate,
    deviceId,
    minCO2,
    maxCO2,
    autoFetch = true
  } = options;

  const [data, setData] = useState<SensorReading[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [totalCount, setTotalCount] = useState(0);

  const fetchData = async (): Promise<void> => {
    setLoading(true);
    setError(null);

    try {
      // Validate date range
      if (startDate >= endDate) {
        throw new Error('Start date must be before end date');
      }

      // Convert dates to Firestore timestamps
      const startTimestamp = Timestamp.fromDate(startDate);
      const endTimestamp = Timestamp.fromDate(endDate);

      // Build query constraints
      const constraints: any[] = [
        where('timestamp', '>=', startTimestamp),
        where('timestamp', '<=', endTimestamp),
        orderBy('timestamp', 'desc')
      ];

      // Add device filter if specified
      if (deviceId) {
        constraints.unshift(where('device_id', '==', deviceId));
      }

      // Create query
      const q = query(collection(db, COLLECTIONS.SENSOR_DATA), ...constraints);

      // Execute query
      const querySnapshot = await getDocs(q);

      // Process results
      let readings: SensorReading[] = querySnapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data(),
        timestamp: doc.data().timestamp,
        created_at: doc.data().created_at
      })) as SensorReading[];

      // Apply CO2 level filters (client-side since Firestore has limited compound query support)
      if (minCO2 !== undefined || maxCO2 !== undefined) {
        readings = readings.filter(reading => {
          if (minCO2 !== undefined && reading.co2_level < minCO2) return false;
          if (maxCO2 !== undefined && reading.co2_level > maxCO2) return false;
          return true;
        });
      }

      setData(readings);
      setTotalCount(readings.length);
      setLoading(false);

      console.log(`📊 Retrieved ${readings.length} sensor readings for date range:`, {
        start: startDate.toISOString(),
        end: endDate.toISOString(),
        deviceId: deviceId || 'all devices',
        co2Range: minCO2 !== undefined || maxCO2 !== undefined 
          ? `${minCO2 || 0}-${maxCO2 || '∞'} PPM` 
          : 'all levels'
      });

    } catch (queryError: any) {
      const errorMessage = queryError.code 
        ? handleFirestoreError(queryError)
        : queryError.message || 'Failed to fetch sensor data range';
      
      console.error('❌ Error fetching sensor data range:', queryError);
      setError(errorMessage);
      setLoading(false);
    }
  };

  // Auto-fetch when options change
  useEffect(() => {
    if (autoFetch) {
      fetchData();
    }
  }, [startDate, endDate, deviceId, minCO2, maxCO2, autoFetch]);

  return {
    data,
    loading,
    error,
    fetchData,
    totalCount
  };
};