/**
 * SimulationPanel component for AirSentinel
 * Provides UI controls for the DataSimulator
 * Requirements: 7.3, 7.4, 7.5
 */

import React, { useState } from 'react';
import { useDataSimulator } from '../hooks/useDataSimulator';
import { SensorDataInput } from '../types';
import { DataSimulator } from '../utils/DataSimulator';

interface SimulationPanelProps {
  className?: string;
}

export const SimulationPanel: React.FC<SimulationPanelProps> = ({ className = '' }) => {
  const {
    start,
    stop,
    isRunning,
    setFrequency,
    setVariation,
    setRadius,
    setDeviceId,
    runScenario,
    availableScenarios,
    injectData,
    status,
    lastGeneratedData,
    generatedDataHistory,
    error,
    clearError
  } = useDataSimulator();

  const [autoSave, setAutoSave] = useState(false);
  const [manualData, setManualData] = useState<Partial<SensorDataInput>>({
    latitude: 29.8660,
    longitude: 77.8946,
    co2_level: 450,
    battery_percent: 85
  });

  // Countdown timer for next update
  const [nextUpdateIn, setNextUpdateIn] = useState(0);
  
  // Track coordinate changes for animation
  const [coordinatesChanged, setCoordinatesChanged] = useState(false);
  const prevCoordinatesRef = React.useRef<{lat: number, lng: number} | null>(null);

  // Mobile detection
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);

  React.useEffect(() => {
    const checkScreenSize = () => {
      setIsMobile(window.innerWidth < 768);
      setIsTablet(window.innerWidth >= 768 && window.innerWidth < 1024);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Update countdown timer
  React.useEffect(() => {
    if (!isRunning) {
      setNextUpdateIn(0);
      return;
    }

    const startTime = Date.now() - status.uptime;
    const interval = setInterval(() => {
      const elapsed = (Date.now() - startTime) / 1000;
      const nextUpdate = status.config.frequency - (elapsed % status.config.frequency);
      setNextUpdateIn(Math.ceil(nextUpdate));
    }, 100);

    return () => clearInterval(interval);
  }, [isRunning, status.config.frequency, status.uptime, generatedDataHistory.length]);

  // Track coordinate changes for visual feedback
  React.useEffect(() => {
    if (lastGeneratedData) {
      const currentCoords = {
        lat: lastGeneratedData.latitude,
        lng: lastGeneratedData.longitude
      };
      
      if (prevCoordinatesRef.current) {
        const hasChanged = 
          Math.abs(prevCoordinatesRef.current.lat - currentCoords.lat) > 0.000001 ||
          Math.abs(prevCoordinatesRef.current.lng - currentCoords.lng) > 0.000001;
        
        if (hasChanged) {
          setCoordinatesChanged(true);
          setTimeout(() => setCoordinatesChanged(false), 1000);
        }
      }
      
      prevCoordinatesRef.current = currentCoords;
    }
  }, [lastGeneratedData]);

  const handleStartStop = () => {
    if (isRunning) {
      stop();
    } else {
      start(autoSave);
    }
  };

  const handleRunScenario = (scenarioName: keyof typeof DataSimulator.SCENARIOS) => {
    runScenario(scenarioName, autoSave);
  };

  const handleInjectData = () => {
    injectData(manualData, autoSave);
  };

  const handleManualDataChange = (field: keyof SensorDataInput, value: string | number) => {
    setManualData(prev => ({
      ...prev,
      [field]: typeof value === 'string' ? parseFloat(value) || 0 : value
    }));
  };

  return (
    <div className={`bg-gradient-to-br from-slate-800 to-slate-900 rounded-2xl shadow-xl p-8 border border-slate-700 ${className}`}>
      <div className="flex items-center justify-between mb-8">
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">
            🚁 Drone Simulation Control
          </h2>
          <p className="text-slate-300 mt-2">Real-time location tracking with 10-second updates</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className={`w-4 h-4 rounded-full ${isRunning ? 'bg-green-500 animate-pulse' : 'bg-slate-500'} shadow-lg`}></div>
          <span className={`text-sm font-semibold px-3 py-1 rounded-full ${
            isRunning ? 'bg-green-900 text-green-300 border border-green-600' : 'bg-slate-700 text-slate-300 border border-slate-600'
          }`}>
            {isRunning ? '🟢 Active' : '⚪ Stopped'}
          </span>
        </div>
      </div>

      {error && (
        <div className="bg-red-900/20 border border-red-600/30 rounded-xl p-4 mb-6 shadow-sm backdrop-blur-sm">
          <div className="flex justify-between items-center">
            <p className="text-red-300 font-medium">⚠️ {error}</p>
            <button
              onClick={clearError}
              className="text-red-400 hover:text-red-200 font-bold text-lg transition-colors"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Mobile-Optimized Simulation Controls */}
      <div className={`grid gap-${isMobile ? '4' : '8'} mb-${isMobile ? '6' : '8'} ${
        isMobile ? 'grid-cols-1' : isTablet ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1 lg:grid-cols-3'
      }`}>
        {/* Basic Controls */}
        <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-slate-600">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center">
            🎮 <span className="ml-2">Controls</span>
          </h3>
          
          <div className="space-y-4">
            <button
              onClick={handleStartStop}
              className={`w-full px-6 py-4 rounded-xl font-bold text-lg transition-all duration-300 shadow-lg ${
                isRunning
                  ? 'bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white transform hover:scale-105'
                  : 'bg-gradient-to-r from-green-500 to-green-600 hover:from-green-600 hover:to-green-700 text-white transform hover:scale-105'
              }`}
            >
              {isRunning ? '🛑 Stop Simulation' : '▶️ Start Simulation'}
            </button>
            
            <label className="flex items-center space-x-3 bg-slate-700/50 p-3 rounded-lg border border-slate-600">
              <input
                type="checkbox"
                checked={autoSave}
                onChange={(e) => setAutoSave(e.target.checked)}
                className="w-4 h-4 text-blue-400 bg-slate-700 border-slate-500 rounded focus:ring-blue-500 focus:ring-2"
              />
              <span className="text-sm font-medium text-slate-300">💾 Auto-save to Firebase</span>
            </label>
          </div>

          <div className="space-y-6 mt-6">
            <div>
              <label className="block text-sm font-bold text-slate-300 mb-2">
                🏷️ Device ID
              </label>
              <input
                type="text"
                value={status.config.deviceId}
                onChange={(e) => setDeviceId(e.target.value)}
                className="w-full px-4 py-3 bg-slate-700 border-2 border-slate-600 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder-slate-400"
                placeholder="sim-drone-001"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-300 mb-3">
                📡 Update Frequency: {status.config.frequency}s
                {status.config.frequency === 10 && (
                  <span className="ml-2 text-xs bg-green-900 text-green-300 px-3 py-1 rounded-full font-bold border border-green-600">
                    ✓ Optimal
                  </span>
                )}
              </label>
              <input
                type="range"
                min="5"
                max="30"
                step="5"
                value={status.config.frequency}
                onChange={(e) => setFrequency(parseInt(e.target.value))}
                className="w-full h-3 bg-slate-600 rounded-lg appearance-none cursor-pointer slider-dark"
              />
              <div className="flex justify-between text-xs text-slate-400 mt-2 font-medium">
                <span>5s (Fast)</span>
                <span>10s (Recommended)</span>
                <span>30s (Slow)</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-300 mb-3">
                🌬️ CO₂ Variation: {status.config.variation}%
              </label>
              <input
                type="range"
                min="0"
                max="50"
                value={status.config.variation}
                onChange={(e) => setVariation(parseInt(e.target.value))}
                className="w-full h-3 bg-slate-600 rounded-lg appearance-none cursor-pointer slider-dark"
              />
            </div>

            <div>
              <label className="block text-sm font-bold text-slate-300 mb-3">
                📏 Flight Radius: {status.config.radius}m
              </label>
              <input
                type="range"
                min="50"
                max="1000"
                step="50"
                value={status.config.radius}
                onChange={(e) => setRadius(parseInt(e.target.value))}
                className="w-full h-3 bg-slate-600 rounded-lg appearance-none cursor-pointer slider-dark"
              />
            </div>
          </div>
        </div>

        {/* Live Location Display */}
        <div className="lg:col-span-2 bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-slate-600">
          <h3 className="text-xl font-bold text-white mb-6 flex items-center">
            📍 <span className="ml-2">Live Location Tracking</span>
          </h3>
          
          {isRunning && (
            <div className="bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-xl p-4 mb-6 shadow-lg">
              <div className="flex justify-between items-center">
                <span className="text-lg font-bold">⏱️ Next Update In:</span>
                <span className="text-3xl font-bold animate-pulse">
                  {nextUpdateIn}s
                </span>
              </div>
            </div>
          )}

          {lastGeneratedData ? (
            <div className="space-y-4">
              {/* Current Coordinates - Large Display */}
              <div className="bg-gradient-to-br from-emerald-900/30 to-blue-900/30 rounded-xl p-6 border-2 border-emerald-600/50 coordinate-display backdrop-blur-sm">
                <h4 className="text-lg font-bold text-emerald-300 mb-4 flex items-center">
                  🌍 Current GPS Coordinates
                  {isRunning && (
                    <span className="ml-3 px-2 py-1 bg-emerald-500 text-white text-xs rounded-full animate-pulse">
                      LIVE
                    </span>
                  )}
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className={`bg-slate-700/50 backdrop-blur-sm rounded-lg p-4 shadow-sm coordinate-display transition-all duration-500 border border-slate-600 ${
                    coordinatesChanged ? 'updating ring-2 ring-emerald-400 bg-emerald-900/20' : ''
                  }`}>
                    <div className="text-sm text-slate-300 font-medium">📍 Latitude</div>
                    <div className="text-3xl font-bold text-emerald-400 font-mono tracking-wider">
                      {lastGeneratedData.latitude.toFixed(6)}°N
                    </div>
                  </div>
                  <div className={`bg-slate-700/50 backdrop-blur-sm rounded-lg p-4 shadow-sm coordinate-display transition-all duration-500 border border-slate-600 ${
                    coordinatesChanged ? 'updating ring-2 ring-emerald-400 bg-emerald-900/20' : ''
                  }`}>
                    <div className="text-sm text-slate-300 font-medium">📍 Longitude</div>
                    <div className="text-3xl font-bold text-emerald-400 font-mono tracking-wider">
                      {lastGeneratedData.longitude.toFixed(6)}°E
                    </div>
                  </div>
                </div>
                <div className="mt-4 text-center">
                  <div className="text-xs text-slate-400 font-medium">
                    📡 Updates every {status.config.frequency} seconds
                  </div>
                </div>
              </div>

              {/* Status Indicators */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-gradient-to-br from-green-900/30 to-green-800/30 rounded-xl p-4 border border-green-600/50 backdrop-blur-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-green-300 font-medium">🔋 Battery Level</div>
                      <div className="text-2xl font-bold text-green-400">
                        {lastGeneratedData.battery_percent}%
                      </div>
                    </div>
                    <div className={`w-12 h-12 rounded-full flex items-center justify-center text-2xl ${
                      lastGeneratedData.battery_percent > 50 ? 'bg-green-500' : 
                      lastGeneratedData.battery_percent > 20 ? 'bg-yellow-500' : 'bg-red-500'
                    }`}>
                      🔋
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-orange-900/30 to-orange-800/30 rounded-xl p-4 border border-orange-600/50 backdrop-blur-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-orange-300 font-medium">🌬️ CO₂ Level</div>
                      <div className="text-2xl font-bold text-orange-400">
                        {lastGeneratedData.co2_level} PPM
                      </div>
                    </div>
                    <div className="w-12 h-12 bg-orange-500 rounded-full flex items-center justify-center text-2xl">
                      🌬️
                    </div>
                  </div>
                </div>

                <div className="bg-gradient-to-br from-blue-900/30 to-blue-800/30 rounded-xl p-4 border border-blue-600/50 backdrop-blur-sm">
                  <div className="flex items-center justify-between">
                    <div>
                      <div className="text-sm text-blue-300 font-medium">⏰ Last Update</div>
                      <div className="text-lg font-bold text-blue-400">
                        {new Date().toLocaleTimeString()}
                      </div>
                    </div>
                    <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-2xl">
                      ⏰
                    </div>
                  </div>
                </div>
              </div>

              {/* System Status */}
              <div className="bg-slate-700/30 backdrop-blur-sm rounded-xl p-4 border border-slate-600">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                  <div className="flex justify-between">
                    <span className="text-slate-400">Uptime:</span>
                    <span className="font-bold text-slate-200">{Math.floor(status.uptime / 1000)}s</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Updates:</span>
                    <span className="font-bold text-slate-200">{generatedDataHistory.length}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Frequency:</span>
                    <span className="font-bold text-slate-200">{status.config.frequency}s</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-400">Device:</span>
                    <span className="font-bold text-slate-200">{status.config.deviceId}</span>
                  </div>
                </div>
              </div>
            </div>
          ) : (
            <div className="text-center py-12">
              <div className="text-6xl mb-4">🚁</div>
              <h4 className="text-xl font-bold text-slate-300 mb-2">No Data Yet</h4>
              <p className="text-slate-400">Start the simulation to see live location updates</p>
            </div>
          )}
        </div>
      </div>

      {/* Pre-configured Scenarios */}
      <div className="mb-8">
        <h3 className="text-2xl font-bold text-white mb-6 flex items-center">
          🎬 <span className="ml-2">Quick Scenarios</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          {Object.entries(availableScenarios).map(([key, scenario]) => (
            <button
              key={key}
              onClick={() => handleRunScenario(key as keyof typeof DataSimulator.SCENARIOS)}
              disabled={isRunning}
              className="p-4 text-left bg-slate-800/50 backdrop-blur-sm border-2 border-slate-600 rounded-xl hover:border-blue-400 hover:shadow-lg hover:bg-slate-700/50 transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105"
            >
              <div className="font-bold text-white mb-2">{scenario.name}</div>
              <div className="text-sm text-slate-300">{scenario.description}</div>
            </button>
          ))}
        </div>
      </div>

      {/* Manual Data Injection */}
      <div className="bg-slate-800/50 backdrop-blur-sm rounded-xl p-6 shadow-lg border border-slate-600">
        <h3 className="text-2xl font-bold text-white mb-6 flex items-center">
          💉 <span className="ml-2">Manual Data Injection</span>
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
          <div>
            <label className="block text-sm font-bold text-slate-300 mb-2">
              📍 Latitude
            </label>
            <input
              type="number"
              step="0.000001"
              value={manualData.latitude || ''}
              onChange={(e) => handleManualDataChange('latitude', e.target.value)}
              className="w-full px-4 py-3 bg-slate-700 border-2 border-slate-600 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder-slate-400"
            />
          </div>
          
          <div>
            <label className="block text-sm font-bold text-slate-300 mb-2">
              📍 Longitude
            </label>
            <input
              type="number"
              step="0.000001"
              value={manualData.longitude || ''}
              onChange={(e) => handleManualDataChange('longitude', e.target.value)}
              className="w-full px-4 py-3 bg-slate-700 border-2 border-slate-600 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder-slate-400"
            />
          </div>
          
          <div>
            <label className="block text-sm font-bold text-slate-300 mb-2">
              🌬️ CO₂ Level (PPM)
            </label>
            <input
              type="number"
              min="0"
              max="2000"
              value={manualData.co2_level || ''}
              onChange={(e) => handleManualDataChange('co2_level', e.target.value)}
              className="w-full px-4 py-3 bg-slate-700 border-2 border-slate-600 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder-slate-400"
            />
          </div>
          
          <div>
            <label className="block text-sm font-bold text-slate-300 mb-2">
              🔋 Battery (%)
            </label>
            <input
              type="number"
              min="0"
              max="100"
              value={manualData.battery_percent || ''}
              onChange={(e) => handleManualDataChange('battery_percent', e.target.value)}
              className="w-full px-4 py-3 bg-slate-700 border-2 border-slate-600 text-white rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all placeholder-slate-400"
            />
          </div>
        </div>
        
        <button
          onClick={handleInjectData}
          className="px-6 py-3 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white rounded-xl font-bold transition-all duration-300 transform hover:scale-105 shadow-lg"
        >
          💉 Inject Custom Data
        </button>
      </div>

      {/* Recent Data History */}
      {generatedDataHistory.length > 0 && (
        <div className="mt-8">
          <h3 className="text-2xl font-bold text-slate-800 mb-6 flex items-center">
            📊 <span className="ml-2">Location History</span>
          </h3>
          <div className="bg-white rounded-xl p-6 shadow-lg border border-slate-200 max-h-80 overflow-y-auto">
            <div className="space-y-4">
              {generatedDataHistory.slice(0, 5).map((data, index) => (
                <div key={index} className={`rounded-xl p-4 border-l-4 transition-all ${
                  index === 0 
                    ? 'border-emerald-500 bg-gradient-to-r from-emerald-50 to-blue-50 shadow-md' 
                    : 'border-slate-300 bg-slate-50'
                }`}>
                  <div className="flex justify-between items-center mb-3">
                    <span className="font-bold text-slate-800 flex items-center">
                      {index === 0 ? '🟢 Current Position' : `📍 ${index * 10}s ago`}
                    </span>
                    <span className="text-slate-500 text-sm font-medium">
                      {new Date(Date.now() - (index * 10000)).toLocaleTimeString()}
                    </span>
                  </div>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="bg-white rounded-lg p-3 shadow-sm">
                      <div className="text-slate-600 text-sm font-medium mb-1">🌍 Coordinates</div>
                      <div className="font-mono font-bold text-slate-800">
                        {data.latitude.toFixed(6)}, {data.longitude.toFixed(6)}
                      </div>
                    </div>
                    <div className="bg-white rounded-lg p-3 shadow-sm">
                      <div className="text-slate-600 text-sm font-medium mb-1">🔋 Battery</div>
                      <div className={`font-bold text-lg ${
                        data.battery_percent > 50 ? 'text-green-600' : 
                        data.battery_percent > 20 ? 'text-yellow-600' : 'text-red-600'
                      }`}>
                        {data.battery_percent}%
                      </div>
                    </div>
                    <div className="bg-white rounded-lg p-3 shadow-sm">
                      <div className="text-slate-600 text-sm font-medium mb-1">🌬️ CO₂ Level</div>
                      <div className="font-bold text-lg text-orange-600">
                        {data.co2_level} PPM
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};