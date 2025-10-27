import React, { useState } from 'react';
import { 
  MapPin, 
  Play, 
  Pause, 
  RotateCcw, 
  Settings,
  Activity,
  Battery,
  Thermometer,
  Navigation,
  Clock,
  Zap,
  AlertTriangle,
  CheckCircle,
  Wifi
} from 'lucide-react';
import SimulationMap from '../SimulationMap';
import { useSimulation } from '../../hooks/useSimulation';

const LiveTrackingSimulation: React.FC = () => {
  const simulation = useSimulation({
    droneCount: 8,
    updateInterval: 2000,
    centerLat: 29.8660,
    centerLng: 77.8946,
    radius: 0.015
  });

  const [selectedDrone, setSelectedDrone] = useState<any>(null);

  const handleDroneClick = (drone: any) => {
    setSelectedDrone(drone);
  };

  return (
    <div className="space-y-6 slide-in-up">
      {/* Header with Controls */}
      <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg pulse-glow">
                <MapPin className="w-6 h-6 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse status-online"></div>
            </div>
            <div>
              <h2 className="text-3xl font-bold gradient-text">Live Drone Tracking</h2>
              <p className="text-gray-600 dark:text-gray-400 text-lg">
                Real-time simulation with {simulation.stats.totalDrones} drones
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={simulation.toggleSimulation}
              className={`btn-3d flex items-center space-x-2 px-6 py-3 rounded-xl font-medium transition-all duration-300 ${
                simulation.isRunning 
                  ? 'bg-gradient-to-r from-red-500 to-pink-500 text-white shadow-lg shadow-red-500/25' 
                  : 'bg-gradient-to-r from-green-500 to-emerald-500 text-white shadow-lg shadow-green-500/25'
              }`}
            >
              {simulation.isRunning ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              <span>{simulation.isRunning ? 'Pause' : 'Start'} Simulation</span>
            </button>
            
            <button
              onClick={() => window.location.reload()}
              className="btn-3d flex items-center space-x-2 bg-gradient-to-r from-indigo-500 to-purple-500 hover:from-indigo-600 hover:to-purple-600 text-white px-4 py-3 rounded-xl font-medium transition-all duration-300 shadow-lg shadow-indigo-500/25 ripple"
            >
              <RotateCcw className="w-5 h-5" />
              <span>Reset</span>
            </button>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 stagger-animation">
        <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border" style={{'--stagger-delay': 0} as React.CSSProperties}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Active Drones</p>
              <p className="text-3xl font-bold text-green-500 neon-glow animate-counter">
                {simulation.stats.activeDrones}
              </p>
              <div className="flex items-center mt-2">
                <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                <span className="text-xs text-green-500 font-medium">Online</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg float-animation">
              <Navigation className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border" style={{'--stagger-delay': 1} as React.CSSProperties}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Warnings</p>
              <p className="text-3xl font-bold text-yellow-500 neon-glow animate-counter">
                {simulation.stats.warningDrones}
              </p>
              <div className="flex items-center mt-2">
                <AlertTriangle className="w-4 h-4 text-yellow-500 mr-2" />
                <span className="text-xs text-yellow-500 font-medium">Monitoring</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-yellow-500 to-orange-500 rounded-xl flex items-center justify-center shadow-lg float-animation">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border" style={{'--stagger-delay': 2} as React.CSSProperties}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Critical</p>
              <p className="text-3xl font-bold text-red-500 neon-glow animate-counter">
                {simulation.stats.criticalDrones}
              </p>
              <div className="flex items-center mt-2">
                <Zap className="w-4 h-4 text-red-500 mr-2" />
                <span className="text-xs text-red-500 font-medium">Emergency</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg float-animation">
              <Zap className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border" style={{'--stagger-delay': 3} as React.CSSProperties}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Avg CO₂</p>
              <p className={`text-3xl font-bold neon-glow animate-counter ${
                simulation.stats.avgCO2 > 600 ? 'text-red-500' : 
                simulation.stats.avgCO2 > 400 ? 'text-yellow-500' : 'text-green-500'
              }`}>
                {simulation.stats.avgCO2}
              </p>
              <div className="flex items-center mt-2">
                <Thermometer className="w-4 h-4 text-blue-500 mr-2" />
                <span className="text-xs text-blue-500 font-medium">PPM</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg float-animation">
              <Thermometer className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border" style={{'--stagger-delay': 4} as React.CSSProperties}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Avg Battery</p>
              <p className={`text-3xl font-bold neon-glow animate-counter ${
                simulation.stats.avgBattery > 60 ? 'text-green-500' : 
                simulation.stats.avgBattery > 30 ? 'text-yellow-500' : 'text-red-500'
              }`}>
                {simulation.stats.avgBattery}%
              </p>
              <div className="flex items-center mt-2">
                <Battery className="w-4 h-4 text-green-500 mr-2" />
                <span className="text-xs text-green-500 font-medium">Power</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg float-animation">
              <Battery className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Map */}
        <div className="lg:col-span-2">
          <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border holographic">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                  <MapPin className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-xl font-bold gradient-text">Live Map View</h3>
              </div>
              <div className="flex items-center space-x-4 text-sm">
                <div className="flex items-center space-x-2 px-3 py-1 rounded-full glass-morphism">
                  <div className={`w-2 h-2 rounded-full animate-pulse ${simulation.isRunning ? 'bg-green-500 status-online' : 'bg-gray-500'}`}></div>
                  <span className={`font-medium ${simulation.isRunning ? 'text-green-500' : 'text-gray-500'}`}>
                    {simulation.isRunning ? 'Live' : 'Paused'}
                  </span>
                </div>
                <div className="flex items-center space-x-2 px-3 py-1 rounded-full glass-morphism">
                  <Activity className="w-4 h-4 text-blue-500" />
                  <span className="font-medium text-blue-500">{simulation.droneData.length} Drones</span>
                </div>
              </div>
            </div>
            
            <div className="relative h-[500px] rounded-xl overflow-hidden shadow-2xl">
              <SimulationMap 
                droneData={simulation.droneData}
                onDroneClick={handleDroneClick}
                centerLat={29.8660}
                centerLng={77.8946}
              />
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Selected Drone Info */}
          {selectedDrone && (
            <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border slide-in-right">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                  <Navigation className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-lg font-bold gradient-text">Selected Drone</h3>
              </div>
              
              <div className="space-y-4">
                <div className="glass-morphism rounded-lg p-3">
                  <div className="flex items-center space-x-2 mb-2">
                    <MapPin className="w-4 h-4 text-blue-500" />
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Device ID</p>
                  </div>
                  <p className="font-bold text-lg gradient-text">{selectedDrone.device_id}</p>
                </div>
                
                <div className="glass-morphism rounded-lg p-3">
                  <div className="flex items-center space-x-2 mb-2">
                    <Thermometer className="w-4 h-4 text-orange-500" />
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">CO₂ Level</p>
                  </div>
                  <p className={`font-bold text-xl neon-glow ${
                    selectedDrone.co2_level > 600 ? 'text-red-500' : 
                    selectedDrone.co2_level > 400 ? 'text-yellow-500' : 'text-green-500'
                  }`}>
                    {selectedDrone.co2_level} <span className="text-sm">PPM</span>
                  </p>
                </div>
                
                <div className="glass-morphism rounded-lg p-3">
                  <div className="flex items-center space-x-2 mb-2">
                    <Battery className="w-4 h-4 text-green-500" />
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Battery</p>
                  </div>
                  <div className="flex items-center space-x-3">
                    <p className={`font-bold text-xl neon-glow ${
                      selectedDrone.battery_percent > 60 ? 'text-green-500' : 
                      selectedDrone.battery_percent > 30 ? 'text-yellow-500' : 'text-red-500'
                    }`}>
                      {selectedDrone.battery_percent}%
                    </p>
                    <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full transition-all duration-500 ${
                          selectedDrone.battery_percent > 60 ? 'bg-gradient-to-r from-green-400 to-green-600' : 
                          selectedDrone.battery_percent > 30 ? 'bg-gradient-to-r from-yellow-400 to-yellow-600' : 'bg-gradient-to-r from-red-400 to-red-600'
                        }`}
                        style={{ width: `${selectedDrone.battery_percent}%` }}
                      ></div>
                    </div>
                  </div>
                </div>
                
                <div className="glass-morphism rounded-lg p-3">
                  <div className="flex items-center space-x-2 mb-2">
                    <Activity className="w-4 h-4 text-purple-500" />
                    <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Status</p>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className={`w-3 h-3 rounded-full ${
                      selectedDrone.status === 'active' ? 'bg-green-500 status-online' :
                      selectedDrone.status === 'warning' ? 'bg-yellow-500 status-warning' :
                      selectedDrone.status === 'critical' ? 'bg-red-500 status-error' :
                      'bg-gray-500'
                    }`}></div>
                    <p className={`font-bold capitalize neon-glow ${
                      selectedDrone.status === 'active' ? 'text-green-500' :
                      selectedDrone.status === 'warning' ? 'text-yellow-500' :
                      selectedDrone.status === 'critical' ? 'text-red-500' :
                      'text-gray-500'
                    }`}>
                      {selectedDrone.status}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* Recent Alerts */}
          <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border slide-in-right">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-pink-500 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-lg font-bold gradient-text">Recent Alerts</h3>
            </div>
            
            <div className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar">
              {simulation.alerts.slice(0, 5).map((alert) => (
                <div key={alert.id} className={`p-3 rounded-lg border-l-4 ${
                  alert.severity === 'CRITICAL' 
                    ? 'border-red-500 bg-red-50 dark:bg-red-900/20' 
                    : 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20'
                }`}>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium">{alert.message}</p>
                      <p className="text-xs text-gray-500 mt-1">
                        {alert.device_id} • {alert.timestamp.toLocaleTimeString()}
                      </p>
                    </div>
                    <AlertTriangle className={`w-4 h-4 mt-1 ${
                      alert.severity === 'CRITICAL' ? 'text-red-500' : 'text-yellow-500'
                    }`} />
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

export default LiveTrackingSimulation;