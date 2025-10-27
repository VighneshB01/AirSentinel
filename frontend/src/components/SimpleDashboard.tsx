import React, { useState } from 'react';
import { 
  MapPin, 
  Shield, 
  Route, 
  BarChart3, 
  Menu, 
  Sun, 
  Moon, 
  Bell,
  Settings,
  User,
  Search,
  Zap,
  Activity,
  Globe,
  Layers,
  Navigation,
  Battery,
  Thermometer,
  Wind,
  Eye,
  AlertTriangle,
  CheckCircle,
  Clock,
  TrendingUp,
  Wifi,
  Satellite
} from 'lucide-react';

export type TabType = 'live-tracking' | 'geofencing' | 'route-analysis' | 'emergency-lockdown' | 'analytics';

interface Tab {
  id: TabType;
  label: string;
  icon: React.ReactNode;
  description: string;
  color: string;
}

const tabs: Tab[] = [
  { 
    id: 'live-tracking', 
    label: 'Live Tracking', 
    icon: <MapPin className="w-5 h-5" />, 
    description: 'Real-time drone monitoring',
    color: 'from-blue-500 to-cyan-500'
  },
  { 
    id: 'geofencing', 
    label: 'Geofencing', 
    icon: <Shield className="w-5 h-5" />, 
    description: 'Zone management & alerts',
    color: 'from-purple-500 to-pink-500'
  },
  { 
    id: 'route-analysis', 
    label: 'Route Analysis', 
    icon: <Route className="w-5 h-5" />, 
    description: 'Flight path optimization',
    color: 'from-green-500 to-emerald-500'
  },
  { 
    id: 'emergency-lockdown', 
    label: 'Emergency Lockdown', 
    icon: <AlertTriangle className="w-5 h-5" />, 
    description: 'Drone security & lockdown',
    color: 'from-red-500 to-pink-500'
  },
  { 
    id: 'analytics', 
    label: 'Analytics', 
    icon: <BarChart3 className="w-5 h-5" />, 
    description: 'Performance insights',
    color: 'from-indigo-500 to-purple-500'
  }
];

const SimpleDashboard: React.FC = () => {
  const [activeTab, setActiveTab] = useState<TabType>('live-tracking');
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'live-tracking':
        return (
          <div className="space-y-6 slide-in-up">
            <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border">
              <h2 className="text-2xl font-bold gradient-text mb-4">Live Drone Tracking</h2>
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="glass-morphism rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold text-white">Drone Alpha-01</h3>
                      <span className="px-2 py-1 bg-green-500 text-white rounded-full text-xs">Active</span>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-300">Battery:</span>
                        <span className="text-green-400">87%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-300">Altitude:</span>
                        <span className="text-blue-400">120m</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-300">Speed:</span>
                        <span className="text-yellow-400">15 m/s</span>
                      </div>
                    </div>
                  </div>
                  
                  <div className="glass-morphism rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold text-white">Drone Beta-02</h3>
                      <span className="px-2 py-1 bg-yellow-500 text-white rounded-full text-xs">Warning</span>
                    </div>
                    <div className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <span className="text-gray-300">Battery:</span>
                        <span className="text-yellow-400">23%</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-300">Altitude:</span>
                        <span className="text-blue-400">95m</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-300">Speed:</span>
                        <span className="text-yellow-400">8 m/s</span>
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="glass-morphism rounded-xl p-4 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-32 h-32 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center mb-4 mx-auto">
                      <MapPin className="w-16 h-16 text-white" />
                    </div>
                    <p className="text-white font-medium">Interactive Map</p>
                    <p className="text-gray-400 text-sm">Real-time drone positions</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      
      case 'geofencing':
        return (
          <div className="space-y-6 slide-in-up">
            <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border">
              <h2 className="text-2xl font-bold gradient-text mb-4">Geofencing Control</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="glass-morphism rounded-xl p-4">
                    <h3 className="font-semibold text-white mb-3">Active Zones</h3>
                    <div className="space-y-2">
                      <div className="flex items-center justify-between p-2 bg-green-500/20 rounded-lg">
                        <span className="text-green-400">Campus Safe Zone</span>
                        <CheckCircle className="w-4 h-4 text-green-400" />
                      </div>
                      <div className="flex items-center justify-between p-2 bg-red-500/20 rounded-lg">
                        <span className="text-red-400">Restricted Area</span>
                        <AlertTriangle className="w-4 h-4 text-red-400" />
                      </div>
                      <div className="flex items-center justify-between p-2 bg-blue-500/20 rounded-lg">
                        <span className="text-blue-400">Monitoring Zone</span>
                        <Eye className="w-4 h-4 text-blue-400" />
                      </div>
                    </div>
                  </div>
                </div>
                
                <div className="glass-morphism rounded-xl p-4 flex items-center justify-center">
                  <div className="text-center">
                    <div className="w-32 h-32 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mb-4 mx-auto">
                      <Shield className="w-16 h-16 text-white" />
                    </div>
                    <p className="text-white font-medium">Zone Management</p>
                    <p className="text-gray-400 text-sm">Create and monitor geofences</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        );
      
      case 'emergency-lockdown':
        return (
          <div className="space-y-6 slide-in-up">
            <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border">
              <h2 className="text-2xl font-bold gradient-text mb-4">Emergency Lockdown</h2>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="glass-morphism rounded-xl p-4 text-center">
                  <div className="w-16 h-16 bg-green-500 rounded-full flex items-center justify-center mx-auto mb-3">
                    <CheckCircle className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="font-semibold text-white mb-2">Active Drones</h3>
                  <p className="text-3xl font-bold text-green-400">8</p>
                </div>
                
                <div className="glass-morphism rounded-xl p-4 text-center">
                  <div className="w-16 h-16 bg-yellow-500 rounded-full flex items-center justify-center mx-auto mb-3">
                    <AlertTriangle className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="font-semibold text-white mb-2">Warnings</h3>
                  <p className="text-3xl font-bold text-yellow-400">2</p>
                </div>
                
                <div className="glass-morphism rounded-xl p-4 text-center">
                  <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-3">
                    <Shield className="w-8 h-8 text-white" />
                  </div>
                  <h3 className="font-semibold text-white mb-2">Locked</h3>
                  <p className="text-3xl font-bold text-red-400">0</p>
                </div>
              </div>
              
              <div className="mt-6 text-center">
                <button className="btn-3d bg-gradient-to-r from-red-500 to-pink-500 hover:from-red-600 hover:to-pink-600 text-white px-8 py-3 rounded-xl font-medium transition-all duration-300 shadow-lg shadow-red-500/25 ripple">
                  Emergency Lock All
                </button>
              </div>
            </div>
          </div>
        );
      
      default:
        return (
          <div className="space-y-6 slide-in-up">
            <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border">
              <h2 className="text-2xl font-bold gradient-text mb-4">Coming Soon</h2>
              <p className="text-gray-300">This feature is under development.</p>
            </div>
          </div>
        );
    }
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      isDarkMode 
        ? 'bg-gradient-to-br from-gray-900 via-blue-900 to-purple-900' 
        : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50'
    }`}>
      {/* Sidebar */}
      <div className={`fixed left-0 top-0 h-full z-50 transition-all duration-300 ${
        sidebarCollapsed ? 'w-20' : 'w-80'
      }`}>
        <div className="h-full glass-morphism border-r border-white/10 backdrop-blur-xl">
          {/* Header */}
          <div className="p-6 border-b border-white/10">
            <div className="flex items-center justify-between">
              {!sidebarCollapsed && (
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-xl flex items-center justify-center">
                    <Satellite className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h1 className="text-xl font-bold gradient-text">AirSentinel</h1>
                    <p className="text-xs text-gray-400">Drone Monitoring</p>
                  </div>
                </div>
              )}
              <button
                onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                <Menu className="w-5 h-5 text-white" />
              </button>
            </div>
          </div>

          {/* Navigation */}
          <div className="p-4 space-y-2">
            {tabs.map((tab, index) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`w-full text-left p-3 rounded-xl transition-all duration-300 group ${
                  activeTab === tab.id
                    ? 'bg-gradient-to-r ' + tab.color + ' text-white shadow-lg'
                    : 'hover:bg-white/10 text-gray-300 hover:text-white'
                }`}
                style={{'--stagger-delay': index} as React.CSSProperties}
              >
                <div className="flex items-center space-x-3">
                  <div className={`p-2 rounded-lg transition-colors ${
                    activeTab === tab.id ? 'bg-white/20' : 'bg-white/10'
                  }`}>
                    {tab.icon}
                  </div>
                  {!sidebarCollapsed && (
                    <div className="flex-1">
                      <p className="font-medium">{tab.label}</p>
                      <p className="text-xs opacity-70">{tab.description}</p>
                    </div>
                  )}
                </div>
              </button>
            ))}
          </div>

          {/* Footer */}
          <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-white/10">
            <div className="flex items-center justify-between">
              {!sidebarCollapsed && (
                <div className="flex items-center space-x-3">
                  <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-blue-500 rounded-full flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-white">Admin</p>
                    <p className="text-xs text-gray-400">System Operator</p>
                  </div>
                </div>
              )}
              <button
                onClick={() => setIsDarkMode(!isDarkMode)}
                className="p-2 rounded-lg hover:bg-white/10 transition-colors"
              >
                {isDarkMode ? (
                  <Sun className="w-4 h-4 text-yellow-400" />
                ) : (
                  <Moon className="w-4 h-4 text-blue-400" />
                )}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className={`transition-all duration-300 ${
        sidebarCollapsed ? 'ml-20' : 'ml-80'
      }`}>
        {/* Top Bar */}
        <div className="sticky top-0 z-40 glass-morphism border-b border-white/10 backdrop-blur-xl">
          <div className="px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div>
                  <h2 className="text-2xl font-bold gradient-text">
                    {tabs.find(tab => tab.id === activeTab)?.label}
                  </h2>
                  <p className="text-gray-400">
                    {tabs.find(tab => tab.id === activeTab)?.description}
                  </p>
                </div>
              </div>

              <div className="flex items-center space-x-4">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search..."
                    className="pl-10 pr-4 py-2 bg-white/10 border border-white/20 rounded-lg text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500"
                  />
                </div>
                
                <button className="relative p-2 rounded-lg hover:bg-white/10 transition-colors">
                  <Bell className="w-5 h-5 text-white" />
                  <div className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full"></div>
                </button>
                
                <button className="p-2 rounded-lg hover:bg-white/10 transition-colors">
                  <Settings className="w-5 h-5 text-white" />
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Content Area */}
        <div className="p-6">
          {renderTabContent()}
        </div>
      </div>
    </div>
  );
};

export default SimpleDashboard;