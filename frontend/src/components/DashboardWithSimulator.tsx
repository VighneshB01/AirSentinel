/**
 * Dashboard with integrated DataSimulator
 * Shows how to add simulation capabilities to existing dashboards
 */

import React, { useState } from 'react';
import { MapPin, Activity, Battery, Wifi, Play, Square } from 'lucide-react';
import MapplsMap from './MapplsMap';
import { SimulationPanel } from './SimulationPanel';
import { useDataSimulator } from '../hooks/useDataSimulator';

const DashboardWithSimulator: React.FC = () => {
  const [activeTab, setActiveTab] = useState('live-tracking');
  const { isRunning, lastGeneratedData, start, stop } = useDataSimulator();
  
  // Use simulated data if available, otherwise use mock data
  const currentData = lastGeneratedData || {
    device_id: 'DRONE-001',
    co2_level: 456,
    battery_percent: 85,
    latitude: 29.8660,
    longitude: 77.8946
  };

  const tabs = [
    { id: 'live-tracking', label: 'Live Tracking', icon: MapPin },
    { id: 'simulator', label: 'Data Simulator', icon: Activity },
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
      {/* Header with Simulation Controls */}
      <header className="bg-white/95 backdrop-blur-sm border-b border-gray-200 sticky top-0 z-50">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">AS</span>
              </div>
              <h1 className="text-xl font-bold text-gray-900">AirSentinel</h1>
            </div>
            
            {/* Quick Simulation Controls */}
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className={`w-2 h-2 rounded-full ${isRunning ? 'bg-green-500' : 'bg-gray-400'}`}></div>
                <span className="text-sm text-gray-600">
                  {isRunning ? 'Simulation Active' : 'Simulation Stopped'}
                </span>
              </div>
              
              <button
                onClick={() => isRunning ? stop() : start(true)}
                className={`flex items-center space-x-2 px-3 py-1.5 rounded-md text-sm font-medium ${
                  isRunning 
                    ? 'bg-red-100 text-red-700 hover:bg-red-200' 
                    : 'bg-green-100 text-green-700 hover:bg-green-200'
                }`}
              >
                {isRunning ? <Square className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                {isRunning ? 'Stop' : 'Start'} Sim
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Navigation Tabs */}
      <nav className="bg-white border-b border-gray-200">
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex space-x-8">
            {tabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm ${
                    activeTab === tab.id
                      ? 'border-blue-500 text-blue-600'
                      : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="px-4 sm:px-6 lg:px-8 py-8">
        {activeTab === 'live-tracking' && (
          <div className="space-y-6">
            {/* Status Cards */}
            <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">CO₂ Level</p>
                    <p className="text-2xl font-bold text-gray-900">{currentData.co2_level}</p>
                    <p className="text-xs text-gray-500">PPM</p>
                  </div>
                  <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Activity className="w-6 h-6 text-blue-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Battery</p>
                    <p className="text-2xl font-bold text-gray-900">{currentData.battery_percent}%</p>
                    <p className="text-xs text-gray-500">Remaining</p>
                  </div>
                  <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center">
                    <Battery className="w-6 h-6 text-green-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Location</p>
                    <p className="text-lg font-bold text-gray-900">
                      {currentData.latitude.toFixed(4)}°
                    </p>
                    <p className="text-xs text-gray-500">
                      {currentData.longitude.toFixed(4)}°
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
                    <MapPin className="w-6 h-6 text-purple-600" />
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-600">Status</p>
                    <p className="text-2xl font-bold text-gray-900">
                      {isRunning ? 'Active' : 'Standby'}
                    </p>
                    <p className="text-xs text-gray-500">
                      {isRunning ? 'Generating Data' : 'Simulation Stopped'}
                    </p>
                  </div>
                  <div className="w-12 h-12 bg-orange-100 rounded-lg flex items-center justify-center">
                    <Wifi className="w-6 h-6 text-orange-600" />
                  </div>
                </div>
              </div>
            </div>

            {/* Map */}
            <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <h2 className="text-lg font-semibold text-gray-900 mb-4">Live Drone Tracking</h2>
              <div className="h-96 bg-gray-100 rounded-lg overflow-hidden">
                <MapplsMap 
                  center={[currentData.latitude, currentData.longitude]}
                  zoom={15}
                />
              </div>
            </div>
          </div>
        )}

        {activeTab === 'simulator' && (
          <div>
            <SimulationPanel />
          </div>
        )}
      </main>
    </div>
  );
};

export default DashboardWithSimulator;