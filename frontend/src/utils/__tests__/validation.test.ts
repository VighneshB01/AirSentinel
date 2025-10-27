/**
 * Tests for validation utilities
 */

import { 
  validateDeviceId, 
  validateCoordinates, 
  validateCO2Level, 
  validateBatteryPercent,
  validateSensorData,
  validateGeofenceName,
  validateZoneType,
  validateGeofenceCoordinates,
  validateEmail,
  validateHashString,
  sanitizeString,
  ValidationError
} from '../validation';

describe('Validation Utilities', () => {
  describe('validateDeviceId', () => {
    test('should accept valid device IDs', () => {
      expect(() => validateDeviceId('drone-001')).not.toThrow();
      expect(() => validateDeviceId('test_drone_123')).not.toThrow();
      expect(() => validateDeviceId('DRONE001')).not.toThrow();
    });

    test('should reject invalid device IDs', () => {
      expect(() => validateDeviceId('')).toThrow(ValidationError);
      expect(() => validateDeviceId('ab')).toThrow(ValidationError); // too short
      expect(() => validateDeviceId('a'.repeat(51))).toThrow(ValidationError); // too long
      expect(() => validateDeviceId('drone@001')).toThrow(ValidationError); // invalid chars
      expect(() => validateDeviceId('DROP TABLE')).toThrow(ValidationError); // SQL injection
    });
  });

  describe('validateCoordinates', () => {
    test('should accept valid coordinates', () => {
      expect(() => validateCoordinates(29.8660, 77.8946)).not.toThrow();
      expect(() => validateCoordinates(0, 0)).not.toThrow();
      expect(() => validateCoordinates(-90, -180)).not.toThrow();
      expect(() => validateCoordinates(90, 180)).not.toThrow();
    });

    test('should reject invalid coordinates', () => {
      expect(() => validateCoordinates(91, 0)).toThrow(ValidationError); // lat > 90
      expect(() => validateCoordinates(-91, 0)).toThrow(ValidationError); // lat < -90
      expect(() => validateCoordinates(0, 181)).toThrow(ValidationError); // lng > 180
      expect(() => validateCoordinates(0, -181)).toThrow(ValidationError); // lng < -180
      expect(() => validateCoordinates(NaN, 0)).toThrow(ValidationError);
      expect(() => validateCoordinates(0, NaN)).toThrow(ValidationError);
    });
  });

  describe('validateCO2Level', () => {
    test('should accept valid CO2 levels', () => {
      expect(() => validateCO2Level(400)).not.toThrow();
      expect(() => validateCO2Level(0)).not.toThrow();
      expect(() => validateCO2Level(1000)).not.toThrow();
    });

    test('should reject invalid CO2 levels', () => {
      expect(() => validateCO2Level(-1)).toThrow(ValidationError);
      expect(() => validateCO2Level(10001)).toThrow(ValidationError);
      expect(() => validateCO2Level(NaN)).toThrow(ValidationError);
    });
  });

  describe('validateBatteryPercent', () => {
    test('should accept valid battery percentages', () => {
      expect(() => validateBatteryPercent(0)).not.toThrow();
      expect(() => validateBatteryPercent(50)).not.toThrow();
      expect(() => validateBatteryPercent(100)).not.toThrow();
    });

    test('should reject invalid battery percentages', () => {
      expect(() => validateBatteryPercent(-1)).toThrow(ValidationError);
      expect(() => validateBatteryPercent(101)).toThrow(ValidationError);
      expect(() => validateBatteryPercent(NaN)).toThrow(ValidationError);
    });
  });

  describe('validateSensorData', () => {
    const validSensorData = {
      device_id: 'test-drone',
      latitude: 29.8660,
      longitude: 77.8946,
      co2_level: 450,
      battery_percent: 85
    };

    test('should accept valid sensor data', () => {
      expect(() => validateSensorData(validSensorData)).not.toThrow();
    });

    test('should reject invalid sensor data', () => {
      expect(() => validateSensorData({ ...validSensorData, device_id: '' })).toThrow(ValidationError);
      expect(() => validateSensorData({ ...validSensorData, latitude: 91 })).toThrow(ValidationError);
      expect(() => validateSensorData({ ...validSensorData, co2_level: -1 })).toThrow(ValidationError);
    });
  });

  describe('validateGeofenceName', () => {
    test('should accept valid geofence names', () => {
      expect(() => validateGeofenceName('Campus Zone 1')).not.toThrow();
      expect(() => validateGeofenceName('restricted-area')).not.toThrow();
      expect(() => validateGeofenceName('safe_zone_123')).not.toThrow();
    });

    test('should reject invalid geofence names', () => {
      expect(() => validateGeofenceName('')).toThrow(ValidationError);
      expect(() => validateGeofenceName('a')).toThrow(ValidationError); // too short
      expect(() => validateGeofenceName('a'.repeat(101))).toThrow(ValidationError); // too long
      expect(() => validateGeofenceName('zone@123')).toThrow(ValidationError); // invalid chars
    });
  });

  describe('validateZoneType', () => {
    test('should accept valid zone types', () => {
      expect(() => validateZoneType('restricted')).not.toThrow();
      expect(() => validateZoneType('monitoring')).not.toThrow();
      expect(() => validateZoneType('safe')).not.toThrow();
    });

    test('should reject invalid zone types', () => {
      expect(() => validateZoneType('invalid')).toThrow(ValidationError);
      expect(() => validateZoneType('')).toThrow(ValidationError);
    });
  });

  describe('validateGeofenceCoordinates', () => {
    const validCoordinates = [
      { lat: 29.8660, lng: 77.8946 },
      { lat: 29.8670, lng: 77.8956 },
      { lat: 29.8680, lng: 77.8966 }
    ];

    test('should accept valid coordinate arrays', () => {
      expect(() => validateGeofenceCoordinates(validCoordinates)).not.toThrow();
    });

    test('should reject invalid coordinate arrays', () => {
      expect(() => validateGeofenceCoordinates([])).toThrow(ValidationError); // empty
      expect(() => validateGeofenceCoordinates([validCoordinates[0], validCoordinates[1]])).toThrow(ValidationError); // < 3 points
      expect(() => validateGeofenceCoordinates([{ lat: 91, lng: 0 }, ...validCoordinates])).toThrow(ValidationError); // invalid coord
    });
  });

  describe('validateEmail', () => {
    test('should accept valid emails', () => {
      expect(() => validateEmail('test@example.com')).not.toThrow();
      expect(() => validateEmail('user.name+tag@domain.co.uk')).not.toThrow();
    });

    test('should reject invalid emails', () => {
      expect(() => validateEmail('')).toThrow(ValidationError);
      expect(() => validateEmail('invalid-email')).toThrow(ValidationError);
      expect(() => validateEmail('test@')).toThrow(ValidationError);
      expect(() => validateEmail('@domain.com')).toThrow(ValidationError);
    });
  });

  describe('validateHashString', () => {
    test('should accept valid hash strings', () => {
      const validHash = 'a'.repeat(64);
      expect(() => validateHashString(validHash)).not.toThrow();
    });

    test('should reject invalid hash strings', () => {
      expect(() => validateHashString('')).toThrow(ValidationError);
      expect(() => validateHashString('short')).toThrow(ValidationError);
      expect(() => validateHashString('g'.repeat(64))).toThrow(ValidationError); // invalid hex
    });
  });

  describe('sanitizeString', () => {
    test('should remove dangerous characters', () => {
      expect(sanitizeString('<script>alert("xss")</script>')).toBe('scriptalert("xss")/script');
      expect(sanitizeString('javascript:alert(1)')).toBe('alert(1)');
      expect(sanitizeString('onclick=alert(1)')).toBe('alert(1)');
    });

    test('should handle non-string inputs', () => {
      expect(sanitizeString(null as any)).toBe('');
      expect(sanitizeString(undefined as any)).toBe('');
      expect(sanitizeString(123 as any)).toBe('');
    });
  });
});