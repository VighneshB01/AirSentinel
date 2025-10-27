/**
 * Cryptographic utilities for AirSentinel
 * Implements SHA-256 hash calculation using Web Crypto API
 */

/**
 * Calculate SHA-256 hash of input data using Web Crypto API
 * @param data - String data to hash
 * @returns Promise<string> - Hexadecimal hash string
 */
export async function calculateSHA256(data: string): Promise<string> {
  try {
    // Convert string to ArrayBuffer
    const encoder = new TextEncoder();
    const dataBuffer = encoder.encode(data);
    
    // Calculate SHA-256 hash
    const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
    
    // Convert ArrayBuffer to hex string
    const hashArray = Array.from(new Uint8Array(hashBuffer));
    const hashHex = hashArray
      .map(byte => byte.toString(16).padStart(2, '0'))
      .join('');
    
    return hashHex;
  } catch (error) {
    console.error('Error calculating SHA-256 hash:', error);
    throw new Error('Failed to calculate data hash');
  }
}

/**
 * Calculate hash for sensor reading data
 * Creates a consistent string representation for hashing
 * @param sensorData - Sensor reading data object
 * @returns Promise<string> - SHA-256 hash of the sensor data
 */
export async function calculateSensorDataHash(sensorData: {
  device_id: string;
  latitude: number;
  longitude: number;
  co2_level: number;
  battery_percent: number;
  timestamp?: string | number;
}): Promise<string> {
  // Create consistent string representation for hashing
  // Order matters for consistent hash generation
  const dataString = JSON.stringify({
    device_id: sensorData.device_id,
    latitude: sensorData.latitude,
    longitude: sensorData.longitude,
    co2_level: sensorData.co2_level,
    battery_percent: sensorData.battery_percent,
    timestamp: sensorData.timestamp || Date.now()
  });
  
  return calculateSHA256(dataString);
}

/**
 * Verify data integrity by comparing hashes
 * @param originalData - Original data object
 * @param storedHash - Previously calculated hash
 * @returns Promise<boolean> - True if hashes match
 */
export async function verifyDataIntegrity(
  originalData: any,
  storedHash: string
): Promise<boolean> {
  try {
    const recalculatedHash = await calculateSHA256(JSON.stringify(originalData));
    return recalculatedHash === storedHash;
  } catch (error) {
    console.error('Error verifying data integrity:', error);
    return false;
  }
}

/**
 * Generate a unique transaction ID using crypto.getRandomValues
 * @returns string - Unique transaction identifier
 */
export function generateTransactionId(): string {
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}

/**
 * Generate a unique alert ID using crypto.getRandomValues
 * @returns string - Unique alert identifier
 */
export function generateAlertId(): string {
  const array = new Uint8Array(8);
  crypto.getRandomValues(array);
  return 'alert_' + Array.from(array, byte => byte.toString(16).padStart(2, '0')).join('');
}