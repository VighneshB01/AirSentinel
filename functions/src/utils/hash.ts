import { createHash } from 'crypto';

/**
 * Calculate SHA-256 hash of input data
 * @param data - String data to hash
 * @returns SHA-256 hash as hexadecimal string
 */
export function calculateSHA256(data: string): string {
  return createHash('sha256').update(data).digest('hex');
}

/**
 * Create a standardized data string for hashing sensor data
 * @param sensorData - Sensor data object
 * @returns Standardized string representation
 */
export function createDataString(sensorData: {
  device_id: string;
  latitude: number;
  longitude: number;
  co2_level: number;
  battery_percent: number;
  timestamp?: any;
}): string {
  // Create consistent string format for hashing (exclude timestamp for consistency)
  return `${sensorData.device_id}|${sensorData.latitude}|${sensorData.longitude}|${sensorData.co2_level}|${sensorData.battery_percent}`;
}