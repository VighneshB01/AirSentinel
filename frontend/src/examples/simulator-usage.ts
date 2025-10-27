/**
 * DataSimulator Usage Examples
 * Shows different ways to use the DataSimulator programmatically
 */

import { DataSimulator } from '../utils/DataSimulator';
import { SensorDataInput } from '../types';

// Example 1: Basic Usage
export function basicSimulatorExample() {
  console.log('🚁 Starting Basic Simulator Example...');
  
  // Create simulator instance
  const simulator = new DataSimulator();
  
  // Set up data handler
  const handleData = (data: SensorDataInput) => {
    console.log('📡 Generated Data:', {
      device: data.device_id,
      location: `${data.latitude.toFixed(6)}, ${data.longitude.toFixed(6)}`,
      co2: `${data.co2_level} PPM`,
      battery: `${data.battery_percent}%`
    });
  };
  
  // Start simulation
  simulator.start(handleData);
  
  // Stop after 30 seconds
  setTimeout(() => {
    simulator.stop();
    console.log('✅ Basic example completed');
  }, 30000);
  
  return simulator;
}

// Example 2: Custom Configuration
export function customConfigExample() {
  console.log('⚙️ Starting Custom Configuration Example...');
  
  // Create simulator with custom settings
  const simulator = new DataSimulator({
    deviceId: 'custom-drone-007',
    frequency: 3,        // 3 seconds between updates
    variation: 25,       // 25% CO₂ variation
    radius: 300,         // 300 meter flight radius
    batteryDrainRate: 2  // 2% battery drain per minute
  });
  
  const handleData = (data: SensorDataInput) => {
    console.log('🎯 Custom Data:', data);
  };
  
  simulator.start(handleData);
  
  // Demonstrate configuration changes
  setTimeout(() => {
    console.log('🔧 Changing frequency to 1 second...');
    simulator.setFrequency(1);
  }, 10000);
  
  setTimeout(() => {
    console.log('🔧 Increasing variation to 40%...');
    simulator.setVariation(40);
  }, 20000);
  
  setTimeout(() => {
    simulator.stop();
    console.log('✅ Custom configuration example completed');
  }, 40000);
  
  return simulator;
}

// Example 3: Scenario Testing
export function scenarioExample() {
  console.log('🎬 Starting Scenario Example...');
  
  const simulator = new DataSimulator();
  
  const handleData = (data: SensorDataInput) => {
    console.log('🎭 Scenario Data:', {
      co2: data.co2_level,
      battery: data.battery_percent,
      location: `${data.latitude.toFixed(4)}, ${data.longitude.toFixed(4)}`
    });
  };
  
  // Run high pollution scenario
  console.log('🏭 Starting HIGH_POLLUTION scenario...');
  simulator.runScenario('HIGH_POLLUTION', handleData);
  
  setTimeout(() => {
    simulator.stop();
    
    // Run battery critical scenario
    console.log('🔋 Starting BATTERY_CRITICAL scenario...');
    simulator.runScenario('BATTERY_CRITICAL', handleData);
    
    setTimeout(() => {
      simulator.stop();
      console.log('✅ Scenario examples completed');
    }, 30000);
  }, 30000);
  
  return simulator;
}

// Example 4: Manual Data Injection
export function manualDataExample() {
  console.log('💉 Starting Manual Data Injection Example...');
  
  const simulator = new DataSimulator();
  
  const handleData = (data: SensorDataInput) => {
    console.log('📥 Data received:', data);
  };
  
  // Set up data handler
  simulator.start(handleData);
  
  // Inject custom data points
  setTimeout(() => {
    console.log('💉 Injecting high CO₂ reading...');
    simulator.injectData({
      latitude: 29.8670,
      longitude: 77.8950,
      co2_level: 850, // High CO₂
      battery_percent: 65
    });
  }, 5000);
  
  setTimeout(() => {
    console.log('💉 Injecting low battery reading...');
    simulator.injectData({
      latitude: 29.8650,
      longitude: 77.8940,
      co2_level: 420,
      battery_percent: 15 // Low battery
    });
  }, 10000);
  
  setTimeout(() => {
    console.log('💉 Injecting garden area reading...');
    simulator.injectData({
      latitude: 29.8640,
      longitude: 77.8930,
      co2_level: 380, // Garden-like CO₂ level
      battery_percent: 90
    });
  }, 15000);
  
  setTimeout(() => {
    simulator.stop();
    console.log('✅ Manual data injection example completed');
  }, 25000);
  
  return simulator;
}

// Example 5: Status Monitoring
export function statusMonitoringExample() {
  console.log('📊 Starting Status Monitoring Example...');
  
  const simulator = new DataSimulator({
    deviceId: 'monitor-drone',
    frequency: 2,
    batteryDrainRate: 3
  });
  
  const handleData = (data: SensorDataInput) => {
    const status = simulator.getStatus();
    console.log('📈 Status Update:', {
      isRunning: status.isRunning,
      battery: status.currentBattery,
      uptime: Math.floor(status.uptime / 1000) + 's',
      dataPoint: {
        co2: data.co2_level,
        location: `${data.latitude.toFixed(4)}, ${data.longitude.toFixed(4)}`
      }
    });
  };
  
  simulator.start(handleData);
  
  // Monitor status every 10 seconds
  const statusInterval = setInterval(() => {
    const status = simulator.getStatus();
    console.log('🔍 Detailed Status:', status);
  }, 10000);
  
  setTimeout(() => {
    clearInterval(statusInterval);
    simulator.stop();
    console.log('✅ Status monitoring example completed');
  }, 45000);
  
  return simulator;
}

// Run all examples function
export function runAllExamples() {
  console.log('🚀 Running all DataSimulator examples...\n');
  
  // Run examples sequentially with delays
  basicSimulatorExample();
  
  setTimeout(() => {
    customConfigExample();
  }, 35000);
  
  setTimeout(() => {
    scenarioExample();
  }, 80000);
  
  setTimeout(() => {
    manualDataExample();
  }, 145000);
  
  setTimeout(() => {
    statusMonitoringExample();
  }, 175000);
  
  setTimeout(() => {
    console.log('🎉 All examples completed!');
  }, 225000);
}

// Quick test function
export function quickTest() {
  console.log('⚡ Quick DataSimulator Test...');
  
  const simulator = new DataSimulator();
  
  simulator.start((data) => {
    console.log('✅ Test Data:', {
      co2: data.co2_level + ' PPM',
      battery: data.battery_percent + '%',
      pos: `${data.latitude.toFixed(4)}, ${data.longitude.toFixed(4)}`
    });
  });
  
  // Stop after 10 seconds
  setTimeout(() => {
    simulator.stop();
    console.log('✅ Quick test completed');
  }, 10000);
  
  return simulator;
}