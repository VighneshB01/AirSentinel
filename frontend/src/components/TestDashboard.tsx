import React from 'react';

const TestDashboard: React.FC = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 p-6">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">
            🚁 AirSentinel Dashboard
          </h1>
          <p className="text-xl text-blue-200">
            Advanced Drone Monitoring System
          </p>
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white">Active Drones</h3>
                <p className="text-3xl font-bold text-green-400">12</p>
              </div>
              <div className="w-12 h-12 bg-green-500 rounded-xl flex items-center justify-center">
                <span className="text-white text-xl">✈️</span>
              </div>
            </div>
          </div>
          
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white">Alerts</h3>
                <p className="text-3xl font-bold text-yellow-400">3</p>
              </div>
              <div className="w-12 h-12 bg-yellow-500 rounded-xl flex items-center justify-center">
                <span className="text-white text-xl">⚠️</span>
              </div>
            </div>
          </div>
          
          <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-semibold text-white">Coverage</h3>
                <p className="text-3xl font-bold text-blue-400">98%</p>
              </div>
              <div className="w-12 h-12 bg-blue-500 rounded-xl flex items-center justify-center">
                <span className="text-white text-xl">📡</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-white/10 backdrop-blur-lg rounded-2xl p-6 border border-white/20">
          <h2 className="text-2xl font-bold text-white mb-4">System Status</h2>
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-white">Firebase Connection</span>
              <span className="px-3 py-1 bg-green-500 text-white rounded-full text-sm">Connected</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white">Backend API</span>
              <span className="px-3 py-1 bg-green-500 text-white rounded-full text-sm">Online</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-white">Map Services</span>
              <span className="px-3 py-1 bg-green-500 text-white rounded-full text-sm">Available</span>
            </div>
          </div>
        </div>
        
        <div className="mt-8 text-center">
          <p className="text-blue-200">
            Dashboard is loading successfully! 🎉
          </p>
        </div>
      </div>
    </div>
  );
};

export default TestDashboard;