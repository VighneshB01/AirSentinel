/**
 * Tests for DataSimulator class
 * Verifies simulation functionality and data generation
 */

import { describe, test, expect, beforeEach, afterEach, vi } from 'vitest';
import { DataSimulator } from '../DataSimulator';
import { SensorDataInput } from '../../types';

describe('DataSimulator', () => {
  let simulator: DataSimulator;
  let mockDataCallback: ReturnType<typeof vi.fn>;

  beforeEach(() => {
    simulator = new DataSimulator();
    mockDataCallback = vi.fn();
  });

  afterEach(() => {
    if (simulator.getStatus().isRunning) {
      simulator.stop();
    }
  });

  describe('Configuration', () => {
    test('should initialize with default configuration', () => {
      const status = simulator.getStatus();
      expect(status.config.deviceId).toBe('sim-drone-001');
      expect(status.config.frequency).toBe(5);
      expect(status.config.variation).toBe(10);
      expect(status.config.radius).toBe(200);
      expect(status.config.batteryDrainRate).toBe(1);
    });

    test('should accept custom configuration', () => {
      const customSimulator = new DataSimulator({
        deviceId: 'custom-drone',
        frequency: 3,
        variation: 15,
        radius: 300
      });

      const status = customSimulator.getStatus();
      expect(status.config.deviceId).toBe('custom-drone');
      expect(status.config.frequency).toBe(3);
      expect(status.config.variation).toBe(15);
      expect(status.config.radius).toBe(300);
    });

    test('should update frequency', () => {
      simulator.setFrequency(8);
      expect(simulator.getStatus().config.frequency).toBe(8);
    });

    test('should validate frequency range', () => {
      expect(() => simulator.setFrequency(0)).toThrow('Frequency must be between 1 and 60 seconds');
      expect(() => simulator.setFrequency(61)).toThrow('Frequency must be between 1 and 60 seconds');
    });

    test('should update variation', () => {
      simulator.setVariation(25);
      expect(simulator.getStatus().config.variation).toBe(25);
    });

    test('should validate variation range', () => {
      expect(() => simulator.setVariation(-1)).toThrow('Variation must be between 0 and 50 percent');
      expect(() => simulator.setVariation(51)).toThrow('Variation must be between 0 and 50 percent');
    });

    test('should update radius', () => {
      simulator.setRadius(500);
      expect(simulator.getStatus().config.radius).toBe(500);
    });

    test('should validate radius range', () => {
      expect(() => simulator.setRadius(49)).toThrow('Radius must be between 50 and 1000 meters');
      expect(() => simulator.setRadius(1001)).toThrow('Radius must be between 50 and 1000 meters');
    });

    test('should update device ID', () => {
      simulator.setDeviceId('new-drone-id');
      expect(simulator.getStatus().config.deviceId).toBe('new-drone-id');
    });

    test('should validate device ID', () => {
      expect(() => simulator.setDeviceId('')).toThrow('Device ID must be at least 3 characters long');
      expect(() => simulator.setDeviceId('ab')).toThrow('Device ID must be at least 3 characters long');
    });
  });

  describe('Simulation Control', () => {
    test('should start simulation', () => {
      simulator.start(mockDataCallback);
      expect(simulator.getStatus().isRunning).toBe(true);
    });

    test('should stop simulation', () => {
      simulator.start(mockDataCallback);
      simulator.stop();
      expect(simulator.getStatus().isRunning).toBe(false);
    });

    test('should not start if already running', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      
      simulator.start(mockDataCallback);
      simulator.start(mockDataCallback);
      
      expect(consoleSpy).toHaveBeenCalledWith('Simulation is already running');
      consoleSpy.mockRestore();
    });

    test('should not stop if not running', () => {
      const consoleSpy = vi.spyOn(console, 'warn').mockImplementation(() => {});
      
      simulator.stop();
      
      expect(consoleSpy).toHaveBeenCalledWith('Simulation is not running');
      consoleSpy.mockRestore();
    });
  });

  describe('Data Generation', () => {
    test('should generate valid sensor data', async () => {
      return new Promise<void>((resolve) => {
        simulator.start((data: SensorDataInput) => {
          expect(data.device_id).toBe('sim-drone-001');
          expect(typeof data.latitude).toBe('number');
          expect(typeof data.longitude).toBe('number');
          expect(typeof data.co2_level).toBe('number');
          expect(typeof data.battery_percent).toBe('number');
          
          // Validate coordinate ranges
          expect(data.latitude).toBeGreaterThanOrEqual(-90);
          expect(data.latitude).toBeLessThanOrEqual(90);
          expect(data.longitude).toBeGreaterThanOrEqual(-180);
          expect(data.longitude).toBeLessThanOrEqual(180);
          
          // Validate CO₂ range
          expect(data.co2_level).toBeGreaterThanOrEqual(300);
          expect(data.co2_level).toBeLessThanOrEqual(1000);
          
          // Validate battery range
          expect(data.battery_percent).toBeGreaterThanOrEqual(0);
          expect(data.battery_percent).toBeLessThanOrEqual(100);
          
          simulator.stop();
          resolve();
        });
      });
    });

    test('should generate data around IIT Roorkee coordinates', async () => {
      return new Promise<void>((resolve) => {
        simulator.start((data: SensorDataInput) => {
          // Should be within reasonable distance of IIT Roorkee
          expect(data.latitude).toBeCloseTo(29.8660, 1);
          expect(data.longitude).toBeCloseTo(77.8946, 1);
          
          simulator.stop();
          resolve();
        });
      });
    });

    test('should vary CO₂ levels based on configuration', (done) => {
      simulator.setVariation(0); // No variation
      const co2Values: number[] = [];
      
      simulator.start((data: SensorDataInput) => {
        co2Values.push(data.co2_level);
        
        if (co2Values.length >= 3) {
          // With 0% variation, values should be more consistent
          const variance = Math.max(...co2Values) - Math.min(...co2Values);
          expect(variance).toBeLessThan(100); // Should have low variance
          
          simulator.stop();
          done();
        }
      });
    });
  });

  describe('Manual Data Injection', () => {
    test('should inject custom data', () => {
      const customData = {
        latitude: 30.0,
        longitude: 78.0,
        co2_level: 600,
        battery_percent: 75
      };

      const injectedData = simulator.injectData(customData);
      
      expect(injectedData.latitude).toBe(30.0);
      expect(injectedData.longitude).toBe(78.0);
      expect(injectedData.co2_level).toBe(600);
      expect(injectedData.battery_percent).toBe(75);
      expect(injectedData.device_id).toBe('sim-drone-001');
    });

    test('should use defaults for missing data', () => {
      const partialData = {
        co2_level: 800
      };

      const injectedData = simulator.injectData(partialData);
      
      expect(injectedData.co2_level).toBe(800);
      expect(injectedData.device_id).toBe('sim-drone-001');
      expect(typeof injectedData.latitude).toBe('number');
      expect(typeof injectedData.longitude).toBe('number');
      expect(typeof injectedData.battery_percent).toBe('number');
    });
  });

  describe('Scenarios', () => {
    test('should have predefined scenarios', () => {
      expect(DataSimulator.SCENARIOS.NORMAL_FLIGHT).toBeDefined();
      expect(DataSimulator.SCENARIOS.HIGH_POLLUTION).toBeDefined();
      expect(DataSimulator.SCENARIOS.GEOFENCE_BREACH).toBeDefined();
      expect(DataSimulator.SCENARIOS.BATTERY_CRITICAL).toBeDefined();
    });

    test('should run normal flight scenario', () => {
      simulator.runScenario('NORMAL_FLIGHT', mockDataCallback);
      expect(simulator.getStatus().isRunning).toBe(true);
      
      const config = simulator.getStatus().config;
      expect(config.frequency).toBe(5);
      expect(config.variation).toBe(10);
      expect(config.radius).toBe(200);
    });

    test('should run high pollution scenario', () => {
      simulator.runScenario('HIGH_POLLUTION', mockDataCallback);
      expect(simulator.getStatus().isRunning).toBe(true);
      
      const config = simulator.getStatus().config;
      expect(config.frequency).toBe(3);
      expect(config.variation).toBe(30); // Modified by special behavior
      expect(config.radius).toBe(150);
    });

    test('should throw error for unknown scenario', () => {
      expect(() => {
        simulator.runScenario('UNKNOWN_SCENARIO' as any, mockDataCallback);
      }).toThrow('Unknown scenario: UNKNOWN_SCENARIO');
    });
  });

  describe('Battery Simulation', () => {
    test('should drain battery over time', (done) => {
      simulator = new DataSimulator({ batteryDrainRate: 60 }); // 60% per minute for fast testing
      
      let initialBattery: number;
      let callCount = 0;
      
      simulator.start((data: SensorDataInput) => {
        if (callCount === 0) {
          initialBattery = data.battery_percent;
        } else if (callCount === 1) {
          // After some time, battery should be lower
          expect(data.battery_percent).toBeLessThan(initialBattery);
          simulator.stop();
          done();
        }
        callCount++;
      });
    });

    test('should not go below 0% battery', () => {
      simulator = new DataSimulator({ batteryDrainRate: 1000 }); // Very high drain rate
      
      // Simulate time passage
      const injectedData = simulator.injectData({});
      expect(injectedData.battery_percent).toBeGreaterThanOrEqual(0);
    });
  });
});