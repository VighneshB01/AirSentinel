/**
 * Validation utilities for sensor data
 */

export interface SensorDataInput {
  device_id: string;
  latitude: number;
  longitude: number;
  co2_level: number;
  battery_percent: number;
}

/**
 * Validate sensor data input
 * @param data - Input data to validate
 * @throws Error if validation fails
 */
export function validateSensorData(data: any): SensorDataInput {
  const errors: string[] = [];

  // Check required fields
  if (!data.device_id || typeof data.device_id !== 'string') {
    errors.push('device_id is required and must be a string');
  }

  if (typeof data.latitude !== 'number' || isNaN(data.latitude)) {
    errors.push('latitude is required and must be a number');
  } else if (data.latitude < -90 || data.latitude > 90) {
    errors.push('latitude must be between -90 and 90');
  }

  if (typeof data.longitude !== 'number' || isNaN(data.longitude)) {
    errors.push('longitude is required and must be a number');
  } else if (data.longitude < -180 || data.longitude > 180) {
    errors.push('longitude must be between -180 and 180');
  }

  if (typeof data.co2_level !== 'number' || isNaN(data.co2_level)) {
    errors.push('co2_level is required and must be a number');
  } else if (data.co2_level < 0 || data.co2_level > 2000) {
    errors.push('co2_level must be between 0 and 2000 PPM');
  }

  if (typeof data.battery_percent !== 'number' || isNaN(data.battery_percent)) {
    errors.push('battery_percent is required and must be a number');
  } else if (data.battery_percent < 0 || data.battery_percent > 100) {
    errors.push('battery_percent must be between 0 and 100');
  }

  if (errors.length > 0) {
    throw new Error(`Validation failed: ${errors.join(', ')}`);
  }

  return {
    device_id: data.device_id,
    latitude: data.latitude,
    longitude: data.longitude,
    co2_level: data.co2_level,
    battery_percent: data.battery_percent
  };
}

/**
 * Validate data ID parameter
 * @param dataId - Data ID to validate
 * @throws Error if validation fails
 */
export function validateDataId(dataId: any): string {
  if (!dataId || typeof dataId !== 'string' || dataId.trim().length === 0) {
    throw new Error('data_id is required and must be a non-empty string');
  }
  return dataId.trim();
}