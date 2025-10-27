import React, { useState } from 'react';
import { MapPin, Activity, Battery, Wifi } from 'lucide-react';
import MapplsMap from './MapplsMap';

const DashboardMinimal: React.FC = () => {
  const [activeTab, setActiveTab] = useState('live-tracking');
  
  // Mock sensor data
  const mockData = {
    device_id: 'DRONE-001',
    co2_level: 456,
    battery_percent: 85,
    latitude: 29.8660,
    longitude: 77.8946,
    status: 'Active'
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Simple Header */}
      <header className="bg-white/95 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">AS</span>
              </div>
              <h1 className="text-xl font-bold text-gray-900">AirSentinel</h1>
            </div>
            
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-1">
                <Wifi className="w-4 h-4 text-green-500" />
                <span className="text-sm text-green-500">Online</span>
              </div>
              <div className="flex items-center space-x-1">
                <Battery className="w-5 h-5 text-green-500" />
                <span className="text-sm font-medium text-green-500">{mockData.battery_percent}%</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Tab Navigation */}
      <div className="bg-white/50 backdrop-blur-sm border-b border-gray-200">
        <div className="px-4 sm:px-6 lg:px-8">
          <nav className="flex space-x-8">
            {[
              { id: 'live-tracking', label: 'Live Tracking', icon: '📍' },
              { id: 'geofencing', label: 'Geofencing', icon: '🛡️' },
              { id: 'analytics', label: 'Analytics', icon: '📊' }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm transition-colors ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <span className="text-lg">{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            ))}
          </nav>
        </div>
      </div>

      {/* Main Content */}
      <main className="p-4 sm:p-6 lg:p-8">
        <div className="max-w-7xl mx-auto">
          {/* Live Tracking Content */}
          {activeTab === 'live-tracking' && (
            <div className="space-y-6">
              <div className="flex items-center space-x-3">
                <MapPin className="w-6 h-6 text-blue-500" />
                <div>
                  <h2 className="text-2xl font-bold">Live Tracking</h2>
                  <p className="text-gray-600">Real-time drone monitoring with CO₂ visualization</p>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Map Section */}
                <div className="lg:col-span-2">
                  <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-4 h-96">
                    <MapplsMap 
                      sensorData={[mockData]}
                      onMarkerClick={(data) => console.log('Marker clicked:', data)}
                      showHeatmap={true}
                      onCenterOnDrone={() => console.log('Centering on drone')}
                    />
                  </div>
                </div>

                {/* Stats Sidebar */}
                <div className="space-y-4">
                  {/* Current Status */}
                  <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-4">
                    <div className="flex items-center space-x-3 mb-3">
                      <Activity className="w-5 h-5 text-green-500" />
                      <h3 className="font-semibold">Current Status</h3>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-600">Drone Status:</span>
                        <span className="text-green-500 font-medium">{mockData.status}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Device ID:</span>
                        <span className="font-medium">{mockData.device_id}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-600">Last Update:</span>
                        <span className="font-medium">Just now</span>
                      </div>
                    </div>
                  </div>

                  {/* Current CO₂ */}
                  <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-4">
                    <div className="flex items-center space-x-3 mb-3">
                      <div className="w-5 h-5 bg-green-500 rounded-full"></div>
                      <h3 className="font-semibold">Current CO₂</h3>
                    </div>
                    <div className="text-center">
                      <div className="text-3xl font-bold text-green-500 mb-1">
                        {mockData.co2_level} PPM
                      </div>
                      <div className="text-sm text-gray-600">Safe Range</div>
                    </div>
                  </div>

                  {/* Battery Status */}
                  <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-4">
                    <div className="flex items-center space-x-3 mb-3">
                      <Battery className="w-5 h-5 text-green-500" />
                      <h3 className="font-semibold">Battery Status</h3>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-500 mb-1">
                        {mockData.battery_percent}%
                      </div>
                      <div className="text-sm text-gray-600">Good</div>
                    </div>
                  </div>

                  {/* Quick Actions */}
                  <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-4">
                    <h3 className="font-semibold mb-3">Quick Actions</h3>
                    <div className="space-y-2">
                      <button className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg transition-colors">
                        Center on Drone
                      </button>
                      <button className="w-full bg-gray-500 hover:bg-gray-600 text-white py-2 px-4 rounded-lg transition-colors">
                        Toggle Heatmap
                      </button>
                      <button className="w-full bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded-lg transition-colors">
                        Start Simulation
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Other Tab Content */}
          {activeTab !== 'live-tracking' && (
            <div className="text-center py-16">
              <div className="bg-white rounded-xl shadow-lg border border-gray-200 p-8 max-w-md mx-auto">
                <h3 className="text-xl font-semibold text-gray-700 mb-4">
                  {activeTab === 'geofencing' ? '🛡️ Geofencing' : '📊 Analytics'}
                </h3>
                <p className="text-gray-500 mb-6">
                  This tab will be implemented in future updates. The core dashboard is working!
                </p>
                <button 
                  onClick={() => setActiveTab('live-tracking')}
                  className="bg-blue-500 hover:bg-blue-600 text-white px-6 py-2 rounded-lg transition-colors"
                >
                  Back to Live Tracking
                </button>
              </div>
            </div>
          )}
        </div>
      </main>

      {/* Status Bar */}
      <div className="fixed bottom-4 right-4 bg-white rounded-lg shadow-lg border border-gray-200 p-3">
        <div className="flex items-center space-x-2 text-sm">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
          <span className="text-gray-600">System Online</span>
        </div>
      </div>
    </div>
  );
};

export default DashboardMinimal;