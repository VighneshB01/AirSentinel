import React, { useState } from 'react';
import { 
  Shield, 
  Plus, 
  Edit, 
  Trash2, 
  AlertTriangle, 
  CheckCircle,
  MapPin,
  Eye,
  Settings
} from 'lucide-react';

const GeofencingSimulation: React.FC = () => {
  const [geofences] = useState([
    {
      id: 1,
      name: 'Campus Safe Zone',
      type: 'safe',
      status: 'active',
      breaches: 0,
      color: '#10b981'
    },
    {
      id: 2,
      name: 'Restricted Area - Admin Block',
      type: 'restricted',
      status: 'active',
      breaches: 2,
      color: '#ef4444'
    },
    {
      id: 3,
      name: 'Monitoring Zone - Library',
      type: 'monitoring',
      status: 'active',
      breaches: 0,
      color: '#3b82f6'
    },
    {
      id: 4,
      name: 'Emergency Landing Zone',
      type: 'emergency',
      status: 'active',
      breaches: 1,
      color: '#f59e0b'
    }
  ]);

  const [recentBreaches] = useState([
    {
      id: 1,
      drone: 'DRONE-003',
      zone: 'Restricted Area - Admin Block',
      time: new Date(Date.now() - 300000),
      severity: 'HIGH',
      status: 'resolved'
    },
    {
      id: 2,
      drone: 'DRONE-007',
      zone: 'Emergency Landing Zone',
      time: new Date(Date.now() - 600000),
      severity: 'MEDIUM',
      status: 'investigating'
    },
    {
      id: 3,
      drone: 'DRONE-003',
      zone: 'Restricted Area - Admin Block',
      time: new Date(Date.now() - 900000),
      severity: 'HIGH',
      status: 'resolved'
    }
  ]);

  return (
    <div className="space-y-6 slide-in-up">
      {/* Header */}
      <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg pulse-glow">
                <Shield className="w-6 h-6 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse status-online"></div>
            </div>
            <div>
              <h2 className="text-3xl font-bold gradient-text">Geofencing Control</h2>
              <p className="text-gray-600 dark:text-gray-400 text-lg">
                Zone management and breach detection
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <button className="btn-3d flex items-center space-x-2 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white px-6 py-3 rounded-xl font-medium transition-all duration-300 shadow-lg shadow-green-500/25 ripple">
              <Plus className="w-5 h-5" />
              <span>Create Zone</span>
            </button>
          </div>
        </div>
      </div>

      {/* Statistics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 stagger-animation">
        <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border" style={{'--stagger-delay': 0} as React.CSSProperties}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Active Zones</p>
              <p className="text-3xl font-bold text-blue-500 neon-glow animate-counter">
                {geofences.length}
              </p>
              <div className="flex items-center mt-2">
                <Shield className="w-4 h-4 text-blue-500 mr-2" />
                <span className="text-xs text-blue-500 font-medium">Protected</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center shadow-lg float-animation">
              <Shield className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border" style={{'--stagger-delay': 1} as React.CSSProperties}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Total Breaches</p>
              <p className="text-3xl font-bold text-red-500 neon-glow animate-counter">
                {geofences.reduce((sum, zone) => sum + zone.breaches, 0)}
              </p>
              <div className="flex items-center mt-2">
                <AlertTriangle className="w-4 h-4 text-red-500 mr-2" />
                <span className="text-xs text-red-500 font-medium">Violations</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-red-500 to-pink-500 rounded-xl flex items-center justify-center shadow-lg float-animation">
              <AlertTriangle className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border" style={{'--stagger-delay': 2} as React.CSSProperties}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Safe Zones</p>
              <p className="text-3xl font-bold text-green-500 neon-glow animate-counter">
                {geofences.filter(z => z.type === 'safe').length}
              </p>
              <div className="flex items-center mt-2">
                <CheckCircle className="w-4 h-4 text-green-500 mr-2" />
                <span className="text-xs text-green-500 font-medium">Secure</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center shadow-lg float-animation">
              <CheckCircle className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>

        <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border" style={{'--stagger-delay': 3} as React.CSSProperties}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">Restricted</p>
              <p className="text-3xl font-bold text-orange-500 neon-glow animate-counter">
                {geofences.filter(z => z.type === 'restricted').length}
              </p>
              <div className="flex items-center mt-2">
                <Shield className="w-4 h-4 text-orange-500 mr-2" />
                <span className="text-xs text-orange-500 font-medium">No-Fly</span>
              </div>
            </div>
            <div className="w-12 h-12 bg-gradient-to-br from-orange-500 to-red-500 rounded-xl flex items-center justify-center shadow-lg float-animation">
              <Shield className="w-6 h-6 text-white" />
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Geofence List */}
        <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-xl font-bold gradient-text">Active Geofences</h3>
            </div>
          </div>

          <div className="space-y-4">
            {geofences.map((zone, index) => (
              <div 
                key={zone.id}
                className="glass-morphism rounded-xl p-4 hover:scale-105 transition-all duration-300"
                style={{'--stagger-delay': index} as React.CSSProperties}
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <div 
                      className="w-4 h-4 rounded-full"
                      style={{ backgroundColor: zone.color }}
                    ></div>
                    <div>
                      <h4 className="font-semibold text-white">{zone.name}</h4>
                      <p className="text-sm text-gray-400 capitalize">{zone.type} zone</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center space-x-3">
                    <div className="text-right">
                      <p className="text-sm font-medium text-white">{zone.breaches} breaches</p>
                      <p className={`text-xs ${zone.status === 'active' ? 'text-green-400' : 'text-gray-400'}`}>
                        {zone.status}
                      </p>
                    </div>
                    
                    <div className="flex space-x-1">
                      <button className="p-2 rounded-lg hover:bg-white/10 transition-colors">
                        <Eye className="w-4 h-4 text-blue-400" />
                      </button>
                      <button className="p-2 rounded-lg hover:bg-white/10 transition-colors">
                        <Edit className="w-4 h-4 text-yellow-400" />
                      </button>
                      <button className="p-2 rounded-lg hover:bg-white/10 transition-colors">
                        <Trash2 className="w-4 h-4 text-red-400" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Recent Breaches */}
        <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-pink-500 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-xl font-bold gradient-text">Recent Breaches</h3>
            </div>
          </div>

          <div className="space-y-4 max-h-96 overflow-y-auto custom-scrollbar">
            {recentBreaches.map((breach, index) => (
              <div 
                key={breach.id}
                className={`glass-morphism rounded-xl p-4 border-l-4 ${
                  breach.severity === 'HIGH' ? 'border-red-500' :
                  breach.severity === 'MEDIUM' ? 'border-yellow-500' : 'border-blue-500'
                }`}
                style={{'--stagger-delay': index} as React.CSSProperties}
              >
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center space-x-2 mb-2">
                      <MapPin className="w-4 h-4 text-blue-400" />
                      <span className="font-semibold text-white">{breach.drone}</span>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        breach.severity === 'HIGH' ? 'bg-red-500/20 text-red-400' :
                        breach.severity === 'MEDIUM' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-blue-500/20 text-blue-400'
                      }`}>
                        {breach.severity}
                      </span>
                    </div>
                    <p className="text-sm text-gray-300 mb-2">{breach.zone}</p>
                    <div className="flex items-center justify-between">
                      <p className="text-xs text-gray-500">
                        {breach.time.toLocaleTimeString()}
                      </p>
                      <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                        breach.status === 'resolved' ? 'bg-green-500/20 text-green-400' :
                        breach.status === 'investigating' ? 'bg-yellow-500/20 text-yellow-400' :
                        'bg-red-500/20 text-red-400'
                      }`}>
                        {breach.status}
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
  );
};

export default GeofencingSimulation;