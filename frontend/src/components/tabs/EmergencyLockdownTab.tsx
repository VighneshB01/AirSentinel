import React, { useState, useEffect } from 'react';
import { 
  Zap, 
  Shield, 
  AlertTriangle, 
  Lock, 
  Unlock, 
  Wifi, 
  WifiOff, 
  Battery, 
  MapPin, 
  Clock, 
  User, 
  Key, 
  Eye, 
  EyeOff,
  CheckCircle,
  XCircle,
  Smartphone,
  Radio,
  Satellite,
  Power,
  Settings,
  Bell,
  History,
  Download,
  Upload
} from 'lucide-react';
import { useSensorData } from '../../hooks/useSensorData';
import { useAlerts } from '../../hooks/useAlerts';

interface DroneStatus {
  id: string;
  name: string;
  status: 'online' | 'offline' | 'locked' | 'emergency';
  lastSeen: Date;
  battery: number;
  location: { lat: number; lng: number };
  signalStrength: number;
  lockdownReason?: string;
  isOwnerAuthenticated: boolean;
}

const EmergencyLockdownTab: React.FC = () => {
  const { data: sensorData } = useSensorData({ limit: 50 });
  const { alerts } = useAlerts({ limit: 20 });
  
  const [selectedDrone, setSelectedDrone] = useState<string | null>(null);
  const [showAuthModal, setShowAuthModal] = useState(false);
  const [authCode, setAuthCode] = useState('');
  const [showAuthCode, setShowAuthCode] = useState(false);
  const [lockdownHistory, setLockdownHistory] = useState<any[]>([]);
  const [autoLockdownEnabled, setAutoLockdownEnabled] = useState(true);
  const [signalThreshold, setSignalThreshold] = useState(30); // seconds
  const [batteryThreshold, setBatteryThreshold] = useState(10); // percentage

  // Simulate drone statuses based on sensor data
  const droneStatuses: DroneStatus[] = React.useMemo(() => {
    const droneMap = new Map<string, DroneStatus>();
    
    sensorData.forEach(reading => {
      const existing = droneMap.get(reading.device_id);
      const now = new Date();
      const lastSeen = reading.timestamp?.toDate() || now;
      const timeDiff = (now.getTime() - lastSeen.getTime()) / 1000;
      
      let status: 'online' | 'offline' | 'locked' | 'emergency' = 'online';
      let lockdownReason = '';
      
      // Determine status based on conditions
      if (timeDiff > signalThreshold) {
        status = 'emergency';
        lockdownReason = 'Signal lost for more than 30 seconds';
      } else if (reading.battery_percent <= batteryThreshold) {
        status = 'emergency';
        lockdownReason = 'Critical battery level detected';
      } else if (timeDiff > 10) {
        status = 'offline';
      }
      
      if (!existing || lastSeen > existing.lastSeen) {
        droneMap.set(reading.device_id, {
          id: reading.device_id,
          name: `Drone ${reading.device_id}`,
          status,
          lastSeen,
          battery: reading.battery_percent,
          location: { lat: reading.latitude, lng: reading.longitude },
          signalStrength: Math.max(0, 100 - timeDiff * 2),
          lockdownReason,
          isOwnerAuthenticated: false
        });
      }
    });
    
    return Array.from(droneMap.values());
  }, [sensorData, signalThreshold, batteryThreshold]);

  // Auto-lockdown logic
  useEffect(() => {
    if (!autoLockdownEnabled) return;
    
    droneStatuses.forEach(drone => {
      if (drone.status === 'emergency' && !drone.isOwnerAuthenticated) {
        // Simulate automatic lockdown
        console.log(`🔒 Auto-lockdown triggered for ${drone.name}: ${drone.lockdownReason}`);
      }
    });
  }, [droneStatuses, autoLockdownEnabled]);

  const handleLockdown = (droneId: string, reason: string) => {
    const newLockdown = {
      id: Date.now().toString(),
      droneId,
      reason,
      timestamp: new Date(),
      action: 'lockdown',
      user: 'System Auto-Lockdown'
    };
    
    setLockdownHistory(prev => [newLockdown, ...prev]);
    
    // Show authentication modal for manual override
    setSelectedDrone(droneId);
    setShowAuthModal(true);
  };

  const handleAuthentication = () => {
    if (authCode === '123456') { // Demo auth code
      console.log(`✅ Owner authenticated for drone ${selectedDrone}`);
      setShowAuthModal(false);
      setAuthCode('');
      setSelectedDrone(null);
      
      // Add to history
      const newEntry = {
        id: Date.now().toString(),
        droneId: selectedDrone,
        reason: 'Owner override authentication',
        timestamp: new Date(),
        action: 'unlock',
        user: 'Owner (Authenticated)'
      };
      
      setLockdownHistory(prev => [newEntry, ...prev]);
    } else {
      alert('Invalid authentication code');
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'online': return 'text-green-500 bg-green-100 dark:bg-green-900/20';
      case 'offline': return 'text-yellow-500 bg-yellow-100 dark:bg-yellow-900/20';
      case 'locked': return 'text-red-500 bg-red-100 dark:bg-red-900/20';
      case 'emergency': return 'text-red-600 bg-red-200 dark:bg-red-900/40';
      default: return 'text-gray-500 bg-gray-100 dark:bg-gray-900/20';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'online': return <CheckCircle className="w-4 h-4" />;
      case 'offline': return <WifiOff className="w-4 h-4" />;
      case 'locked': return <Lock className="w-4 h-4" />;
      case 'emergency': return <AlertTriangle className="w-4 h-4" />;
      default: return <XCircle className="w-4 h-4" />;
    }
  };

  return (
    <div className="space-y-6 slide-in-up">
      {/* Header */}
      <div className="card-3d interactive-hover p-6 rounded-2xl glass-morphism glow-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-orange-500 rounded-xl flex items-center justify-center shadow-lg pulse-glow">
                <Zap className="w-6 h-6 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-red-500 rounded-full border-2 border-white animate-pulse"></div>
            </div>
            <div>
              <h2 className="text-3xl font-bold gradient-text">Emergency Lockdown</h2>
              <p className="text-gray-600 dark:text-gray-400 text-lg">
                Drone security and emergency response system
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className={`flex items-center space-x-2 px-4 py-2 rounded-xl ${
              autoLockdownEnabled 
                ? 'bg-green-100 text-green-700 dark:bg-green-900/20 dark:text-green-400' 
                : 'bg-gray-100 text-gray-700 dark:bg-gray-800 dark:text-gray-400'
            }`}>
              <Shield className="w-4 h-4" />
              <span className="font-medium">Auto-Lockdown: {autoLockdownEnabled ? 'ON' : 'OFF'}</span>
            </div>
            
            <button
              onClick={() => setAutoLockdownEnabled(!autoLockdownEnabled)}
              className="btn-3d px-4 py-2 bg-gradient-to-r from-blue-500 to-cyan-500 text-white rounded-xl font-medium transition-all duration-300 shadow-lg"
            >
              <Settings className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>    
  {/* Settings Panel */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Drone Status Grid */}
          <div className="card-3d glass-morphism rounded-2xl p-6 glow-border">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold gradient-text">Drone Fleet Status</h3>
              <div className="flex items-center space-x-2 text-sm">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-green-500 font-medium">Live Monitoring</span>
              </div>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {droneStatuses.map((drone) => (
                <div 
                  key={drone.id}
                  className={`card-3d interactive-hover p-4 rounded-xl border-2 transition-all duration-300 ${
                    drone.status === 'emergency' 
                      ? 'border-red-500 bg-red-50 dark:bg-red-900/20 animate-pulse' 
                      : drone.status === 'locked'
                      ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20'
                      : drone.status === 'offline'
                      ? 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20'
                      : 'border-green-500 bg-green-50 dark:bg-green-900/20'
                  }`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-3">
                      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${getStatusColor(drone.status)}`}>
                        {getStatusIcon(drone.status)}
                      </div>
                      <div>
                        <h4 className="font-semibold">{drone.name}</h4>
                        <p className="text-xs text-gray-500">ID: {drone.id}</p>
                      </div>
                    </div>
                    
                    {drone.status === 'emergency' && (
                      <button
                        onClick={() => handleLockdown(drone.id, drone.lockdownReason || 'Manual lockdown')}
                        className="btn-3d px-3 py-1 bg-gradient-to-r from-red-500 to-pink-500 text-white text-xs rounded-lg font-medium"
                      >
                        <Lock className="w-3 h-3 mr-1" />
                        LOCKDOWN
                      </button>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Battery:</span>
                      <div className="flex items-center space-x-2">
                        <Battery className={`w-4 h-4 ${
                          drone.battery > 60 ? 'text-green-500' : 
                          drone.battery > 30 ? 'text-yellow-500' : 'text-red-500'
                        }`} />
                        <span className={`font-medium ${
                          drone.battery > 60 ? 'text-green-500' : 
                          drone.battery > 30 ? 'text-yellow-500' : 'text-red-500'
                        }`}>
                          {drone.battery}%
                        </span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Signal:</span>
                      <div className="flex items-center space-x-2">
                        <Wifi className={`w-4 h-4 ${
                          drone.signalStrength > 70 ? 'text-green-500' : 
                          drone.signalStrength > 40 ? 'text-yellow-500' : 'text-red-500'
                        }`} />
                        <span className="font-medium">{Math.round(drone.signalStrength)}%</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Last Seen:</span>
                      <span className="font-medium">{drone.lastSeen.toLocaleTimeString()}</span>
                    </div>
                    
                    {drone.lockdownReason && (
                      <div className="mt-2 p-2 bg-red-100 dark:bg-red-900/30 rounded-lg">
                        <p className="text-xs text-red-700 dark:text-red-400 font-medium">
                          ⚠️ {drone.lockdownReason}
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
          
          {/* Emergency Protocols */}
          <div className="card-3d glass-morphism rounded-2xl p-6 glow-border">
            <h3 className="text-xl font-bold gradient-text mb-4">Emergency Protocols</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-red-50 dark:bg-red-900/20 rounded-xl border border-red-200 dark:border-red-800">
                <div className="flex items-center space-x-3 mb-3">
                  <WifiOff className="w-6 h-6 text-red-500" />
                  <h4 className="font-semibold text-red-700 dark:text-red-400">Signal Loss Protocol</h4>
                </div>
                <p className="text-sm text-red-600 dark:text-red-400 mb-3">
                  Automatic lockdown when drone loses signal for more than {signalThreshold} seconds
                </p>
                <div className="flex items-center space-x-2">
                  <input
                    type="range"
                    min="10"
                    max="120"
                    value={signalThreshold}
                    onChange={(e) => setSignalThreshold(Number(e.target.value))}
                    className="flex-1"
                  />
                  <span className="text-sm font-medium">{signalThreshold}s</span>
                </div>
              </div>
              
              <div className="p-4 bg-orange-50 dark:bg-orange-900/20 rounded-xl border border-orange-200 dark:border-orange-800">
                <div className="flex items-center space-x-3 mb-3">
                  <Battery className="w-6 h-6 text-orange-500" />
                  <h4 className="font-semibold text-orange-700 dark:text-orange-400">Battery Critical Protocol</h4>
                </div>
                <p className="text-sm text-orange-600 dark:text-orange-400 mb-3">
                  Emergency landing when battery drops below {batteryThreshold}%
                </p>
                <div className="flex items-center space-x-2">
                  <input
                    type="range"
                    min="5"
                    max="25"
                    value={batteryThreshold}
                    onChange={(e) => setBatteryThreshold(Number(e.target.value))}
                    className="flex-1"
                  />
                  <span className="text-sm font-medium">{batteryThreshold}%</span>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        {/* Sidebar */}
        <div className="space-y-6">
          {/* System Status */}
          <div className="card-3d glass-morphism rounded-2xl p-6 glow-border">
            <h3 className="text-lg font-bold gradient-text mb-4">System Status</h3>
            
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Auto-Lockdown</span>
                <div className={`w-3 h-3 rounded-full ${autoLockdownEnabled ? 'bg-green-500' : 'bg-red-500'} animate-pulse`}></div>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Active Drones</span>
                <span className="font-bold text-blue-500">{droneStatuses.filter(d => d.status === 'online').length}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Emergency Status</span>
                <span className="font-bold text-red-500">{droneStatuses.filter(d => d.status === 'emergency').length}</span>
              </div>
              
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Locked Drones</span>
                <span className="font-bold text-orange-500">{droneStatuses.filter(d => d.status === 'locked').length}</span>
              </div>
            </div>
          </div>
          
          {/* Recent Lockdown History */}
          <div className="card-3d glass-morphism rounded-2xl p-6 glow-border">
            <div className="flex items-center space-x-2 mb-4">
              <History className="w-5 h-5 text-purple-500" />
              <h3 className="text-lg font-bold gradient-text">Recent Activity</h3>
            </div>
            
            <div className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar">
              {lockdownHistory.length === 0 ? (
                <p className="text-center text-gray-500 dark:text-gray-400 py-4">
                  No recent lockdown activity
                </p>
              ) : (
                lockdownHistory.slice(0, 10).map((entry) => (
                  <div key={entry.id} className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-sm">{entry.droneId}</span>
                      <span className={`text-xs px-2 py-1 rounded ${
                        entry.action === 'lockdown' 
                          ? 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400'
                          : 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
                      }`}>
                        {entry.action.toUpperCase()}
                      </span>
                    </div>
                    <p className="text-xs text-gray-600 dark:text-gray-400">{entry.reason}</p>
                    <p className="text-xs text-gray-500 mt-1">{entry.timestamp.toLocaleString()}</p>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {/* Authentication Modal */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 w-full max-w-md mx-4 shadow-2xl border-4 border-red-500">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <Key className="w-8 h-8 text-white" />
              </div>
              
              <h3 className="text-2xl font-bold text-red-600 mb-2">Owner Authentication Required</h3>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Enter your authentication code to override the emergency lockdown for drone {selectedDrone}
              </p>
              
              <div className="space-y-4">
                <div className="relative">
                  <input
                    type={showAuthCode ? 'text' : 'password'}
                    value={authCode}
                    onChange={(e) => setAuthCode(e.target.value)}
                    placeholder="Enter 6-digit auth code"
                    className="w-full px-4 py-3 border-2 border-red-300 rounded-xl focus:ring-2 focus:ring-red-500 focus:border-transparent text-center text-lg font-mono"
                    maxLength={6}
                  />
                  <button
                    onClick={() => setShowAuthCode(!showAuthCode)}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2 text-gray-500 hover:text-gray-700"
                  >
                    {showAuthCode ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                  </button>
                </div>
                
                <div className="text-xs text-gray-500 bg-gray-100 dark:bg-gray-700 p-2 rounded">
                  Demo Code: 123456
                </div>
                
                <div className="flex space-x-3">
                  <button
                    onClick={() => {
                      setShowAuthModal(false);
                      setAuthCode('');
                      setSelectedDrone(null);
                    }}
                    className="flex-1 px-4 py-3 border border-gray-300 text-gray-700 dark:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleAuthentication}
                    disabled={authCode.length !== 6}
                    className="flex-1 px-4 py-3 bg-red-500 text-white rounded-xl hover:bg-red-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                  >
                    Authenticate
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EmergencyLockdownTab;