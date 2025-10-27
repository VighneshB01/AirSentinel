import React, { useState } from 'react';
import { MapPin, Activity, Zap, Battery, Wifi, AlertTriangle, Layers, RotateCcw } from 'lucide-react';
import { useSensorData } from '../../hooks/useSensorData';
import { getCO2Color, getCO2Category } from '../../utils/mapConfig';
import MapplsMap from '../MapplsMap';

// Simple wrapper component for the new Mappls integration

const LiveTrackingTab: React.FC = () => {
  const { data: sensorData, loading, error } = useSensorData({ limit: 10 });
  const [selectedReading, setSelectedReading] = useState<any>(null);
  const [showHeatmap, setShowHeatmap] = useState<boolean>(true);
  const [lastCenterTime, setLastCenterTime] = useState<Date>(new Date());

  // Mock data for testing when no real data is available
  const mockSensorData = [
    {
      id: 'mock-1',
      device_id: 'DRONE-001',
      latitude: 29.8660,
      longitude: 77.8946,
      co2_level: 456,
      battery_percent: 85,
      verified: true,
      timestamp: { toDate: () => new Date() },
      data_hash: 'mock-hash-1'
    },
    {
      id: 'mock-2',
      device_id: 'DRONE-001',
      latitude: 29.8650,
      longitude: 77.8940,
      co2_level: 423,
      battery_percent: 87,
      verified: false,
      timestamp: { toDate: () => new Date(Date.now() - 60000) },
      data_hash: 'mock-hash-2'
    }
  ];

  // Use real data if available, otherwise use mock data for demo
  const displayData = sensorData && sensorData.length > 0 ? sensorData : mockSensorData;
  
  // Get latest reading for stats
  const latestReading = displayData?.[0];

  const handleMarkerClick = (reading: any) => {
    setSelectedReading(reading);
  };

  const handleCenterOnDrone = () => {
    setLastCenterTime(new Date());
    // The actual centering is handled by the MapMyIndiaMap component
    if ((window as any).centerOnDrone) {
      (window as any).centerOnDrone();
    }
  };

  const handleToggleHeatmap = () => {
    setShowHeatmap(!showHeatmap);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center space-x-3">
        <MapPin className="w-6 h-6 text-blue-500" />
        <div>
          <h2 className="text-2xl font-bold">Live Tracking</h2>
          <p className="text-gray-600 dark:text-gray-400">
            Real-time drone monitoring with CO₂ heatmap visualization
          </p>
        </div>
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map Section */}
        <div className="lg:col-span-2">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4 h-96">
            <MapplsMap 
              sensorData={displayData || []}
              onMarkerClick={handleMarkerClick}
              showHeatmap={showHeatmap}
              onCenterOnDrone={handleCenterOnDrone}
            />
          </div>
        </div>

        {/* Stats Sidebar */}
        <div className="space-y-4">
          {/* Current Status */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-center space-x-3 mb-3">
              <Activity className="w-5 h-5 text-green-500" />
              <h3 className="font-semibold">Current Status</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Drone Status:</span>
                <span className={`font-medium ${latestReading ? 'text-green-500' : 'text-gray-500'}`}>
                  {latestReading ? 'Active' : 'No Data'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Last Update:</span>
                <span className="font-medium">
                  {latestReading?.timestamp?.toDate ? 
                    new Date().getTime() - latestReading.timestamp.toDate().getTime() < 60000 ? 
                      'Just now' : 
                      `${Math.floor((new Date().getTime() - latestReading.timestamp.toDate().getTime()) / 60000)} min ago`
                    : 'N/A'
                  }
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Connection:</span>
                <div className="flex items-center space-x-1">
                  <Wifi className="w-3 h-3 text-green-500" />
                  <span className="text-green-500 font-medium text-xs">Online</span>
                </div>
              </div>
            </div>
          </div>

          {/* Current CO₂ */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-center space-x-3 mb-3">
              <Zap className={`w-5 h-5 ${latestReading ? getCO2Color(latestReading.co2_level) : 'text-gray-400'}`} />
              <h3 className="font-semibold">Current CO₂</h3>
            </div>
            <div className="text-center">
              <div className={`text-3xl font-bold mb-1 ${latestReading ? getCO2Color(latestReading.co2_level) : 'text-gray-400'}`}>
                {latestReading ? `${latestReading.co2_level} PPM` : 'No Data'}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {latestReading ? getCO2Category(latestReading.co2_level) : 'Waiting for data...'}
              </div>
            </div>
          </div>

          {/* Battery Status */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-center space-x-3 mb-3">
              <Battery className={`w-5 h-5 ${latestReading?.battery_percent > 20 ? 'text-green-500' : 'text-red-500'}`} />
              <h3 className="font-semibold">Battery Status</h3>
            </div>
            <div className="text-center">
              <div className={`text-2xl font-bold mb-1 ${latestReading?.battery_percent > 20 ? 'text-green-500' : 'text-red-500'}`}>
                {latestReading ? `${latestReading.battery_percent}%` : 'N/A'}
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                {latestReading?.battery_percent > 50 ? 'Good' : 
                 latestReading?.battery_percent > 20 ? 'Low' : 
                 latestReading ? 'Critical' : 'No Data'}
              </div>
            </div>
          </div>

          {/* Quick Actions */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4">
            <h3 className="font-semibold mb-3">Quick Actions</h3>
            <div className="space-y-2">
              <button 
                onClick={handleCenterOnDrone}
                className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg transition-colors disabled:opacity-50 flex items-center justify-center space-x-2"
                disabled={!latestReading}
              >
                <RotateCcw className="w-4 h-4" />
                <span>Center on Drone</span>
              </button>
              <button 
                onClick={handleToggleHeatmap}
                className={`w-full py-2 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2 ${
                  showHeatmap 
                    ? 'bg-orange-500 hover:bg-orange-600 text-white' 
                    : 'bg-gray-500 hover:bg-gray-600 text-white'
                }`}
              >
                <Layers className="w-4 h-4" />
                <span>{showHeatmap ? 'Hide Heatmap' : 'Show Heatmap'}</span>
              </button>
              <button 
                onClick={() => {
                  // Simple data simulation trigger
                  console.log('Starting data simulation...');
                  // You can add actual simulation logic here
                }}
                className="w-full bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded-lg transition-colors flex items-center justify-center space-x-2"
              >
                <Activity className="w-4 h-4" />
                <span>Start Simulation</span>
              </button>
            </div>
          </div>

          {/* Real-time Status */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-3 h-3 bg-green-500 rounded-full animate-pulse"></div>
              <h3 className="font-semibold">Live Updates</h3>
            </div>
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Auto-refresh:</span>
                <span className="text-green-500 font-medium">Every 5s</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Data points:</span>
                <span className="font-medium">{displayData?.length || 0}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Heatmap:</span>
                <span className={`font-medium ${showHeatmap ? 'text-green-500' : 'text-gray-500'}`}>
                  {showHeatmap ? 'Active' : 'Disabled'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600 dark:text-gray-400">Last center:</span>
                <span className="text-xs text-gray-500">
                  {lastCenterTime.toLocaleTimeString()}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="text-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
          <p className="text-gray-600 dark:text-gray-400">Loading sensor data...</p>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="bg-yellow-50 dark:bg-yellow-900/20 border border-yellow-200 dark:border-yellow-800 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-yellow-500" />
            <div>
              <span className="text-yellow-700 dark:text-yellow-400">
                Firebase connection issue: Using demo data instead
              </span>
              <p className="text-yellow-600 dark:text-yellow-500 text-sm mt-1">
                The application is running in demo mode with simulated drone data. All features are functional.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Demo Mode Indicator */}
      {(!sensorData || sensorData.length === 0) && !loading && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <div className="flex items-center space-x-2">
            <Activity className="w-5 h-5 text-blue-500" />
            <div>
              <span className="text-blue-700 dark:text-blue-400 font-semibold">
                Demo Mode Active
              </span>
              <p className="text-blue-600 dark:text-blue-500 text-sm mt-1">
                Displaying simulated drone data. All features are working normally with mock sensor readings.
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

// Declare global types for MapMyIndia
declare global {
  interface Window {
    mappls: any;
    initializeMap: () => void;
  }
}

export default LiveTrackingTab;