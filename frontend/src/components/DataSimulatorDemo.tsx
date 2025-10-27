/**
 * DataSimulator Demo Component
 * Demonstrates how to use the DataSimulator in different ways
 */

import React from 'react';
import { SimulationPanel } from './SimulationPanel';

export const DataSimulatorDemo: React.FC = () => {
  return (
    <div className="min-h-screen bg-gray-100 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            🚁 AirSentinel Data Simulator Demo
          </h1>
          <p className="text-gray-600">
            Test and demonstrate drone sensor data simulation with realistic flight paths around IIT Roorkee
          </p>
        </div>

        {/* Instructions */}
        <div className="bg-blue-50 border border-blue-200 rounded-lg p-6 mb-6">
          <h2 className="text-xl font-semibold text-blue-800 mb-3">🎯 How to Use</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
            <div>
              <h3 className="font-medium text-blue-700 mb-2">Quick Start:</h3>
              <ol className="list-decimal list-inside space-y-1 text-blue-600">
                <li>Click "▶️ Start Simulation" to begin</li>
                <li>Watch real-time data generation</li>
                <li>Enable "Auto-save to Firebase" to store data</li>
                <li>Use sliders to adjust parameters</li>
              </ol>
            </div>
            <div>
              <h3 className="font-medium text-blue-700 mb-2">Advanced Features:</h3>
              <ul className="list-disc list-inside space-y-1 text-blue-600">
                <li>Try pre-configured scenarios</li>
                <li>Inject custom data points manually</li>
                <li>Monitor battery drain and flight patterns</li>
                <li>View recent data history</li>
              </ul>
            </div>
          </div>
        </div>

        {/* Main Simulation Panel */}
        <SimulationPanel />

        {/* Additional Information */}
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">📍 Flight Path</h3>
            <p className="text-sm text-gray-600 mb-2">
              Simulates circular flight patterns around IIT Roorkee coordinates:
            </p>
            <div className="text-xs bg-gray-50 rounded p-2">
              <div>📍 Center: 29.8660°N, 77.8946°E</div>
              <div>🔄 Circular motion with configurable radius</div>
              <div>🎯 Location-based CO₂ variations</div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">🌬️ CO₂ Simulation</h3>
            <p className="text-sm text-gray-600 mb-2">
              Realistic CO₂ levels based on area types:
            </p>
            <div className="text-xs space-y-1">
              <div className="flex justify-between">
                <span>🛣️ Roads:</span>
                <span className="font-medium">600-700 PPM</span>
              </div>
              <div className="flex justify-between">
                <span>🌳 Gardens:</span>
                <span className="font-medium">350-400 PPM</span>
              </div>
              <div className="flex justify-between">
                <span>🏢 Buildings:</span>
                <span className="font-medium">450-550 PPM</span>
              </div>
              <div className="flex justify-between">
                <span>🏫 Campus:</span>
                <span className="font-medium">450-530 PPM</span>
              </div>
            </div>
          </div>

          <div className="bg-white rounded-lg shadow p-6">
            <h3 className="text-lg font-semibold text-gray-800 mb-3">🔋 Battery System</h3>
            <p className="text-sm text-gray-600 mb-2">
              Realistic battery drain simulation:
            </p>
            <div className="text-xs space-y-1">
              <div>⏱️ Time-based drain calculation</div>
              <div>📊 Configurable drain rate (0-100%/min)</div>
              <div>🎲 Random variations for realism</div>
              <div>🛡️ Never goes below 0%</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DataSimulatorDemo;