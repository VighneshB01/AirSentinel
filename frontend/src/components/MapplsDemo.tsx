import React, { useState } from 'react';
import { MapPin, Activity, Battery, Wifi, RefreshCw, CheckCircle } from 'lucide-react';
import MapplsMap from './MapplsMap';

const MapplsDemo: React.FC = () => {
  const [refreshKey, setRefreshKey] = useState(0);
  
  // Enhanced mock data with multiple drone positions
  const mockSensorData = [
    {
      id: 'drone-1',
      device_id: 'DRONE-001',
      latitude: 29.8660,
      longitude: 77.8946,
      co2_level: 456,
      battery_percent: 85,
      verified: true,
      timestamp: { toDate: () => new Date() },
      data_hash: 'hash-1'
    },
    {
      id: 'drone-2',
      device_id: 'DRONE-001',
      latitude: 29.8650,
      longitude: 77.8940,
      co2_level: 523,
      battery_percent: 87,
      verified: false,
      timestamp: { toDate: () => new Date(Date.now() - 60000) },
      data_hash: 'hash-2'
    },
    {
      id: 'drone-3',
      device_id: 'DRONE-001',
      latitude: 29.8670,
      longitude: 77.8950,
      co2_level: 389,
      battery_percent: 89,
      verified: true,
      timestamp: { toDate: () => new Date(Date.now() - 120000) },
      data_hash: 'hash-3'
    },
    {
      id: 'drone-4',
      device_id: 'DRONE-001',
      latitude: 29.8640,
      longitude: 77.8930,
      co2_level: 678,
      battery_percent: 91,
      verified: false,
      timestamp: { toDate: () => new Date(Date.now() - 180000) },
      data_hash: 'hash-4'
    },
    {
      id: 'drone-5',
      device_id: 'DRONE-001',
      latitude: 29.8680,
      longitude: 77.8960,
      co2_level: 834,
      battery_percent: 93,
      verified: true,
      timestamp: { toDate: () => new Date(Date.now() - 240000) },
      data_hash: 'hash-5'
    }
  ];

  const latestReading = mockSensorData[0];

  const handleMarkerClick = (data: any) => {
    console.log('Marker clicked:', data);
    alert(`Drone ${data.device_id}\nCO₂: ${data.co2_level} PPM\nBattery: ${data.battery_percent}%`);
  };

  const handleRefreshMap = () => {
    setRefreshKey(prev => prev + 1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header */}
      <header className="bg-white/95 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">AS</span>
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">AirSentinel</h1>
                <p className="text-xs text-gray-500">Mappls Integration Demo</p>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-1">
                <Wifi className="w-4 h-4 text-green-500" />
                <span className="text-sm text-green-500">Online</span>
              </div>
              <div className="flex items-center space-x-1">
                <Battery className="w-5 h-5 text-green-500" />
                <span className="text-sm font-medium text-green-500">{latestReading.battery_percent}%</span>
              </div>
              <button
                onClick={handleRefreshMap}
                className="p-2 bg-blue-500 hover:bg-blue-600 text-white rounded-lg transition-colors"
                title="Refresh Map"
              >
                <RefreshCw className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Title Section */}
          <div className="mb-6">
            <div className="flex items-center space-x-3 mb-4">
              <MapPin className="w-8 h-8 text-blue-500" />
              <div>
                <h2 className="text-3xl font-bold text-gray-900">Live Drone Tracking</h2>
                <p className="text-gray-600">Real-time CO₂ monitoring with Mappls integration</p>
              </div>
            </div>
            
            {/* Status Indicators */}
            <div className="flex flex-wrap gap-4 mb-6">
              <div className="flex items-center space-x-2 bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm">
                <CheckCircle className="w-4 h-4" />
                <span>Mappls SDK Loaded</span>
              </div>
              <div className="flex items-center space-x-2 bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm">
                <Activity className="w-4 h-4" />
                <span>{mockSensorData.length} Data Points</span>
              </div>
              <div className="flex items-center space-x-2 bg-purple-100 text-purple-800 px-3 py-1 rounded-full text-sm">
                <MapPin className="w-4 h-4" />
                <span>IIT Roorkee Campus</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            {/* Map Section */}
            <div className="lg:col-span-3">
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold">Interactive Map</h3>
                  <div className="flex items-center space-x-2 text-sm text-gray-500">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span>Live Updates</span>
                  </div>
                </div>
                <div className="h-96 rounded-lg overflow-hidden">
                  <MapplsMap 
                    key={refreshKey}
                    sensorData={mockSensorData}
                    onMarkerClick={handleMarkerClick}
                    showHeatmap={true}
                    onCenterOnDrone={() => console.log('Centering on drone')}
                  />
                </div>
              </div>
            </div>

            {/* Stats Sidebar */}
            <div className="space-y-4">
              {/* Current Status */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-4">
                <div className="flex items-center space-x-3 mb-3">
                  <Activity className="w-5 h-5 text-green-500" />
                  <h3 className="font-semibold">Live Status</h3>
                </div>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">Device:</span>
                    <span className="font-medium">{latestReading.device_id}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Status:</span>
                    <span className="text-green-500 font-medium">Active</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Last Update:</span>
                    <span className="font-medium">Just now</span>
                  </div>
                </div>
              </div>

              {/* CO₂ Reading */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-4">
                <div className="flex items-center space-x-3 mb-3">
                  <div className={`w-5 h-5 rounded-full ${
                    latestReading.co2_level <= 400 ? 'bg-green-500' :
                    latestReading.co2_level <= 600 ? 'bg-yellow-500' :
                    latestReading.co2_level <= 800 ? 'bg-orange-500' : 'bg-red-500'
                  }`}></div>
                  <h3 className="font-semibold">CO₂ Level</h3>
                </div>
                <div className="text-center">
                  <div className={`text-3xl font-bold mb-1 ${
                    latestReading.co2_level <= 400 ? 'text-green-500' :
                    latestReading.co2_level <= 600 ? 'text-yellow-500' :
                    latestReading.co2_level <= 800 ? 'text-orange-500' : 'text-red-500'
                  }`}>
                    {latestReading.co2_level} PPM
                  </div>
                  <div className="text-sm text-gray-600">
                    {latestReading.co2_level <= 400 ? 'Safe' :
                     latestReading.co2_level <= 600 ? 'Moderate' :
                     latestReading.co2_level <= 800 ? 'High' : 'Danger'}
                  </div>
                </div>
              </div>

              {/* Battery Status */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-4">
                <div className="flex items-center space-x-3 mb-3">
                  <Battery className="w-5 h-5 text-green-500" />
                  <h3 className="font-semibold">Battery</h3>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-green-500 mb-1">
                    {latestReading.battery_percent}%
                  </div>
                  <div className="text-sm text-gray-600">Excellent</div>
                </div>
              </div>

              {/* Map Controls */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-4">
                <h3 className="font-semibold mb-3">Map Controls</h3>
                <div className="space-y-2">
                  <button 
                    onClick={() => (window as any).centerOnDrone?.()}
                    className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg transition-colors text-sm"
                  >
                    Center on Drone
                  </button>
                  <button 
                    onClick={handleRefreshMap}
                    className="w-full bg-gray-500 hover:bg-gray-600 text-white py-2 px-4 rounded-lg transition-colors text-sm"
                  >
                    Refresh Map
                  </button>
                  <button 
                    onClick={() => alert('Feature coming soon!')}
                    className="w-full bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded-lg transition-colors text-sm"
                  >
                    Export Data
                  </button>
                </div>
              </div>

              {/* Data Points */}
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-4">
                <h3 className="font-semibold mb-3">Recent Readings</h3>
                <div className="space-y-2 max-h-32 overflow-y-auto">
                  {mockSensorData.slice(0, 3).map((reading, index) => (
                    <div key={reading.id} className="flex items-center justify-between text-xs">
                      <div className="flex items-center space-x-2">
                        <div className={`w-2 h-2 rounded-full ${
                          reading.co2_level <= 400 ? 'bg-green-500' :
                          reading.co2_level <= 600 ? 'bg-yellow-500' :
                          reading.co2_level <= 800 ? 'bg-orange-500' : 'bg-red-500'
                        }`}></div>
                        <span>{reading.co2_level} PPM</span>
                      </div>
                      <span className="text-gray-500">
                        {index === 0 ? 'Now' : `${index}m ago`}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Info Panel */}
          <div className="mt-8 bg-white rounded-xl shadow-lg border border-gray-200 p-6">
            <h3 className="text-lg font-semibold mb-4">Integration Details</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm">
              <div>
                <h4 className="font-semibold text-gray-700 mb-2">🗺️ Map Technology</h4>
                <ul className="text-gray-600 space-y-1">
                  <li>• Mappls Web SDK v3.0</li>
                  <li>• Vector tile rendering</li>
                  <li>• Interactive markers & popups</li>
                  <li>• Real-time position updates</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-gray-700 mb-2">📊 Data Features</h4>
                <ul className="text-gray-600 space-y-1">
                  <li>• Live CO₂ monitoring</li>
                  <li>• Battery status tracking</li>
                  <li>• Blockchain verification</li>
                  <li>• Historical data points</li>
                </ul>
              </div>
              <div>
                <h4 className="font-semibold text-gray-700 mb-2">🎯 Location Details</h4>
                <ul className="text-gray-600 space-y-1">
                  <li>• IIT Roorkee Campus</li>
                  <li>• 29.8660°N, 77.8946°E</li>
                  <li>• Zoom level: 15-18</li>
                  <li>• Coverage: 2km radius</li>
                </ul>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <div className="mt-6 flex space-x-4">
            <a 
              href="/" 
              className="bg-gray-500 hover:bg-gray-600 text-white px-6 py-2 rounded-lg transition-colors"
            >
              ← Back to Home
            </a>
            <a 
              href="/dashboard" 
              className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition-colors"
            >
              Go to Dashboard
            </a>
            <a 
              href="/map-test" 
              className="bg-green-500 hover:bg-green-600 text-white px-6 py-2 rounded-lg transition-colors"
            >
              API Key Test
            </a>
          </div>
        </div>
      </main>
    </div>
  );
};

export default MapplsDemo;