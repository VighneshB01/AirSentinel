import React, { useState } from 'react';
import { 
  Shield, 
  Lock, 
  Unlock, 
  AlertTriangle, 
  CheckCircle,
  Zap,
  Phone,
  Mail,
  History,
  Power,
  Wifi,
  WifiOff,
  Battery,
  Navigation
} from 'lucide-react';
import { useSimulation } from '../../hooks/useSimulation';

const EmergencyLockdownSimulation: React.FC = () => {
  const simulation = useSimulation({
    droneCount: 8,
    updateInterval: 3000
  });

  const [lockedDrones, setLockedDrones] = useState<Set<string>>(new Set());
  const [showLockdownModal, setShowLockdownModal] = useState(false);
  const [selectedDrone, setSelectedDrone] = useState<string | null>(null);
  const [lockdownReason, setLockdownReason] = useState('');

  const emergencyContacts = [
    { name: 'Control Center', phone: '+91-1332-285311', email: 'control@iitr.ac.in' },
    { name: 'Security Office', phone: '+91-1332-285999', email: 'security@iitr.ac.in' },
    { name: 'Emergency Response', phone: '+91-1332-285000', email: 'emergency@iitr.ac.in' }
  ];

  const [lockdownEvents] = useState([
    {
      id: 1,
      drone: 'DRONE-003',
      action: 'Emergency Lock',
      reason: 'Signal loss detected',
      time: new Date(Date.now() - 300000),
      operator: 'System Auto'
    },
    {
      id: 2,
      drone: 'DRONE-007',
      action: 'Manual Unlock',
      reason: 'Maintenance complete',
      time: new Date(Date.now() - 600000),
      operator: 'Admin User'
    },
    {
      id: 3,
      drone: 'DRONE-001',
      action: 'Emergency Lock',
      reason: 'Geofence breach',
      time: new Date(Date.now() - 900000),
      operator: 'System Auto'
    }
  ]);

  const handleLockDrone = (droneId: string) => {
    setSelectedDrone(droneId);
    setShowLockdownModal(true);
  };

  const confirmLockdown = () => {
    if (selectedDrone && lockdownReason.trim()) {
      setLockedDrones(prev => new Set([...prev, selectedDrone]));
      setShowLockdownModal(false);
      setSelectedDrone(null);
      setLockdownReason('');
      
      // Show notification
      if (Notification.permission === 'granted') {
        new Notification('Emergency Lockdown Activated', {
          body: `Drone ${selectedDrone} has been locked down: ${lockdownReason}`,
          icon: '/favicon.ico'
        });
      }
    }
  };

  const handleUnlockDrone = (droneId: string) => {
    setLockedDrones(prev => {
      const newSet = new Set(prev);
      newSet.delete(droneId);
      return newSet;
    });
  };

  const criticalDrones = simulation.droneData.filter(d => 
    d.status === 'critical' || d.battery_percent < 15 || lockedDrones.has(d.device_id)
  );

  return (
    <div className="space-y-6 slide-in-up">
      {/* Header */}
      <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg pulse-glow">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white animate-pulse status-error"></div>
            </div>
            <div>
              <h2 className="text-3xl font-bold gradient-text">Emergency Lockdown</h2>
              <p className="text-gray-600 dark:text-gray-400 text-lg">
                Drone security and emergency response system
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="glass-morphism rounded-lg px-4 py-2">
              <div className="flex items-center space-x-2">
                <AlertTriangle className="w-5 h-5 text-red-500" />
                <span className="font-bold text-red-500">{criticalDrones.length}</span>
                <span className="text-sm text-gray-600 dark:text-gray-400">Critical</span>
              </div>
            </div>
            
            <button
              onClick={() => {
                // Lock all critical drones
                const criticalIds = criticalDrones.map(d => d.device_id);
                setLockedDrones(prev => new Set([...prev, ...criticalIds]));
              }}
              className="btn-3d bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 shadow-lg shadow-red-500/25 ripple"
            >
              <Lock className="w-5 h-5 mr-2" />
              Emergency Lock All
            </button>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 stagger-animation">
        <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border" style={{'--stagger-delay': 0} as React.CSSProperties}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Total Drones</p>
              <p className="text-3xl font-bold text-blue-500 neon-glow animate-counter">
                {simulation.stats.totalDrones}
              </p>
              <div className="flex items-center mt-2">
                <Navigation className="w-4 h-4 text-blue-500 mr-2" />
                <span className="text-xs text-blue-500 font-medium">Fleet</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg float-animation">
              <Navigation className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border" style={{'--stagger-delay': 1} as React.CSSProperties}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Active</p>
              <p className="text-3xl font-bold text-green-500 neon-glow animate-counter">
                {simulation.stats.activeDrones}
              </p>
              <div className="flex items-center mt-2">
                <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                <span className="text-xs text-green-500 font-medium">Operational</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg float-animation">
              <CheckCircle className="w-6 h-6 text-white" />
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
                <AlertTriangle className="w-4 h-4 text-red-500 mr-2" />
                <span className="text-xs text-red-500 font-medium">Emergency</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg float-animation">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border" style={{'--stagger-delay': 3} as React.CSSProperties}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Locked</p>
              <p className="text-3xl font-bold text-purple-500 neon-glow animate-counter">
                {lockedDrones.size}
              </p>
              <div className="flex items-center mt-2">
                <Lock className="w-4 h-4 text-purple-500 mr-2" />
                <span className="text-xs text-purple-500 font-medium">Secured</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg float-animation">
              <Lock className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Drone Status Monitor */}
        <div className="lg:col-span-2">
          <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border">
            <div className="flex items-center justify-between mb-6">
              <div className="flex items-center space-x-3">
                <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center">
                  <Shield className="w-5 h-5 text-white" />
                </div>
                <h3 className="text-xl font-bold gradient-text">Drone Status Monitor</h3>
              </div>
              <div className="flex items-center space-x-2 text-sm">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-green-500 font-medium">Live Monitoring</span>
              </div>
            </div>

            <div className="space-y-4 max-h-96 overflow-y-auto custom-scrollbar">
              {simulation.droneData.map((drone, index) => {
                const isLocked = lockedDrones.has(drone.device_id);
                const isCritical = drone.status === 'critical' || drone.battery_percent < 15;
                
                return (
                  <div 
                    key={drone.id}
                    className={`glass-morphism rounded-xl p-4 transition-all duration-300 hover:scale-105 ${
                      isCritical && !isLocked ? 'border-2 border-red-500 animate-pulse' : 
                      isLocked ? 'border-2 border-purple-500' :
                      'border border-gray-200 dark:border-gray-700'
                    }`}
                    style={{'--stagger-delay': index} as React.CSSProperties}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                          isLocked ? 'bg-purple-500' :
                          drone.status === 'active' ? 'bg-green-500' :
                          drone.status === 'warning' ? 'bg-yellow-500' :
                          drone.status === 'critical' ? 'bg-red-500' : 'bg-gray-500'
                        }`}>
                          {isLocked ? <Lock className="w-5 h-5 text-white" /> :
                           drone.status === 'active' ? <CheckCircle className="w-5 h-5 text-white" /> :
                           drone.status === 'offline' ? <WifiOff className="w-5 h-5 text-white" /> :
                           <AlertTriangle className="w-5 h-5 text-white" />}
                        </div>
                        <div>
                          <h4 className="font-bold text-lg gradient-text">{drone.device_id}</h4>
                          <div className="flex items-center space-x-4 text-sm">
                            <div className="flex items-center space-x-1">
                              <Battery className="w-4 h-4" />
                              <span className={`font-medium ${
                                drone.battery_percent > 60 ? 'text-green-500' :
                                drone.battery_percent > 30 ? 'text-yellow-500' : 'text-red-500'
                              }`}>
                                {drone.battery_percent}%
                              </span>
                            </div>
                            <div className="flex items-center space-x-1">
                              <Wifi className="w-4 h-4" />
                              <span className="text-blue-500 font-medium">
                                {drone.status === 'offline' ? 'Offline' : 'Online'}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold uppercase ${
                          isLocked ? 'bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400' :
                          drone.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' :
                          drone.status === 'warning' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400' :
                          drone.status === 'critical' ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400' :
                          'bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400'
                        }`}>
                          {isLocked ? 'Locked' : drone.status}
                        </span>
                        
                        {isLocked ? (
                          <button
                            onClick={() => handleUnlockDrone(drone.device_id)}
                            className="btn-3d bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white px-3 py-1 rounded-lg text-sm font-medium transition-all duration-300"
                          >
                            <Unlock className="w-4 h-4 mr-1" />
                            Unlock
                          </button>
                        ) : (
                          <button
                            onClick={() => handleLockDrone(drone.device_id)}
                            className="btn-3d bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white px-3 py-1 rounded-lg text-sm font-medium transition-all duration-300"
                          >
                            <Lock className="w-4 h-4 mr-1" />
                            Lock
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Emergency Contacts */}
          <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-pink-500 rounded-lg flex items-center justify-center">
                <Phone className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-lg font-bold gradient-text">Emergency Contacts</h3>
            </div>
            
            <div className="space-y-3">
              {emergencyContacts.map((contact, index) => (
                <div key={index} className="glass-morphism rounded-lg p-3">
                  <p className="font-semibold text-sm text-white">{contact.name}</p>
                  <div className="flex items-center space-x-2 mt-1">
                    <Phone className="w-3 h-3 text-blue-500" />
                    <span className="text-xs text-blue-500">{contact.phone}</span>
                  </div>
                  <div className="flex items-center space-x-2 mt-1">
                    <Mail className="w-3 h-3 text-green-500" />
                    <span className="text-xs text-green-500">{contact.email}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Recent Events */}
          <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-8 h-8 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-lg flex items-center justify-center">
                <History className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-lg font-bold gradient-text">Recent Events</h3>
            </div>
            
            <div className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar">
              {lockdownEvents.map((event) => (
                <div key={event.id} className="glass-morphism rounded-lg p-3">
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-white">
                        {event.drone}
                      </p>
                      <p className="text-xs text-gray-400 mt-1">
                        {event.reason}
                      </p>
                      <div className="flex items-center space-x-2 mt-2">
                        <span className={`text-xs px-2 py-1 rounded-full font-medium ${
                          event.action.includes('Lock') ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400' :
                          'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400'
                        }`}>
                          {event.action}
                        </span>
                        <span className="text-xs text-gray-500">
                          {event.time.toLocaleTimeString()}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Lockdown Modal */}
      {showLockdownModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 w-full max-w-md mx-4 shadow-2xl border border-red-500">
            <div className="text-center mb-6">
              <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Lock className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-2xl font-bold text-red-600 mb-2">Emergency Lockdown</h3>
              <p className="text-gray-600 dark:text-gray-400">
                This will immediately lock the selected drone.
              </p>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Target Drone</label>
                <input
                  type="text"
                  value={selectedDrone || ''}
                  readOnly
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Lockdown Reason</label>
                <textarea
                  value={lockdownReason}
                  onChange={(e) => setLockdownReason(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-red-500 focus:border-transparent dark:bg-gray-700 text-gray-900 dark:text-white"
                  rows={3}
                  placeholder="Enter the reason for emergency lockdown..."
                />
              </div>
            </div>

            <div className="flex space-x-3 mt-6">
              <button
                onClick={() => {
                  setShowLockdownModal(false);
                  setSelectedDrone(null);
                  setLockdownReason('');
                }}
                className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={confirmLockdown}
                disabled={!lockdownReason.trim()}
                className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors font-medium"
              >
                🔒 Lock Drone
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmergencyLockdownSimulation;