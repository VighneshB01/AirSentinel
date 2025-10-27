/**
 * DataSimulator usage examples
 * Demonstrates how to use the DataSimulator class
 * Requirements: 7.1, 7.2, 7.4
 */

import { DataSimulator } from './DataSimulator';
import { SensorDataInput } from '../types';

// Example 1: Basic simulation usage
function basicSimulationExample() {
  console.log('🚁 Basic Simulation Example');
  
  // Create simulator with default configuration
  const simulator = new DataSimulator();
  
  // Set up data handler
  const handleData = (data: SensorDataInput) => {
    console.log('📡 Received sensor data:', {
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
    console.log('✅ Basic simulation completed');
  }, 30000);
}

// Example 2: Custom configuration
function customConfigurationExample() {
  console.log('⚙️ Custom Configuration Example');
  
  // Create simulator with custom settings
  const simulator = new DataSimulator({
    deviceId: 'custom-drone-007',
    frequency: 3, // 3 seconds between updates
    variation: 20, // 20% CO₂ variation
    radius: 300, // 300 meter flight radius
    batteryDrainRate: 2 // 2% battery drain per minute
  });
  
  const handleData = (data: SensorDataInput) => {
    console.log('🎯 Custom simulation data:', data);
  };
  
  simulator.start(handleData);
  
  // Demonstrate configuration changes
  setTimeout(() => {
    console.log('🔧 Changing frequency to 1 second...');
    simulator.setFrequency(1);
  }, 10000);
  
  setTimeout(() => {
    console.log('🔧 Increasing variation to 30%...');
    simulator.setVariation(30);
  }, 20000);
  
  setTimeout(() => {
    simulator.stop();
    console.log('✅ Custom configuration example completed');
  }, 40000);
}

// Example 3: Pre-configured scenarios
function scenarioExample() {
  console.log('🎬 Scenario Example');
  
  const simulator = new DataSimulator();
  
  const handleData = (data: SensorDataInput) => {
    console.log('🎭 Scenario data:', {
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
}

// Example 4: Manual data injection
function manualDataExample() {
  console.log('💉 Manual Data Injection Example');
  
  const simulator = new DataSimulator();
  
  const handleData = (data: SensorDataInput) => {
    console.log('📥 Injected data received:', data);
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
}

// Example 5: Real-time status monitoring
function statusMonitoringExample() {
  console.log('📊 Status Monitoring Example');
  
  const simulator = new DataSimulator({
    deviceId: 'monitor-drone',
    frequency: 2,
    batteryDrainRate: 3
  });
  
  const handleData = (data: SensorDataInput) => {
    const status = simulator.getStatus();
    console.log('📈 Status update:', {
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
    console.log('🔍 Detailed status:', status);
  }, 10000);
  
  setTimeout(() => {
    clearInterval(statusInterval);
    simulator.stop();
    console.log('✅ Status monitoring example completed');
  }, 45000);
}

// Example 6: Error handling
function errorHandlingExample() {
  console.log('⚠️ Error Handling Example');
  
  const simulator = new DataSimulator();
  
  try {
    // Test invalid configurations
    console.log('Testing invalid frequency...');
    simulator.setFrequency(0); // Should throw error
  } catch (error) {
    console.log('✅ Caught frequency error:', (error as Error).message);
  }
  
  try {
    console.log('Testing invalid variation...');
    simulator.setVariation(60); // Should throw error
  } catch (error) {
    console.log('✅ Caught variation error:', (error as Error).message);
  }
  
  try {
    console.log('Testing invalid radius...');
    simulator.setRadius(2000); // Should throw error
  } catch (error) {
    console.log('✅ Caught radius error:', (error as Error).message);
  }
  
  try {
    console.log('Testing invalid device ID...');
    simulator.setDeviceId('ab'); // Should throw error
  } catch (error) {
    console.log('✅ Caught device ID error:', (error as Error).message);
  }
  
  try {
    console.log('Testing unknown scenario...');
    simulator.runScenario('UNKNOWN_SCENARIO' as any); // Should throw error
  } catch (error) {
    console.log('✅ Caught scenario error:', (error as Error).message);
  }
  
  console.log('✅ Error handling example completed');
}

// Example 7: Integration with Firebase (mock)
function firebaseIntegrationExample() {
  console.log('🔥 Firebase Integration Example (Mock)');
  
  const simulator = new DataSimulator({
    deviceId: 'firebase-drone',
    frequency: 4
  });
  
  // Mock Firebase function
  const mockSaveToFirebase = async (_data: SensorDataInput) => {
    // Simulate network delay
    await new Promise(resolve => setTimeout(resolve, 100));
    
    // Simulate occasional failures
    if (Math.random() < 0.1) {
      throw new Error('Network error');
    }
    
    return `doc_${Date.now()}`;
  };
  
  const handleData = async (data: SensorDataInput) => {
    try {
      const docId = await mockSaveToFirebase(data);
      console.log('✅ Saved to Firebase:', {
        docId,
        device: data.device_id,
        co2: data.co2_level
      });
    } catch (error) {
      console.error('❌ Firebase save failed:', (error as Error).message);
    }
  };
  
  simulator.start(handleData);
  
  setTimeout(() => {
    simulator.stop();
    console.log('✅ Firebase integration example completed');
  }, 30000);
}

// Run all examples (uncomment to test)
function runAllExamples() {
  console.log('🚀 Running all DataSimulator examples...\n');
  
  // Run examples sequentially with delays
  basicSimulationExample();
  
  setTimeout(() => {
    customConfigurationExample();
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
    errorHandlingExample();
  }, 225000);
  
  setTimeout(() => {
    firebaseIntegrationExample();
  }, 230000);
  
  setTimeout(() => {
    console.log('🎉 All examples completed!');
  }, 265000);
}

// Export individual examples for selective testing
export {
  basicSimulationExample,
  customConfigurationExample,
  scenarioExample,
  manualDataExample,
  statusMonitoringExample,
  errorHandlingExample,
  firebaseIntegrationExample,
  runAllExamples
};