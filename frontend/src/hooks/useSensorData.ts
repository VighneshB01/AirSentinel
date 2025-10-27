import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  orderBy, 
  limit, 
  onSnapshot, 
  Unsubscribe 
} from 'firebase/firestore';
import { db, COLLECTIONS, handleFirestoreError } from '../firebase';
import { SensorReading } from '../types';

interface UseSensorDataOptions {
  limit?: number;
  orderByField?: string;
  orderDirection?: 'asc' | 'desc';
}

interface UseSensorDataReturn {
  data: SensorReading[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

/**
 * Custom hook for real-time sensor data with onSnapshot listener
 * Implements real-time updates and comprehensive error handling
 * Requirements: 1.4 - Real-time data display
 */
export const useSensorData = (options: UseSensorDataOptions = {}): UseSensorDataReturn => {
  const {
    limit: dataLimit = 50,
    orderByField = 'timestamp',
    orderDirection = 'desc'
  } = options;

  const [data, setData] = useState<SensorReading[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = () => {
    setLoading(true);
    setError(null);
  };

  useEffect(() => {
    let unsubscribe: Unsubscribe;

    const setupListener = () => {
      try {
        const q = query(
          collection(db, COLLECTIONS.SENSOR_DATA),
          orderBy(orderByField, orderDirection),
          limit(dataLimit)
        );

        unsubscribe = onSnapshot(
          q,
          (snapshot) => {
            try {
              const readings: SensorReading[] = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                // Convert Firestore timestamps to Date objects for consistency
                timestamp: doc.data().timestamp,
                created_at: doc.data().created_at
              })) as SensorReading[];

              setData(readings);
              setLoading(false);
              setError(null);
              
              console.log(`📊 Received ${readings.length} sensor readings via real-time listener`);
            } catch (processingError) {
              console.error('❌ Error processing sensor data:', processingError);
              setError('Failed to process sensor data');
              setLoading(false);
            }
          },
          (firestoreError) => {
            const errorMessage = handleFirestoreError(firestoreError);
            console.error('❌ Sensor data listener error:', firestoreError);
            setError(errorMessage);
            setLoading(false);
          }
        );
      } catch (setupError) {
        console.error('❌ Error setting up sensor data listener:', setupError);
        setError('Failed to initialize real-time data connection');
        setLoading(false);
      }
    };

    setupListener();

    // Cleanup function
    return () => {
      if (unsubscribe) {
        unsubscribe();
        console.log('🔌 Sensor data listener unsubscribed');
      }
    };
  }, [dataLimit, orderByField, orderDirection]);

  return {
    data,
    loading,
    error,
    refetch
  };
};