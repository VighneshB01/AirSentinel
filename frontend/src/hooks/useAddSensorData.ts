import { useState } from 'react';
import { addDoc, collection, Timestamp } from 'firebase/firestore';
import { db, COLLECTIONS, handleFirestoreError } from '../firebase';
import { SensorDataInput } from '../types';
import { calculateSHA256 } from '../utils/crypto';

interface UseAddSensorDataReturn {
  addSensorData: (data: SensorDataInput) => Promise<string | null>;
  loading: boolean;
  error: string | null;
}

/**
 * Custom hook for adding new sensor readings with hash calculation
 * Implements data integrity through SHA-256 hashing
 * Requirements: 1.4 - Data collection and storage
 */
export const useAddSensorData = (): UseAddSensorDataReturn => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addSensorData = async (data: SensorDataInput): Promise<string | null> => {
    setLoading(true);
    setError(null);

    try {
      // Validate input data
      if (!data.device_id || typeof data.latitude !== 'number' || typeof data.longitude !== 'number') {
        throw new Error('Invalid sensor data: missing required fields');
      }

      if (data.latitude < -90 || data.latitude > 90) {
        throw new Error('Invalid latitude: must be between -90 and 90');
      }

      if (data.longitude < -180 || data.longitude > 180) {
        throw new Error('Invalid longitude: must be between -180 and 180');
      }

      if (data.co2_level < 0 || data.co2_level > 10000) {
        throw new Error('Invalid CO2 level: must be between 0 and 10000 PPM');
      }

      if (data.battery_percent < 0 || data.battery_percent > 100) {
        throw new Error('Invalid battery level: must be between 0 and 100');
      }

      // Calculate SHA-256 hash of the data for integrity verification
      const dataString = JSON.stringify({
        device_id: data.device_id,
        latitude: data.latitude,
        longitude: data.longitude,
        co2_level: data.co2_level,
        battery_percent: data.battery_percent
      });

      const dataHash = await calculateSHA256(dataString);

      // Prepare document data
      const sensorReading = {
        device_id: data.device_id,
        timestamp: Timestamp.now(),
        latitude: data.latitude,
        longitude: data.longitude,
        co2_level: data.co2_level,
        battery_percent: data.battery_percent,
        data_hash: dataHash,
        verified: false, // Will be updated by Cloud Function
        created_at: Timestamp.now()
      };

      // Add document to Firestore
      const docRef = await addDoc(collection(db, COLLECTIONS.SENSOR_DATA), sensorReading);

      console.log(`✅ Sensor data added successfully:`, {
        id: docRef.id,
        device_id: data.device_id,
        co2_level: data.co2_level,
        hash: dataHash.substring(0, 8) + '...'
      });

      setLoading(false);
      return docRef.id;

    } catch (addError: any) {
      const errorMessage = addError.code 
        ? handleFirestoreError(addError)
        : addError.message || 'Failed to add sensor data';
      
      console.error('❌ Error adding sensor data:', addError);
      setError(errorMessage);
      setLoading(false);
      return null;
    }
  };

  return {
    addSensorData,
    loading,
    error
  };
};