import React from 'react';

const SimpleTest: React.FC = () => {
  return (
    <div className="min-h-screen bg-blue-100 flex items-center justify-center">
      <div className="bg-white p-8 rounded-lg shadow-lg">
        <h1 className="text-3xl font-bold text-blue-900 mb-4">
          🚁 AirSentinel Test Page
        </h1>
        <p className="text-gray-700 mb-4">
          If you can see this page, React is working correctly!
        </p>
        <div className="space-y-2">
          <div className="flex justify-between">
            <span>✅ React:</span>
            <span className="font-bold text-green-600">Working</span>
          </div>
          <div className="flex justify-between">
            <span>✅ Tailwind CSS:</span>
            <span className="font-bold text-green-600">Working</span>
          </div>
          <div className="flex justify-between">
            <span>✅ TypeScript:</span>
            <span className="font-bold text-green-600">Working</span>
          </div>
        </div>
        <div className="mt-6 space-y-3">
          <div className="flex space-x-4">
            <a 
              href="/dashboard" 
              className="bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded-lg transition-colors"
            >
              🚁 Main Dashboard
            </a>
            <a 
              href="/dashboard-debug" 
              className="bg-purple-500 hover:bg-purple-600 text-white px-4 py-2 rounded-lg transition-colors"
            >
              🔧 Debug Mode
            </a>
          </div>
          <div className="flex space-x-4">
            <a 
              href="/mappls-demo" 
              className="bg-green-500 hover:bg-green-600 text-white px-4 py-2 rounded-lg transition-colors"
            >
              🗺️ Mappls Demo
            </a>
            <a 
              href="/map-test" 
              className="bg-orange-500 hover:bg-orange-600 text-white px-4 py-2 rounded-lg transition-colors"
            >
              🔧 API Test
            </a>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SimpleTest;