/**
 * Integration tests for DataSimulator with Firebase hooks
 * Tests the complete data flow from simulation to Firebase
 */

import { DataSimulator } from '../utils/DataSimulator';
import { SensorDataInput } from '../types';

// Mock Firebase functions
jest.mock('../firebase', () => ({
  db: {},
  COLLECTIONS: {
    SENSOR_DATA: 'sensor_data'
  },
  handleFirestoreError: jest.fn((error) => error.message)
}));

jest.mock('firebase/firestore', () => ({
  addDoc: jest.fn(),
  collection: jest.fn(),
  Timestamp: {
    now: jest.fn(() => ({ seconds: Date.now() / 1000 }))
  }
}));

jest.mock('../utils/crypto', () => ({
  calculateSHA256: jest.fn(() => Promise.resolve('mock-hash-123'))
}));

describe('DataSimulator Integration', () => {
  let simulator: DataSimulator;

  beforeEach(() => {
    simulator = new DataSimulator();
    jest.clearAllMocks();
  });

  afterEach(() => {
    if (simulator.getStatus().isRunning) {
      simulator.stop();
    }
  });

  test('should generate data compatible with Firebase schema', (done) => {
    simulator.start((data: SensorDataInput) => {
      // Verify data structure matches Firebase schema
      expect(data).toHaveProperty('device_id');
      expect(data).toHaveProperty('latitude');
      expect(data).toHaveProperty('longitude');
      expect(data).toHaveProperty('co2_level');
      expect(data).toHaveProperty('battery_percent');

      // Verify data types
      expect(typeof data.device_id).toBe('string');
      expect(typeof data.latitude).toBe('number');
      expect(typeof data.longitude).toBe('number');
      expect(typeof data.co2_level).toBe('number');
      expect(typeof data.battery_percent).toBe('number');

      // Verify data ranges
      expect(data.latitude).toBeGreaterThanOrEqual(-90);
      expect(data.latitude).toBeLessThanOrEqual(90);
      expect(data.longitude).toBeGreaterThanOrEqual(-180);
      expect(data.longitude).toBeLessThanOrEqual(180);
      expect(data.co2_level).toBeGreaterThan(0);
      expect(data.battery_percent).toBeGreaterThanOrEqual(0);
      expect(data.battery_percent).toBeLessThanOrEqual(100);

      simulator.stop();
      done();
    });
  });

  test('should generate realistic CO₂ levels for different areas', () => {
    const dataPoints: SensorDataInput[] = [];
    
    // Generate multiple data points
    for (let i = 0; i < 10; i++) {
      const data = simulator.injectData({
        latitude: 29.8660 + (Math.random() - 0.5) * 0.01,
        longitude: 77.8946 + (Math.random() - 0.5) * 0.01
      });
      dataPoints.push(data);
    }

    // Verify CO₂ levels are within expected ranges
    dataPoints.forEach(data => {
      expect(data.co2_level).toBeGreaterThanOrEqual(300);
      expect(data.co2_level).toBeLessThanOrEqual(1000);
    });

    // Verify there's variation in CO₂ levels
    const co2Values = dataPoints.map(d => d.co2_level);
    const uniqueValues = new Set(co2Values);
    expect(uniqueValues.size).toBeGreaterThan(1);
  });

  test('should maintain circular flight path around IIT Roorkee', (done) => {
    const positions: Array<{lat: number, lng: number}> = [];
    let dataCount = 0;
    const maxData = 8; // Collect 8 data points

    simulator.start((data: SensorDataInput) => {
      positions.push({
        lat: data.latitude,
        lng: data.longitude
      });
      dataCount++;

      if (dataCount >= maxData) {
        simulator.stop();

        // Verify all positions are within reasonable distance of center
        const center = { lat: 29.8660, lng: 77.8946 };
        positions.forEach(pos => {
          const distance = calculateDistance(pos.lat, pos.lng, center.lat, center.lng);
          expect(distance).toBeLessThan(500); // Within 500 meters
        });

        // Verify positions form a roughly circular pattern
        const distances = positions.map(pos => 
          calculateDistance(pos.lat, pos.lng, center.lat, center.lng)
        );
        
        // All distances should be relatively similar (circular path)
        const avgDistance = distances.reduce((a, b) => a + b) / distances.length;
        distances.forEach(distance => {
          expect(Math.abs(distance - avgDistance)).toBeLessThan(100); // Within 100m of average
        });

        done();
      }
    });
  });

  test('should handle scenario configurations correctly', () => {
    const scenarios = DataSimulator.SCENARIOS;
    
    // Test normal flight scenario
    simulator.runScenario('NORMAL_FLIGHT');
    let status = simulator.getStatus();
    expect(status.config.frequency).toBe(5);
    expect(status.config.variation).toBe(10);
    expect(status.config.radius).toBe(200);
    simulator.stop();

    // Test high pollution scenario
    simulator.runScenario('HIGH_POLLUTION');
    status = simulator.getStatus();
    expect(status.config.frequency).toBe(3);
    expect(status.config.variation).toBe(20);
    expect(status.config.radius).toBe(150);
    simulator.stop();

    // Test battery critical scenario
    simulator.runScenario('BATTERY_CRITICAL');
    status = simulator.getStatus();
    expect(status.config.frequency).toBe(8);
    expect(status.config.batteryDrainRate).toBe(5);
    simulator.stop();
  });

  test('should validate injected data', () => {
    // Valid data should work
    expect(() => {
      simulator.injectData({
        latitude: 29.8660,
        longitude: 77.8946,
        co2_level: 450,
        battery_percent: 75
      });
    }).not.toThrow();

    // Invalid data should be caught by validation
    // Note: This depends on the validation function being properly mocked
    // In a real test, we'd want to test actual validation
  });

  test('should handle rapid data generation', (done) => {
    simulator.setFrequency(1); // 1 second intervals
    let dataCount = 0;
    const startTime = Date.now();

    simulator.start((data: SensorDataInput) => {
      dataCount++;
      
      if (dataCount >= 5) {
        const elapsed = Date.now() - startTime;
        simulator.stop();
        
        // Should generate 5 data points in roughly 4-6 seconds
        expect(elapsed).toBeGreaterThan(3000);
        expect(elapsed).toBeLessThan(7000);
        
        done();
      }
    });
  });

  test('should maintain device ID consistency', (done) => {
    const customDeviceId = 'test-drone-123';
    simulator.setDeviceId(customDeviceId);
    
    let dataCount = 0;
    simulator.start((data: SensorDataInput) => {
      expect(data.device_id).toBe(customDeviceId);
      dataCount++;
      
      if (dataCount >= 3) {
        simulator.stop();
        done();
      }
    });
  });
});

// Helper function to calculate distance between coordinates
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371e3; // Earth's radius in meters
  const φ1 = lat1 * Math.PI / 180;
  const φ2 = lat2 * Math.PI / 180;
  const Δφ = (lat2 - lat1) * Math.PI / 180;
  const Δλ = (lon2 - lon1) * Math.PI / 180;

  const a = Math.sin(Δφ/2) * Math.sin(Δφ/2) +
            Math.cos(φ1) * Math.cos(φ2) *
            Math.sin(Δλ/2) * Math.sin(Δλ/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));

  return R * c;
}