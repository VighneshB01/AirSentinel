/**
 * DataSimulator class for generating realistic drone sensor data
 * Implements circular flight paths around IIT Roorkee with location-based CO₂ variations
 */

import { SensorDataInput, Coordinate } from '../types';

// IIT Roorkee coordinates as the center point
const IIT_ROORKEE_CENTER: Coordinate = {
  lat: 29.8660,
  lng: 77.8946
};

// Location types for CO₂ calculation
interface LocationZone {
  type: 'road' | 'garden' | 'building' | 'normal';
  co2Range: [number, number]; // [min, max] PPM
}

// Predefined zones around IIT Roorkee (simplified representation)
const LOCATION_ZONES: Array<{ center: Coordinate; radius: number; zone: LocationZone }> = [
  // Roads (higher CO₂)
  { center: { lat: 29.8670, lng: 77.8950 }, radius: 0.001, zone: { type: 'road', co2Range: [600, 700] } },
  { center: { lat: 29.8650, lng: 77.8940 }, radius: 0.001, zone: { type: 'road', co2Range: [600, 700] } },
  
  // Gardens (lower CO₂)
  { center: { lat: 29.8665, lng: 77.8935 }, radius: 0.0015, zone: { type: 'garden', co2Range: [350, 400] } },
  { center: { lat: 29.8655, lng: 77.8955 }, radius: 0.0015, zone: { type: 'garden', co2Range: [350, 400] } },
  
  // Buildings (moderate CO₂)
  { center: { lat: 29.8660, lng: 77.8946 }, radius: 0.0008, zone: { type: 'building', co2Range: [450, 550] } },
];

export interface SimulationConfig {
  deviceId: string;
  frequency: number;        // Update frequency in seconds (1-60)
  variation: number;        // CO₂ variation percentage (0-50)
  radius: number;           // Flight radius in meters (50-1000)
  batteryDrainRate: number; // Battery drain per minute (0-100)
}

export interface SimulationScenario {
  name: string;
  description: string;
  config: Partial<SimulationConfig>;
  specialBehavior?: 'high_pollution' | 'geofence_breach' | 'battery_critical';
}

export class DataSimulator {
  private isRunning: boolean = false;
  private intervalId: NodeJS.Timeout | null = null;
  private currentAngle: number = 0;
  private currentBattery: number = 100;
  private startTime: number = 0;
  
  private config: SimulationConfig = {
    deviceId: 'sim-drone-001',
    frequency: 10,          // 10 seconds default as requested
    variation: 10,          // 10% variation
    radius: 200,            // 200 meters radius
    batteryDrainRate: 1     // 1% per minute
  };

  private onDataGenerated?: (data: SensorDataInput) => void;

  constructor(config?: Partial<SimulationConfig>) {
    if (config) {
      this.config = { ...this.config, ...config };
    }
  }

  /**
   * Start the simulation with current configuration
   */
  start(onDataCallback?: (data: SensorDataInput) => void): void {
    if (this.isRunning) {
      console.warn('Simulation is already running');
      return;
    }

    if (onDataCallback) {
      this.onDataGenerated = onDataCallback;
    }

    this.isRunning = true;
    this.startTime = Date.now();
    this.currentBattery = Math.max(this.currentBattery, 10); // Ensure minimum battery
    
    console.log(`Starting simulation with ${this.config.frequency}s frequency`);
    
    this.intervalId = setInterval(() => {
      this.generateAndEmitData();
    }, this.config.frequency * 1000);

    // Generate first data point immediately
    this.generateAndEmitData();
  }

  /**
   * Stop the simulation
   */
  stop(): void {
    if (!this.isRunning) {
      console.warn('Simulation is not running');
      return;
    }

    this.isRunning = false;
    
    if (this.intervalId) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
    
    console.log('Simulation stopped');
  }

  /**
   * Set simulation frequency (1-60 seconds)
   */
  setFrequency(seconds: number): void {
    if (seconds < 1 || seconds > 60) {
      throw new Error('Frequency must be between 1 and 60 seconds');
    }
    
    this.config.frequency = seconds;
    
    // Restart simulation with new frequency if running
    if (this.isRunning) {
      this.stop();
      this.start();
    }
  }

  /**
   * Set CO₂ variation percentage (0-50%)
   */
  setVariation(variation: number): void {
    if (variation < 0 || variation > 50) {
      throw new Error('Variation must be between 0 and 50 percent');
    }
    
    this.config.variation = variation;
  }

  /**
   * Set flight radius in meters (50-1000m)
   */
  setRadius(radius: number): void {
    if (radius < 50 || radius > 1000) {
      throw new Error('Radius must be between 50 and 1000 meters');
    }
    
    this.config.radius = radius;
  }

  /**
   * Set battery drain rate (0-100% per minute)
   */
  setBatteryDrainRate(rate: number): void {
    if (rate < 0 || rate > 100) {
      throw new Error('Battery drain rate must be between 0 and 100 percent per minute');
    }
    
    this.config.batteryDrainRate = rate;
  }

  /**
   * Set device ID
   */
  setDeviceId(deviceId: string): void {
    if (!deviceId || deviceId.length < 3) {
      throw new Error('Device ID must be at least 3 characters long');
    }
    
    this.config.deviceId = deviceId;
  }

  /**
   * Get current simulation status
   */
  getStatus(): { 
    isRunning: boolean; 
    config: SimulationConfig; 
    currentBattery: number; 
    uptime: number;
  } {
    return {
      isRunning: this.isRunning,
      config: { ...this.config },
      currentBattery: this.currentBattery,
      uptime: this.isRunning ? Date.now() - this.startTime : 0
    };
  }

  /**
   * Generate circular flight path coordinates
   */
  private generateFlightPath(): Coordinate {
    // Increment angle for circular motion (360 degrees = 2π radians)
    this.currentAngle += (360 / 72); // Complete circle in ~6 minutes at 5s intervals
    if (this.currentAngle >= 360) {
      this.currentAngle = 0;
    }

    const angleRad = (this.currentAngle * Math.PI) / 180;
    
    // Convert radius from meters to degrees (approximately 111km per degree)
    const radiusInDegrees = this.config.radius / 111000;
    
    // Add small random variation to make path more realistic
    const radiusVariation = (Math.random() - 0.5) * 0.0005;
    const actualRadius = radiusInDegrees + radiusVariation;
    
    const lat = IIT_ROORKEE_CENTER.lat + actualRadius * Math.cos(angleRad);
    const lng = IIT_ROORKEE_CENTER.lng + actualRadius * Math.sin(angleRad);
    
    return { lat, lng };
  }

  /**
   * Calculate realistic CO₂ levels based on location
   */
  private calculateCO2Level(coordinate: Coordinate): number {
    let baseCO2 = 450; // Default normal area CO₂
    let co2Range: [number, number] = [450, 530];
    
    // Check if coordinate falls within any predefined zones
    for (const zone of LOCATION_ZONES) {
      const distance = this.calculateDistance(coordinate, zone.center);
      if (distance <= zone.radius) {
        co2Range = zone.zone.co2Range;
        baseCO2 = (co2Range[0] + co2Range[1]) / 2;
        break;
      }
    }
    
    // Apply percentage variation
    const variationAmount = baseCO2 * (this.config.variation / 100);
    const minCO2 = Math.max(baseCO2 - variationAmount, 300);
    const maxCO2 = Math.min(baseCO2 + variationAmount, 1000);
    
    return Math.round(minCO2 + Math.random() * (maxCO2 - minCO2));
  }

  /**
   * Calculate distance between two coordinates (simple Euclidean distance)
   */
  private calculateDistance(coord1: Coordinate, coord2: Coordinate): number {
    const latDiff = coord1.lat - coord2.lat;
    const lngDiff = coord1.lng - coord2.lng;
    return Math.sqrt(latDiff * latDiff + lngDiff * lngDiff);
  }

  /**
   * Update battery level with realistic drain
   */
  private updateBattery(): void {
    // Calculate drain based on time elapsed and drain rate per minute
    const elapsedMinutes = (Date.now() - this.startTime) / (1000 * 60);
    const expectedBattery = 100 - (this.config.batteryDrainRate * elapsedMinutes);
    
    // Add small random variation
    const variation = (Math.random() - 0.5) * 2;
    this.currentBattery = Math.max(0, Math.min(100, expectedBattery + variation));
  }

  /**
   * Generate sensor data and emit to callback
   */
  private generateAndEmitData(): void {
    const coordinate = this.generateFlightPath();
    const co2Level = this.calculateCO2Level(coordinate);
    
    this.updateBattery();
    
    const sensorData: SensorDataInput = {
      device_id: this.config.deviceId,
      latitude: coordinate.lat,
      longitude: coordinate.lng,
      co2_level: co2Level,
      battery_percent: Math.round(this.currentBattery)
    };
    
    // Enhanced logging for better visibility of location and battery changes
    console.log(`🚁 [${this.config.deviceId}] Location Update:`);
    console.log(`   📍 Coordinates: ${coordinate.lat.toFixed(6)}, ${coordinate.lng.toFixed(6)}`);
    console.log(`   🔋 Battery: ${Math.round(this.currentBattery)}%`);
    console.log(`   🌬️ CO₂ Level: ${co2Level} PPM`);
    console.log(`   ⏰ Timestamp: ${new Date().toLocaleTimeString()}`);
    console.log(`   📊 Flight Angle: ${this.currentAngle.toFixed(1)}°`);
    console.log('─'.repeat(50));
    
    if (this.onDataGenerated) {
      this.onDataGenerated(sensorData);
    }
  }

  /**
   * Pre-configured simulation scenarios
   */
  static SCENARIOS = {
    NORMAL_FLIGHT: {
      name: 'Normal Flight',
      description: 'Standard monitoring flight with normal CO₂ levels',
      config: {
        frequency: 5,
        variation: 10,
        radius: 200,
        batteryDrainRate: 1
      }
    },
    HIGH_POLLUTION: {
      name: 'High Pollution Event',
      description: 'Simulates high pollution scenario with elevated CO₂ levels',
      config: {
        frequency: 3,
        variation: 20,
        radius: 150,
        batteryDrainRate: 1.5
      },
      specialBehavior: 'high_pollution'
    },
    GEOFENCE_BREACH: {
      name: 'Geofence Breach',
      description: 'Flight path that intentionally breaches restricted zones',
      config: {
        frequency: 4,
        variation: 15,
        radius: 400,
        batteryDrainRate: 2
      },
      specialBehavior: 'geofence_breach'
    },
    BATTERY_CRITICAL: {
      name: 'Battery Critical',
      description: 'Simulation with rapid battery drain for emergency testing',
      config: {
        frequency: 8,
        variation: 5,
        radius: 100,
        batteryDrainRate: 5
      },
      specialBehavior: 'battery_critical'
    }
  };

  /**
   * Run a pre-configured scenario
   */
  runScenario(scenarioName: keyof typeof DataSimulator.SCENARIOS, onDataCallback?: (data: SensorDataInput) => void): void {
    const scenario = DataSimulator.SCENARIOS[scenarioName];
    
    if (!scenario) {
      throw new Error(`Unknown scenario: ${scenarioName}`);
    }
    
    // Apply scenario configuration
    this.config = { ...this.config, ...scenario.config };
    
    // Apply special behavior modifications
    if (scenario.specialBehavior === 'high_pollution') {
      // Increase base CO₂ levels for all zones
      this.config.variation = 30;
    } else if (scenario.specialBehavior === 'battery_critical') {
      // Start with lower battery
      this.currentBattery = 25;
    }
    
    console.log(`Running scenario: ${scenario.name}`);
    this.start(onDataCallback);
  }

  /**
   * Manually inject sensor data (for testing purposes)
   */
  injectData(data: Partial<SensorDataInput>): SensorDataInput {
    // Use defaults for missing data
    const coordinate = this.generateFlightPath();
    const co2Level = this.calculateCO2Level(coordinate);
    this.updateBattery();
    
    const sensorData: SensorDataInput = {
      device_id: data.device_id || this.config.deviceId,
      latitude: data.latitude !== undefined ? data.latitude : coordinate.lat,
      longitude: data.longitude !== undefined ? data.longitude : coordinate.lng,
      co2_level: data.co2_level !== undefined ? data.co2_level : co2Level,
      battery_percent: data.battery_percent !== undefined ? data.battery_percent : Math.round(this.currentBattery)
    };
    
    console.log('Manually injected data:', sensorData);
    
    if (this.onDataGenerated) {
      this.onDataGenerated(sensorData);
    }
    
    return sensorData;
  }

  /**
   * Reset simulation state
   */
  reset(): void {
    this.stop();
    this.currentAngle = 0;
    this.currentBattery = 100;
    this.startTime = 0;
    this.config = {
      deviceId: 'sim-drone-001',
      frequency: 5,
      variation: 10,
      radius: 200,
      batteryDrainRate: 1
    };
    console.log('Simulation reset to default state');
  }
}

// Export default instance for easy use
export const dataSimulator = new DataSimulator();