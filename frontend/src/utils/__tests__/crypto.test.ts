/**
 * Tests for crypto utilities
 */

import { calculateSHA256, calculateSensorDataHash, verifyDataIntegrity, generateTransactionId, generateAlertId } from '../crypto';

describe('Crypto Utilities', () => {
  describe('calculateSHA256', () => {
    test('should calculate correct SHA-256 hash', async () => {
      const testData = 'test data';
      const hash = await calculateSHA256(testData);
      
      expect(hash).toBeDefined();
      expect(typeof hash).toBe('string');
      expect(hash.length).toBe(64); // SHA-256 produces 64-character hex string
      expect(/^[a-f0-9]{64}$/.test(hash)).toBe(true);
    });

    test('should produce consistent hashes for same input', async () => {
      const testData = 'consistent test data';
      const hash1 = await calculateSHA256(testData);
      const hash2 = await calculateSHA256(testData);
      
      expect(hash1).toBe(hash2);
    });

    test('should produce different hashes for different inputs', async () => {
      const hash1 = await calculateSHA256('data1');
      const hash2 = await calculateSHA256('data2');
      
      expect(hash1).not.toBe(hash2);
    });
  });

  describe('calculateSensorDataHash', () => {
    test('should calculate hash for sensor data', async () => {
      const sensorData = {
        device_id: 'test-drone',
        latitude: 29.8660,
        longitude: 77.8946,
        co2_level: 450,
        battery_percent: 85
      };

      const hash = await calculateSensorDataHash(sensorData);
      
      expect(hash).toBeDefined();
      expect(typeof hash).toBe('string');
      expect(hash.length).toBe(64);
    });
  });

  describe('verifyDataIntegrity', () => {
    test('should verify matching data integrity', async () => {
      const testData = { test: 'data' };
      const hash = await calculateSHA256(JSON.stringify(testData));
      const isValid = await verifyDataIntegrity(testData, hash);
      
      expect(isValid).toBe(true);
    });

    test('should detect tampered data', async () => {
      const originalData = { test: 'data' };
      const tamperedData = { test: 'modified' };
      const hash = await calculateSHA256(JSON.stringify(originalData));
      const isValid = await verifyDataIntegrity(tamperedData, hash);
      
      expect(isValid).toBe(false);
    });
  });

  describe('generateTransactionId', () => {
    test('should generate unique transaction IDs', () => {
      const id1 = generateTransactionId();
      const id2 = generateTransactionId();
      
      expect(id1).toBeDefined();
      expect(id2).toBeDefined();
      expect(id1).not.toBe(id2);
      expect(typeof id1).toBe('string');
      expect(id1.length).toBe(32); // 16 bytes * 2 hex chars
    });
  });

  describe('generateAlertId', () => {
    test('should generate unique alert IDs with prefix', () => {
      const id1 = generateAlertId();
      const id2 = generateAlertId();
      
      expect(id1).toBeDefined();
      expect(id2).toBeDefined();
      expect(id1).not.toBe(id2);
      expect(id1.startsWith('alert_')).toBe(true);
      expect(id2.startsWith('alert_')).toBe(true);
    });
  });
});