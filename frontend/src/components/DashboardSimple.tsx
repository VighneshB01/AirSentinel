import React from 'react';

const DashboardSimple: React.FC = () => {
  return (
    <div className="min-h-screen bg-blue-50 p-8">
      <h1 className="text-3xl font-bold text-blue-900 mb-4">
        AirSentinel Dashboard
      </h1>
      <div className="bg-white rounded-lg shadow-lg p-6">
        <p className="text-gray-700">
          Dashboard is working! This is a simplified version to test the basic functionality.
        </p>
        <div className="mt-4 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          <div className="bg-blue-100 p-4 rounded-lg">
            <h3 className="font-semibold text-blue-800">Live Tracking</h3>
            <p className="text-blue-600 text-sm">Real-time drone monitoring</p>
          </div>
          <div className="bg-purple-100 p-4 rounded-lg">
            <h3 className="font-semibold text-purple-800">Geofencing</h3>
            <p className="text-purple-600 text-sm">Zone management</p>
          </div>
          <div className="bg-green-100 p-4 rounded-lg">
            <h3 className="font-semibold text-green-800">Analytics</h3>
            <p className="text-green-600 text-sm">Data insights</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardSimple;