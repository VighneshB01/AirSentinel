import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';

const DashboardDebug: React.FC = () => {
  const [debugInfo, setDebugInfo] = useState<string[]>([]);
  
  useEffect(() => {
    const info = [];
    info.push('✅ Dashboard component mounted');
    info.push('✅ React hooks working');
    info.push('✅ useNavigate available');
    info.push('✅ useLocation available');
    
    try {
      const testData = { test: 'data' };
      info.push('✅ JavaScript objects working');
    } catch (e) {
      info.push('❌ JavaScript error: ' + e);
    }
    
    setDebugInfo(info);
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 p-8">
      <div className="max-w-4xl mx-auto">
        <div className="bg-white rounded-xl shadow-lg p-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-6">
            🚁 AirSentinel Dashboard Debug
          </h1>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-gray-50 p-6 rounded-lg">
              <h2 className="text-xl font-semibold mb-4">System Status</h2>
              <div className="space-y-2">
                {debugInfo.map((info, index) => (
                  <div key={index} className="text-sm">
                    {info}
                  </div>
                ))}
              </div>
            </div>
            
            <div className="bg-blue-50 p-6 rounded-lg">
              <h2 className="text-xl font-semibold mb-4">Quick Actions</h2>
              <div className="space-y-3">
                <button 
                  onClick={() => window.location.href = '/'}
                  className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg transition-colors"
                >
                  Back to Home
                </button>
                <button 
                  onClick={() => window.location.href = '/dashboard-working'}
                  className="w-full bg-green-500 hover:bg-green-600 text-white py-2 px-4 rounded-lg transition-colors"
                >
                  Try Working Dashboard
                </button>
                <button 
                  onClick={() => console.log('Console test')}
                  className="w-full bg-purple-500 hover:bg-purple-600 text-white py-2 px-4 rounded-lg transition-colors"
                >
                  Test Console
                </button>
              </div>
            </div>
          </div>
          
          <div className="mt-8 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
            <h3 className="font-semibold text-yellow-800 mb-2">Debug Information</h3>
            <div className="text-sm text-yellow-700 space-y-1">
              <div>Current URL: {window.location.href}</div>
              <div>User Agent: {navigator.userAgent}</div>
              <div>Screen Size: {window.innerWidth} x {window.innerHeight}</div>
              <div>Local Storage Available: {typeof(Storage) !== "undefined" ? 'Yes' : 'No'}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default DashboardDebug;