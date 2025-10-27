import React from 'react';
import { X, Activity, MapPin, Clock, Battery, Zap } from 'lucide-react';
import { SensorReading } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  sensorData: SensorReading[];
  loading: boolean;
  darkMode: boolean;
}

const Sidebar: React.FC<SidebarProps> = ({
  isOpen,
  onClose,
  sensorData,
  loading,
  darkMode
}) => {
  const formatTimestamp = (timestamp: any) => {
    if (!timestamp) return 'N/A';
    
    // Handle Firestore Timestamp
    const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
    return date.toLocaleTimeString('en-US', {
      hour12: true,
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getCO2Color = (level: number) => {
    if (level >= 800) return 'text-red-500';
    if (level >= 600) return 'text-orange-500';
    if (level >= 400) return 'text-yellow-500';
    return 'text-green-500';
  };

  const getCO2Background = (level: number) => {
    if (level >= 800) return 'bg-red-500/10 border-red-500/20';
    if (level >= 600) return 'bg-orange-500/10 border-orange-500/20';
    if (level >= 400) return 'bg-yellow-500/10 border-yellow-500/20';
    return 'bg-green-500/10 border-green-500/20';
  };

  const getBatteryColor = (level: number) => {
    if (level < 20) return 'text-red-500';
    if (level < 50) return 'text-yellow-500';
    return 'text-green-500';
  };

  return (
    <>
      {/* Sidebar */}
      <aside className={`fixed top-16 left-0 z-40 w-80 h-[calc(100vh-4rem)] transition-transform duration-300 ${
        isOpen ? 'translate-x-0' : '-translate-x-full'
      } ${
        darkMode 
          ? 'bg-gray-900/95 border-gray-700' 
          : 'bg-white/95 border-gray-200'
      } backdrop-blur-sm border-r overflow-hidden`}>
        
        {/* Header */}
        <div className={`flex items-center justify-between p-4 border-b ${
          darkMode ? 'border-gray-700' : 'border-gray-200'
        }`}>
          <div className="flex items-center space-x-2">
            <Activity className={`w-5 h-5 ${
              darkMode ? 'text-blue-400' : 'text-blue-600'
            }`} />
            <h2 className={`text-lg font-semibold ${
              darkMode ? 'text-white' : 'text-gray-900'
            }`}>
              Live Data Feed
            </h2>
          </div>
          <button
            onClick={onClose}
            className={`p-1 rounded-md transition-colors duration-200 lg:hidden ${
              darkMode
                ? 'text-gray-400 hover:text-white hover:bg-gray-800'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-4">
          {loading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div key={i} className={`p-3 rounded-lg border animate-pulse ${
                  darkMode 
                    ? 'bg-gray-800/50 border-gray-700' 
                    : 'bg-gray-100/50 border-gray-200'
                }`}>
                  <div className={`h-4 rounded mb-2 ${
                    darkMode ? 'bg-gray-700' : 'bg-gray-300'
                  }`} />
                  <div className={`h-3 rounded mb-1 ${
                    darkMode ? 'bg-gray-700' : 'bg-gray-300'
                  }`} />
                  <div className={`h-3 rounded w-3/4 ${
                    darkMode ? 'bg-gray-700' : 'bg-gray-300'
                  }`} />
                </div>
              ))}
            </div>
          ) : sensorData.length === 0 ? (
            <div className={`text-center py-8 ${
              darkMode ? 'text-gray-400' : 'text-gray-500'
            }`}>
              <Activity className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p className="text-sm">No sensor data available</p>
              <p className="text-xs mt-1">Waiting for drone readings...</p>
            </div>
          ) : (
            <div className="space-y-3">
              <div className={`text-xs font-medium mb-3 ${
                darkMode ? 'text-gray-400' : 'text-gray-500'
              }`}>
                Last 10 Readings
              </div>
              
              {sensorData.map((reading, index) => (
                <div
                  key={reading.id || index}
                  className={`p-3 rounded-lg border transition-all duration-200 hover:shadow-md ${
                    getCO2Background(reading.co2_level)
                  } ${
                    darkMode 
                      ? 'hover:bg-gray-800/30' 
                      : 'hover:bg-white/50'
                  }`}
                >
                  {/* Header with device ID and time */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <div className={`w-2 h-2 rounded-full ${
                        index === 0 ? 'bg-green-500 animate-pulse' : 'bg-gray-400'
                      }`} />
                      <span className={`text-sm font-medium ${
                        darkMode ? 'text-white' : 'text-gray-900'
                      }`}>
                        {reading.device_id}
                      </span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Clock className={`w-3 h-3 ${
                        darkMode ? 'text-gray-400' : 'text-gray-500'
                      }`} />
                      <span className={`text-xs ${
                        darkMode ? 'text-gray-400' : 'text-gray-500'
                      }`}>
                        {formatTimestamp(reading.timestamp)}
                      </span>
                    </div>
                  </div>

                  {/* CO2 Level */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <Zap className={`w-4 h-4 ${getCO2Color(reading.co2_level)}`} />
                      <span className={`text-sm ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        CO₂ Level
                      </span>
                    </div>
                    <span className={`text-sm font-bold ${getCO2Color(reading.co2_level)}`}>
                      {reading.co2_level} PPM
                    </span>
                  </div>

                  {/* Battery Level */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <Battery className={`w-4 h-4 ${getBatteryColor(reading.battery_percent)}`} />
                      <span className={`text-sm ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Battery
                      </span>
                    </div>
                    <span className={`text-sm font-medium ${getBatteryColor(reading.battery_percent)}`}>
                      {reading.battery_percent}%
                    </span>
                  </div>

                  {/* Location */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <MapPin className={`w-4 h-4 ${
                        darkMode ? 'text-gray-400' : 'text-gray-500'
                      }`} />
                      <span className={`text-sm ${
                        darkMode ? 'text-gray-300' : 'text-gray-700'
                      }`}>
                        Location
                      </span>
                    </div>
                    <span className={`text-xs font-mono ${
                      darkMode ? 'text-gray-400' : 'text-gray-500'
                    }`}>
                      {reading.latitude.toFixed(4)}, {reading.longitude.toFixed(4)}
                    </span>
                  </div>

                  {/* Verification status */}
                  {reading.verified && (
                    <div className="mt-2 pt-2 border-t border-gray-200/20">
                      <div className="flex items-center space-x-1">
                        <div className="w-2 h-2 bg-green-500 rounded-full" />
                        <span className={`text-xs ${
                          darkMode ? 'text-green-400' : 'text-green-600'
                        }`}>
                          Blockchain Verified
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className={`p-4 border-t ${
          darkMode ? 'border-gray-700' : 'border-gray-200'
        }`}>
          <div className={`text-xs text-center ${
            darkMode ? 'text-gray-400' : 'text-gray-500'
          }`}>
            Auto-refreshing every 5 seconds
          </div>
        </div>
      </aside>
    </>
  );
};

export default Sidebar;