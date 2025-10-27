import React, { useState, useEffect } from 'react';
import { 
  MapPin, 
  Navigation, 
  Zap, 
  RotateCcw, 
  Layers, 
  Settings,
  Info,
  Route,
  Target,
  Thermometer,
  Battery,
  Globe,
  Satellite,
  Eye,
  Clock,
  Shield
} from 'lucide-react';
import { useSensorData } from '../../hooks/useSensorData';
import { useLocationService } from '../../hooks/useLocationService';
import OpenStreetMap from '../OpenStreetMap';

const LiveTrackingTabOSM: React.FC = () => {
  const { data: sensorData, loading: sensorLoading, error: sensorError } = useSensorData({ limit: 50 });
  const { 
    campusLandmarks, 
    getAreaInfo, 
    simulateDronePath,
    loading: locationLoading 
  } = useLocationService();

  const [showRoute, setShowRoute] = useState(true);
  const [selectedReading, setSelectedReading] = useState<any>(null);
  const [areaInfo, setAreaInfo] = useState<any>(null);
  const [mapCenter, setMapCenter] = useState({ lat: 29.8660, lng: 77.8946 });
  const [simulatedPath, setSimulatedPath] = useState<any[]>([]);
  const [showSimulation, setShowSimulation] = useState(false);

  // Get area information when a marker is clicked
  const handleMarkerClick = async (reading: any) => {
    setSelectedReading(reading);
    
    try {
      const info = await getAreaInfo(reading.latitude, reading.longitude);
      setAreaInfo(info);
    } catch (error) {
      console.error('Error getting area info:', error);
    }
  };

  // Center map on latest drone position
  const centerOnLatestDrone = () => {
    if (sensorData.length > 0) {
      const latest = sensorData[0];
      setMapCenter({ lat: latest.latitude, lng: latest.longitude });
    }
  };

  // Generate simulation path
  const generateSimulationPath = async () => {
    try {
      const path = await simulateDronePath(mapCenter.lat, mapCenter.lng, 0.15, 16);
      if (path) {
        setSimulatedPath(path);
        setShowSimulation(true);
      }
    } catch (error) {
      console.error('Error generating simulation path:', error);
    }
  };

  // Get current statistics
  const stats = React.useMemo(() => {
    if (!sensorData.length) return null;

    const latest = sensorData[0];
    const avgCO2 = sensorData.reduce((sum, reading) => sum + reading.co2_level, 0) / sensorData.length;
    const avgBattery = sensorData.reduce((sum, reading) => sum + reading.battery_percent, 0) / sensorData.length;
    const activeDrones = new Set(sensorData.map(reading => reading.device_id)).size;

    return {
      latest,
      avgCO2: Math.round(avgCO2),
      avgBattery: Math.round(avgBattery),
      activeDrones,
      totalReadings: sensorData.length
    };
  }, [sensorData]);

  // Combine real sensor data with simulated path if enabled
  const displayData = React.useMemo(() => {
    if (showSimulation && simulatedPath.length > 0) {
      // Convert simulated path to sensor data format
      const simulatedSensorData = simulatedPath.map((point, index) => ({
        id: `sim_${index}`,
        device_id: 'SIMULATION',
        latitude: point.latitude,
        longitude: point.longitude,
        co2_level: 400 + Math.random() * 200, // Random CO2 between 400-600
        battery_percent: 100 - (index * 2), // Decreasing battery
        timestamp: { toDate: () => new Date(Date.now() - index * 60000) }, // 1 minute intervals
        verified: false,
        data_hash: `sim_hash_${index}`
      }));
      
      return [...simulatedSensorData, ...sensorData];
    }
    
    return sensorData;
  }, [sensorData, simulatedPath, showSimulation]);

  if (sensorError) {
    return (
      <div className="flex items-center justify-center h-96 bg-red-50 dark:bg-red-900/20 rounded-lg">
        <div className="text-center">
          <Zap className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-red-600 mb-2">Connection Error</h3>
          <p className="text-red-500">{sensorError}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 slide-in-up">
      {/* Header */}
      <div className="flex items-center justify-between card-3d interactive-hover p-6 rounded-2xl glass-morphism">
        <div className="flex items-center space-x-4">
          <div className="relative">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg pulse-glow">
              <MapPin className="w-6 h-6 text-white" />
            </div>
            <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse status-online"></div>
          </div>
          <div>
            <h2 className="text-3xl font-bold gradient-text">Live Tracking</h2>
            <p className="text-gray-600 dark:text-gray-400 text-lg">
              Real-time drone monitoring with OpenStreetMap
            </p>
          </div>
        </div>
        
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setShowRoute(!showRoute)}
            className={`btn-3d flex items-center space-x-2 px-4 py-3 rounded-xl font-medium transition-all duration-300 ${
              showRoute 
                ? 'bg-gradient-to-r from-blue-500 to-cyan-500 text-white shadow-lg shadow-blue-500/25' 
                : 'glass-morphism text-gray-600 dark:text-gray-300 hover:scale-105'
            }`}
            title="Toggle route display"
          >
            <Route className="w-5 h-5" />
            <span>Route</span>
          </button>
          
          <button
            onClick={() => setShowSimulation(!showSimulation)}
            className={`btn-3d flex items-center space-x-2 px-4 py-3 rounded-xl font-medium transition-all duration-300 ${
              showSimulation 
                ? 'bg-gradient-to-r from-purple-500 to-pink-500 text-white shadow-lg shadow-purple-500/25' 
                : 'glass-morphism text-gray-600 dark:text-gray-300 hover:scale-105'
            }`}
            title="Toggle simulation"
          >
            <Target className="w-5 h-5" />
            <span>Simulation</span>
          </button>
          
          <button
            onClick={generateSimulationPath}
            disabled={locationLoading}
            className="btn-3d flex items-center space-x-2 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 disabled:from-gray-400 disabled:to-gray-500 text-white px-4 py-3 rounded-xl font-medium transition-all duration-300 shadow-lg shadow-indigo-500/25 ripple"
            title="Generate new simulation path"
          >
            <Settings className="w-5 h-5" />
            <span>Generate Path</span>
          </button>
          
          <button
            onClick={centerOnLatestDrone}
            className="btn-3d flex items-center space-x-2 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white px-4 py-3 rounded-xl font-medium transition-all duration-300 shadow-lg shadow-emerald-500/25 ripple"
            title="Center on latest drone position"
          >
            <RotateCcw className="w-5 h-5" />
            <span>Center</span>
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      {stats && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 stagger-animation">
          <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border" style={{'--stagger-delay': 0} as React.CSSProperties}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Active Drones</p>
                <p className="text-3xl font-bold bg-gradient-to-r from-blue-500 to-cyan-500 bg-clip-text text-transparent animate-counter">
                  {stats.activeDrones}
                </p>
                <div className="flex items-center mt-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse mr-2"></div>
                  <span className="text-xs text-green-500 font-medium">Online</span>
                </div>
              </div>
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg float-animation">
                  <Navigation className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          </div>
          
          <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border" style={{'--stagger-delay': 1} as React.CSSProperties}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Avg CO₂ Level</p>
                <p className={`text-3xl font-bold animate-counter ${
                  stats.avgCO2 > 600 ? 'text-red-500 neon-glow' : 
                  stats.avgCO2 > 400 ? 'text-yellow-500 neon-glow' : 'text-green-500 neon-glow'
                }`}>
                  {stats.avgCO2} <span className="text-lg">PPM</span>
                </p>
                <div className="flex items-center mt-2">
                  <div className={`w-2 h-2 rounded-full animate-pulse mr-2 ${
                    stats.avgCO2 > 600 ? 'bg-red-500' : 
                    stats.avgCO2 > 400 ? 'bg-yellow-500' : 'bg-green-500'
                  }`}></div>
                  <span className={`text-xs font-medium ${
                    stats.avgCO2 > 600 ? 'text-red-500' : 
                    stats.avgCO2 > 400 ? 'text-yellow-500' : 'text-green-500'
                  }`}>
                    {stats.avgCO2 > 600 ? 'High' : stats.avgCO2 > 400 ? 'Moderate' : 'Safe'}
                  </span>
                </div>
              </div>
              <div className="relative">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg float-animation ${
                  stats.avgCO2 > 600 ? 'bg-gradient-to-br from-red-500 to-pink-500' : 
                  stats.avgCO2 > 400 ? 'bg-gradient-to-br from-yellow-500 to-orange-500' : 'bg-gradient-to-br from-green-500 to-emerald-500'
                }`}>
                  <Thermometer className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          </div>
          
          <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border" style={{'--stagger-delay': 2} as React.CSSProperties}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Avg Battery</p>
                <p className={`text-3xl font-bold animate-counter ${
                  stats.avgBattery > 60 ? 'text-green-500 neon-glow' : 
                  stats.avgBattery > 30 ? 'text-yellow-500 neon-glow' : 'text-red-500 neon-glow'
                }`}>
                  {stats.avgBattery}<span className="text-lg">%</span>
                </p>
                <div className="flex items-center mt-2">
                  <div className={`w-2 h-2 rounded-full animate-pulse mr-2 ${
                    stats.avgBattery > 60 ? 'bg-green-500' : 
                    stats.avgBattery > 30 ? 'bg-yellow-500' : 'bg-red-500'
                  }`}></div>
                  <span className={`text-xs font-medium ${
                    stats.avgBattery > 60 ? 'text-green-500' : 
                    stats.avgBattery > 30 ? 'text-yellow-500' : 'text-red-500'
                  }`}>
                    {stats.avgBattery > 60 ? 'Good' : stats.avgBattery > 30 ? 'Low' : 'Critical'}
                  </span>
                </div>
              </div>
              <div className="relative">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shadow-lg float-animation ${
                  stats.avgBattery > 60 ? 'bg-gradient-to-br from-green-500 to-emerald-500' : 
                  stats.avgBattery > 30 ? 'bg-gradient-to-br from-yellow-500 to-orange-500' : 'bg-gradient-to-br from-red-500 to-pink-500'
                }`}>
                  <Battery className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          </div>
          
          <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border" style={{'--stagger-delay': 3} as React.CSSProperties}>
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Data Points</p>
                <p className="text-3xl font-bold bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent animate-counter">
                  {stats.totalReadings}
                </p>
                <div className="flex items-center mt-2">
                  <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse mr-2"></div>
                  <span className="text-xs text-purple-500 font-medium">Streaming</span>
                </div>
              </div>
              <div className="relative">
                <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg float-animation">
                  <Layers className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Map */}
        <div className="lg:col-span-3">
          <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border holographic">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-500 rounded-lg flex items-center justify-center">
                  <Globe className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-xl font-bold gradient-text">OpenStreetMap View</h3>
              </div>
              <div className="flex items-center space-x-4 text-sm">
                <div className="flex items-center space-x-2 px-3 py-1 rounded-full glass-morphism">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse status-online"></div>
                  <span className="font-medium text-green-500">Live</span>
                </div>
                {showSimulation && (
                  <div className="flex items-center space-x-2 px-3 py-1 rounded-full glass-morphism">
                    <div className="w-2 h-2 bg-purple-500 rounded-full animate-pulse"></div>
                    <span className="font-medium text-purple-500">Simulation</span>
                  </div>
                )}
                <div className="flex items-center space-x-2 px-3 py-1 rounded-full glass-morphism">
                  <Satellite className="w-4 h-4 text-blue-500" />
                  <span className="font-medium text-blue-500">{displayData.length} Points</span>
                </div>
              </div>
            </div>
            
            <div className="relative h-[500px] rounded-xl overflow-hidden shadow-2xl">
              {sensorLoading ? (
                <div className="h-full flex items-center justify-center glass-morphism-dark">
                  <div className="text-center">
                    <div className="relative mb-6">
                      <div className="spinner-3d w-16 h-16 border-4 border-blue-200 border-t-blue-500 rounded-full mx-auto"></div>
                      <div className="absolute inset-0 flex items-center justify-center">
                        <Satellite className="w-8 h-8 text-blue-400 animate-pulse" />
                      </div>
                    </div>
                    <p className="text-lg font-medium text-gray-300 gradient-text">Loading drone data...</p>
                    <div className="mt-4 flex justify-center space-x-1">
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                      <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="h-full relative">
                  <OpenStreetMap
                    sensorData={displayData}
                    onMarkerClick={handleMarkerClick}
                    showRoute={showRoute}
                    centerLocation={mapCenter}
                  />
                  {/* Map Overlay Effects */}
                  <div className="absolute inset-0 pointer-events-none">
                    <div className="absolute top-4 left-4 glass-morphism rounded-lg p-2">
                      <div className="flex items-center space-x-2 text-sm font-medium">
                        <Eye className="w-4 h-4 text-blue-500" />
                        <span className="text-blue-500">Real-time View</span>
                      </div>
                    </div>
                    {showRoute && (
                      <div className="absolute top-4 right-4 glass-morphism rounded-lg p-2">
                        <div className="flex items-center space-x-2 text-sm font-medium">
                          <Route className="w-4 h-4 text-green-500" />
                          <span className="text-green-500">Flight Path</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Selected Reading Info */}
          {selectedReading && (
            <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border slide-in-right">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                  <Info className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-lg font-bold gradient-text">Selected Drone</h3>
              </div>
              
              <div className="space-y-4">
                <div className="glass-morphism rounded-lg p-3">
                  <div className="flex items-center space-x-2 mb-2">
                    <Navigation className="w-4 h-4 text-blue-500" />
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Device ID</p>
                  </div>
                  <p className="font-bold text-lg gradient-text">{selectedReading.device_id}</p>
                </div>
                
                <div className="glass-morphism rounded-lg p-3">
                  <div className="flex items-center space-x-2 mb-2">
                    <Thermometer className="w-4 h-4 text-orange-500" />
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">CO₂ Level</p>
                  </div>
                  <p className={`font-bold text-xl neon-glow ${
                    selectedReading.co2_level > 600 ? 'text-red-500' : 
                    selectedReading.co2_level > 400 ? 'text-yellow-500' : 'text-green-500'
                  }`}>
                    {selectedReading.co2_level} <span className="text-sm">PPM</span>
                  </p>
                </div>
                
                <div className="glass-morphism rounded-lg p-3">
                  <div className="flex items-center space-x-2 mb-2">
                    <Battery className="w-4 h-4 text-green-500" />
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Battery</p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <p className={`font-bold text-xl neon-glow ${
                      selectedReading.battery_percent > 60 ? 'text-green-500' : 
                      selectedReading.battery_percent > 30 ? 'text-yellow-500' : 'text-red-500'
                    }`}>
                      {selectedReading.battery_percent}%
                    </p>
                    <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-500 ${
                          selectedReading.battery_percent > 60 ? 'bg-gradient-to-r from-green-400 to-green-600' : 
                          selectedReading.battery_percent > 30 ? 'bg-gradient-to-r from-yellow-400 to-yellow-600' : 'bg-gradient-to-r from-red-400 to-red-600'
                        }`}
                        style={{ width: `${selectedReading.battery_percent}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
                
                <div className="glass-morphism rounded-lg p-3">
                  <div className="flex items-center space-x-2 mb-2">
                    <MapPin className="w-4 h-4 text-purple-500" />
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Location</p>
                  </div>
                  <p className="font-mono text-sm bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text text-transparent">
                    {selectedReading.latitude.toFixed(6)}°N<br />
                    {selectedReading.longitude.toFixed(6)}°E
                  </p>
                </div>
                
                <div className="glass-morphism rounded-lg p-3">
                  <div className="flex items-center space-x-2 mb-2">
                    <Clock className="w-4 h-4 text-indigo-500" />
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Timestamp</p>
                  </div>
                  <p className="text-sm font-medium text-indigo-500">
                    {selectedReading.timestamp?.toDate ? 
                      selectedReading.timestamp.toDate().toLocaleString() : 
                      'N/A'
                    }
                  </p>
                </div>
              </div>
            </div>
          )}

          {/* Area Information */}
          {areaInfo && (
            <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border slide-in-right">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-lg font-bold gradient-text">Area Information</h3>
              </div>
              
              <div className="space-y-4">
                <div className="glass-morphism rounded-lg p-3">
                  <div className="flex items-center space-x-2 mb-2">
                    <Globe className="w-4 h-4 text-blue-500" />
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Location</p>
                  </div>
                  <p className="font-bold text-lg gradient-text">{areaInfo.place_name}</p>
                </div>
                
                <div className="glass-morphism rounded-lg p-3">
                  <div className="flex items-center space-x-2 mb-2">
                    <Shield className="w-4 h-4 text-purple-500" />
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Campus Status</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${
                      areaInfo.on_campus ? 'bg-green-500 status-online' : 'bg-orange-500 status-warning'
                    }`}></div>
                    <p className={`font-bold neon-glow ${
                      areaInfo.on_campus ? 'text-green-500' : 'text-orange-500'
                    }`}>
                      {areaInfo.on_campus ? 'On Campus' : 'Off Campus'}
                    </p>
                  </div>
                </div>
                
                <div className="glass-morphism rounded-lg p-3">
                  <div className="flex items-center space-x-2 mb-2">
                    <Navigation className="w-4 h-4 text-indigo-500" />
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Nearest Landmark</p>
                  </div>
                  <p className="font-bold text-indigo-500">{areaInfo.nearest_landmark.name}</p>
                  <div className="flex items-center space-x-2 mt-1">
                    <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                    <p className="text-xs text-indigo-400 font-medium">
                      {areaInfo.nearest_landmark.distance_km} km away
                    </p>
                  </div>
                </div>
                
                <div className="glass-morphism rounded-lg p-3">
                  <div className="flex items-center space-x-2 mb-2">
                    <Target className="w-4 h-4 text-pink-500" />
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Campus Distance</p>
                  </div>
                  <p className="font-bold text-xl text-pink-500 neon-glow">{areaInfo.campus_distance_km} km</p>
                </div>
              </div>
            </div>
          )}

          {/* Campus Landmarks */}
          <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border slide-in-right">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
                <Navigation className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-lg font-bold gradient-text">Campus Landmarks</h3>
            </div>
            <div className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar">
              {Object.entries(campusLandmarks).map(([key, landmark], index) => (
                <div 
                  key={key}
                  className="btn-3d glass-morphism rounded-lg p-3 cursor-pointer hover:scale-105 transition-all duration-300 ripple"
                  onClick={() => setMapCenter({ lat: landmark.latitude, lng: landmark.longitude })}
                  style={{'--stagger-delay': index} as React.CSSProperties}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-6 h-6 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                      <div className="w-2 h-2 bg-white rounded-full"></div>
                    </div>
                    <div className="flex-1">
                      <p className="font-semibold text-sm gradient-text">{landmark.name}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400 font-mono">
                        {landmark.latitude.toFixed(4)}°N, {landmark.longitude.toFixed(4)}°E
                      </p>
                    </div>
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LiveTrackingTabOSM;