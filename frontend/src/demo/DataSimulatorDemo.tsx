/**
 * DataSimulator Demo Component
 * Demonstrates the complete data simulation system
 * Requirements: 7.1, 7.2, 7.4
 */

import React, { useState, useEffect } from 'react';
import { SimulationPanel } from '../components/SimulationPanel';
import { useDataSimulator } from '../hooks/useDataSimulator';
import { SensorDataInput } from '../types';

export const DataSimulatorDemo: React.FC = () => {
  const [savedDataCount, setSavedDataCount] = useState(0);
  const [recentData, setRecentData] = useState<SensorDataInput[]>([]);

  const {
    start,
    stop,
    isRunning,
    runScenario,
    injectData,
    lastGeneratedData,
    generatedDataHistory,
    status,
    error
  } = useDataSimulator({
    deviceId: 'demo-drone-001',
    frequency: 3,
    variation: 15
  });

  // Update recent data when new data is generated
  useEffect(() => {
    if (lastGeneratedData) {
      setRecentData(prev => [lastGeneratedData, ...prev.slice(0, 9)]);
    }
  }, [lastGeneratedData]);

  const handleStartDemo = () => {
    console.log('🚀 Starting DataSimulator demo...');
    start(true); // Auto-save enabled
  };

  const handleStopDemo = () => {
    console.log('🛑 Stopping DataSimulator demo...');
    stop();
  };

  const handleRunHighPollutionScenario = () => {
    console.log('🏭 Running high pollution scenario...');
    runScenario('HIGH_POLLUTION', true);
  };

  const handleRunBatteryCriticalScenario = () => {
    console.log('🔋 Running battery critical scenario...');
    runScenario('BATTERY_CRITICAL', true);
  };

  const handleInjectCustomData = () => {
    console.log('💉 Injecting custom high CO₂ data...');
    injectData({
      latitude: 29.8670,
      longitude: 77.8950,
      co2_level: 850, // High pollution
      battery_percent: 45
    }, true);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-gray-800 mb-4">
            🚁 AirSentinel Data Simulator Demo
          </h1>
          <p className="text-lg text-gray-600 max-w-3xl mx-auto">
            This demo showcases the complete data simulation system for AirSentinel. 
            The simulator generates realistic drone sensor data with circular flight paths 
            around IIT Roorkee, varying CO₂ levels based on location types, and battery drain simulation.
          </p>
        </div>

        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
            <h3 className="text-red-800 font-semibold">Error</h3>
            <p className="text-red-700">{error}</p>
          </div>
        )}

        {/* Quick Actions */}
        <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
          <h2 className="text-2xl font-bold text-gray-800 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <button
              onClick={handleStartDemo}
              disabled={isRunning}
              className="px-4 py-3 bg-green-500 hover:bg-green-600 disabled:bg-gray-400 text-white rounded-lg font-medium transition-colors"
            >
              ▶️ Start Normal Simulation
            </button>
            
            <button
              onClick={handleStopDemo}
              disabled={!isRunning}
              className="px-4 py-3 bg-red-500 hover:bg-red-600 disabled:bg-gray-400 text-white rounded-lg font-medium transition-colors"
            >
              🛑 Stop Simulation
            </button>
            
            <button
              onClick={handleRunHighPollutionScenario}
              disabled={isRunning}
              className="px-4 py-3 bg-orange-500 hover:bg-orange-600 disabled:bg-gray-400 text-white rounded-lg font-medium transition-colors"
            >
              🏭 High Pollution Scenario
            </button>
            
            <button
              onClick={handleRunBatteryCriticalScenario}
              disabled={isRunning}
              className="px-4 py-3 bg-yellow-500 hover:bg-yellow-600 disabled:bg-gray-400 text-white rounded-lg font-medium transition-colors"
            >
              🔋 Battery Critical Scenario
            </button>
          </div>
          
          <div className="mt-4 pt-4 border-t border-gray-200">
            <button
              onClick={handleInjectCustomData}
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg font-medium transition-colors"
            >
              💉 Inject High CO₂ Data Point
            </button>
          </div>
        </div>

        {/* Status Overview */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Simulation Status</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Status:</span>
                <span className={`font-medium ${isRunning ? 'text-green-600' : 'text-gray-500'}`}>
                  {isRunning ? '🟢 Running' : '🔴 Stopped'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Device ID:</span>
                <span className="font-medium text-gray-800">{status.config.deviceId}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Frequency:</span>
                <span className="font-medium text-gray-800">{status.config.frequency}s</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Flight Radius:</span>
                <span className="font-medium text-gray-800">{status.config.radius}m</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Current Metrics</h3>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-gray-600">Battery:</span>
                <span className={`font-medium ${
                  status.currentBattery > 50 ? 'text-green-600' : 
                  status.currentBattery > 20 ? 'text-yellow-600' : 'text-red-600'
                }`}>
                  🔋 {status.currentBattery}%
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Uptime:</span>
                <span className="font-medium text-gray-800">
                  ⏱️ {Math.floor(status.uptime / 1000)}s
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">Data Points:</span>
                <span className="font-medium text-gray-800">
                  📊 {generatedDataHistory.length}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">CO₂ Variation:</span>
                <span className="font-medium text-gray-800">{status.config.variation}%</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow-lg p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">Last Reading</h3>
            {lastGeneratedData ? (
              <div className="space-y-2">
                <div className="flex justify-between">
                  <span className="text-gray-600">Location:</span>
                  <span className="font-medium text-gray-800 text-sm">
                    📍 {lastGeneratedData.latitude.toFixed(4)}, {lastGeneratedData.longitude.toFixed(4)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">CO₂ Level:</span>
                  <span className={`font-medium ${
                    lastGeneratedData.co2_level > 600 ? 'text-red-600' : 
                    lastGeneratedData.co2_level > 400 ? 'text-yellow-600' : 'text-green-600'
                  }`}>
                    🌬️ {lastGeneratedData.co2_level} PPM
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">Battery:</span>
                  <span className={`font-medium ${
                    lastGeneratedData.battery_percent > 50 ? 'text-green-600' : 
                    lastGeneratedData.battery_percent > 20 ? 'text-yellow-600' : 'text-red-600'
                  }`}>
                    🔋 {lastGeneratedData.battery_percent}%
                  </span>
                </div>
              </div>
            ) : (
              <p className="text-gray-500 text-center">No data generated yet</p>
            )}
          </div>
        </div>

        {/* Recent Data History */}
        {recentData.length > 0 && (
          <div className="bg-white rounded-lg shadow-lg p-6 mb-8">
            <h3 className="text-lg font-semibold text-gray-800 mb-4">Recent Data Points</h3>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="border-b border-gray-200">
                    <th className="text-left py-2 px-3">Device ID</th>
                    <th className="text-left py-2 px-3">Latitude</th>
                    <th className="text-left py-2 px-3">Longitude</th>
                    <th className="text-left py-2 px-3">CO₂ (PPM)</th>
                    <th className="text-left py-2 px-3">Battery (%)</th>
                  </tr>
                </thead>
                <tbody>
                  {recentData.slice(0, 5).map((data, index) => (
                    <tr key={index} className="border-b border-gray-100">
                      <td className="py-2 px-3 font-medium">{data.device_id}</td>
                      <td className="py-2 px-3">{data.latitude.toFixed(6)}</td>
                      <td className="py-2 px-3">{data.longitude.toFixed(6)}</td>
                      <td className={`py-2 px-3 font-medium ${
                        data.co2_level > 600 ? 'text-red-600' : 
                        data.co2_level > 400 ? 'text-yellow-600' : 'text-green-600'
                      }`}>
                        {data.co2_level}
                      </td>
                      <td className={`py-2 px-3 font-medium ${
                        data.battery_percent > 50 ? 'text-green-600' : 
                        data.battery_percent > 20 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {data.battery_percent}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Full Simulation Panel */}
        <SimulationPanel className="mb-8" />

        {/* Feature Highlights */}
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h3 className="text-lg font-semibold text-gray-800 mb-4">✨ DataSimulator Features</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="p-4 bg-blue-50 rounded-lg">
              <h4 className="font-semibold text-blue-800 mb-2">🔄 Circular Flight Paths</h4>
              <p className="text-blue-700 text-sm">
                Generates realistic circular flight patterns around IIT Roorkee coordinates with configurable radius.
              </p>
            </div>
            
            <div className="p-4 bg-green-50 rounded-lg">
              <h4 className="font-semibold text-green-800 mb-2">🌍 Location-Based CO₂</h4>
              <p className="text-green-700 text-sm">
                Simulates realistic CO₂ levels: roads (600-700 PPM), gardens (350-400 PPM), normal areas (450-530 PPM).
              </p>
            </div>
            
            <div className="p-4 bg-yellow-50 rounded-lg">
              <h4 className="font-semibold text-yellow-800 mb-2">🔋 Battery Simulation</h4>
              <p className="text-yellow-700 text-sm">
                Realistic battery drain simulation with configurable drain rates and time-based depletion.
              </p>
            </div>
            
            <div className="p-4 bg-purple-50 rounded-lg">
              <h4 className="font-semibold text-purple-800 mb-2">🎬 Pre-configured Scenarios</h4>
              <p className="text-purple-700 text-sm">
                Built-in scenarios: Normal Flight, High Pollution, Geofence Breach, Battery Critical.
              </p>
            </div>
            
            <div className="p-4 bg-red-50 rounded-lg">
              <h4 className="font-semibold text-red-800 mb-2">💉 Manual Data Injection</h4>
              <p className="text-red-700 text-sm">
                Inject custom sensor readings with form validation for testing specific scenarios.
              </p>
            </div>
            
            <div className="p-4 bg-indigo-50 rounded-lg">
              <h4 className="font-semibold text-indigo-800 mb-2">⚙️ Configurable Parameters</h4>
              <p className="text-indigo-700 text-sm">
                Adjust frequency, CO₂ variation, flight radius, and battery drain rate in real-time.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};