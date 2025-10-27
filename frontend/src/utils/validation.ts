/**
 * Data validation utilities for AirSentinel
 * Implements comprehensive validation for sensor readings, coordinates, and user inputs
 */

import type { SensorDataInput, GeofenceInput, Coordinate } from '../types';

// Validation error class
export class ValidationError extends Error {
  constructor(message: string, public field?: string) {
    super(message);
    this.name = 'ValidationError';
  }
}

/**
 * Validate device ID format and constraints
 * @param deviceId - Device identifier to validate
 * @throws ValidationError if invalid
 */
export function validateDeviceId(deviceId: string): void {
  if (!deviceId || typeof deviceId !== 'string') {
    throw new ValidationError('Device ID is required and must be a string', 'device_id');
  }
  
  if (deviceId.length < 3 || deviceId.length > 50) {
    throw new ValidationError('Device ID must be between 3 and 50 characters', 'device_id');
  }
  
  // Check for valid characters (alphanumeric, hyphens, underscores)
  const validPattern = /^[a-zA-Z0-9_-]+$/;
  if (!validPattern.test(deviceId)) {
    throw new ValidationError('Device ID can only contain letters, numbers, hyphens, and underscores', 'device_id');
  }
  
  // Prevent SQL injection patterns
  const dangerousPatterns = [';', '--', '/*', '*/', 'DROP', 'DELETE', 'INSERT', 'UPDATE'];
  const upperDeviceId = deviceId.toUpperCase();
  for (const pattern of dangerousPatterns) {
    if (upperDeviceId.includes(pattern)) {
      throw new ValidationError('Invalid device ID format', 'device_id');
    }
  }
}

/**
 * Validate GPS coordinates
 * @param latitude - Latitude coordinate
 * @param longitude - Longitude coordinate
 * @throws ValidationError if invalid
 */
export function validateCoordinates(latitude: number, longitude: number): void {
  if (typeof latitude !== 'number' || typeof longitude !== 'number') {
    throw new ValidationError('Coordinates must be numbers', 'coordinates');
  }
  
  if (isNaN(latitude) || isNaN(longitude)) {
    throw new ValidationError('Coordinates cannot be NaN', 'coordinates');
  }
  
  if (latitude < -90 || latitude > 90) {
    throw new ValidationError('Latitude must be between -90 and 90 degrees', 'latitude');
  }
  
  if (longitude < -180 || longitude > 180) {
    throw new ValidationError('Longitude must be between -180 and 180 degrees', 'longitude');
  }
  
  // Additional precision check (6 decimal places max for reasonable precision)
  const latPrecision = (latitude.toString().split('.')[1] || '').length;
  const lngPrecision = (longitude.toString().split('.')[1] || '').length;
  
  if (latPrecision > 8 || lngPrecision > 8) {
    throw new ValidationError('Coordinates precision should not exceed 8 decimal places', 'coordinates');
  }
}

/**
 * Validate CO₂ level reading
 * @param co2Level - CO₂ level in PPM
 * @throws ValidationError if invalid
 */
export function validateCO2Level(co2Level: number): void {
  if (typeof co2Level !== 'number') {
    throw new ValidationError('CO₂ level must be a number', 'co2_level');
  }
  
  if (isNaN(co2Level)) {
    throw new ValidationError('CO₂ level cannot be NaN', 'co2_level');
  }
  
  if (co2Level < 0) {
    throw new ValidationError('CO₂ level cannot be negative', 'co2_level');
  }
  
  if (co2Level > 10000) {
    throw new ValidationError('CO₂ level exceeds maximum expected value (10000 PPM)', 'co2_level');
  }
  
  // Warn for unusual values but don't reject
  if (co2Level < 300 || co2Level > 2000) {
    console.warn(`Unusual CO₂ level detected: ${co2Level} PPM`);
  }
}

/**
 * Validate battery percentage
 * @param batteryPercent - Battery level (0-100)
 * @throws ValidationError if invalid
 */
export function validateBatteryPercent(batteryPercent: number): void {
  if (typeof batteryPercent !== 'number') {
    throw new ValidationError('Battery percentage must be a number', 'battery_percent');
  }
  
  if (isNaN(batteryPercent)) {
    throw new ValidationError('Battery percentage cannot be NaN', 'battery_percent');
  }
  
  if (batteryPercent < 0 || batteryPercent > 100) {
    throw new ValidationError('Battery percentage must be between 0 and 100', 'battery_percent');
  }
}

/**
 * Validate complete sensor data input
 * @param sensorData - Sensor data object to validate
 * @throws ValidationError if any field is invalid
 */
export function validateSensorData(sensorData: SensorDataInput): void {
  if (!sensorData || typeof sensorData !== 'object') {
    throw new ValidationError('Sensor data must be an object');
  }
  
  validateDeviceId(sensorData.device_id);
  validateCoordinates(sensorData.latitude, sensorData.longitude);
  validateCO2Level(sensorData.co2_level);
  validateBatteryPercent(sensorData.battery_percent);
}

/**
 * Validate geofence name
 * @param name - Geofence name to validate
 * @throws ValidationError if invalid
 */
export function validateGeofenceName(name: string): void {
  if (!name || typeof name !== 'string') {
    throw new ValidationError('Geofence name is required and must be a string', 'name');
  }
  
  if (name.length < 2 || name.length > 100) {
    throw new ValidationError('Geofence name must be between 2 and 100 characters', 'name');
  }
  
  // Allow letters, numbers, spaces, hyphens, underscores
  const validPattern = /^[a-zA-Z0-9\s_-]+$/;
  if (!validPattern.test(name)) {
    throw new ValidationError('Geofence name can only contain letters, numbers, spaces, hyphens, and underscores', 'name');
  }
}

/**
 * Validate geofence zone type
 * @param zoneType - Zone type to validate
 * @throws ValidationError if invalid
 */
export function validateZoneType(zoneType: string): void {
  const validTypes = ['restricted', 'monitoring', 'safe'];
  if (!validTypes.includes(zoneType)) {
    throw new ValidationError(`Zone type must be one of: ${validTypes.join(', ')}`, 'zone_type');
  }
}

/**
 * Validate geofence coordinates array
 * @param coordinates - Array of coordinate points
 * @throws ValidationError if invalid
 */
export function validateGeofenceCoordinates(coordinates: Coordinate[]): void {
  if (!Array.isArray(coordinates)) {
    throw new ValidationError('Coordinates must be an array', 'coordinates');
  }
  
  if (coordinates.length < 3) {
    throw new ValidationError('Geofence must have at least 3 coordinate points', 'coordinates');
  }
  
  if (coordinates.length > 100) {
    throw new ValidationError('Geofence cannot have more than 100 coordinate points', 'coordinates');
  }
  
  coordinates.forEach((coord, index) => {
    if (!coord || typeof coord !== 'object') {
      throw new ValidationError(`Coordinate at index ${index} must be an object`, 'coordinates');
    }
    
    if (typeof coord.lat !== 'number' || typeof coord.lng !== 'number') {
      throw new ValidationError(`Coordinate at index ${index} must have numeric lat and lng properties`, 'coordinates');
    }
    
    validateCoordinates(coord.lat, coord.lng);
  });
}

/**
 * Validate complete geofence input
 * @param geofenceData - Geofence data object to validate
 * @throws ValidationError if any field is invalid
 */
export function validateGeofenceData(geofenceData: GeofenceInput): void {
  if (!geofenceData || typeof geofenceData !== 'object') {
    throw new ValidationError('Geofence data must be an object');
  }
  
  validateGeofenceName(geofenceData.name);
  validateZoneType(geofenceData.zone_type);
  validateGeofenceCoordinates(geofenceData.coordinates);
}

/**
 * Validate email format (for user inputs)
 * @param email - Email address to validate
 * @throws ValidationError if invalid
 */
export function validateEmail(email: string): void {
  if (!email || typeof email !== 'string') {
    throw new ValidationError('Email is required and must be a string', 'email');
  }
  
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    throw new ValidationError('Invalid email format', 'email');
  }
  
  if (email.length > 254) {
    throw new ValidationError('Email address is too long', 'email');
  }
}

/**
 * Validate hash string format
 * @param hash - Hash string to validate
 * @throws ValidationError if invalid
 */
export function validateHashString(hash: string): void {
  if (!hash || typeof hash !== 'string') {
    throw new ValidationError('Hash must be a non-empty string', 'hash');
  }
  
  // SHA-256 hash should be 64 characters of hexadecimal
  const hashPattern = /^[a-fA-F0-9]{64}$/;
  if (!hashPattern.test(hash)) {
    throw new ValidationError('Invalid hash format (expected 64-character hexadecimal string)', 'hash');
  }
}

/**
 * Sanitize string input to prevent XSS attacks
 * @param input - String to sanitize
 * @returns Sanitized string
 */
export function sanitizeString(input: string): string {
  if (typeof input !== 'string') {
    return '';
  }
  
  return input
    .replace(/[<>]/g, '') // Remove angle brackets
    .replace(/javascript:/gi, '') // Remove javascript: protocol
    .replace(/on\w+=/gi, '') // Remove event handlers
    .trim();
}

/**
 * Validate and sanitize user input
 * @param input - User input to validate and sanitize
 * @param maxLength - Maximum allowed length
 * @returns Sanitized input
 * @throws ValidationError if input is invalid
 */
export function validateAndSanitizeInput(input: string, maxLength: number = 1000): string {
  if (!input || typeof input !== 'string') {
    throw new ValidationError('Input must be a non-empty string');
  }
  
  if (input.length > maxLength) {
    throw new ValidationError(`Input exceeds maximum length of ${maxLength} characters`);
  }
  
  return sanitizeString(input);
}