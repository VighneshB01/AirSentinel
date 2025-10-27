import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  MapPin, 
  Shield, 
  Route, 
  Link, 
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
import LiveTrackingTabOSM from './tabs/LiveTrackingTabOSM';
import LiveTrackingSimulation from './tabs/LiveTrackingSimulation';
import GeofencingTab from './tabs/GeofencingTab';
import GeofencingSimulation from './tabs/GeofencingSimulation';
import RouteAnalysisTab from './tabs/RouteAnalysisTab';
import EmergencyLockdownTab from './tabs/EmergencyLockdownTab';
import EmergencyLockdownSimulation from './tabs/EmergencyLockdownSimulation';
import AnalyticsTab from './tabs/AnalyticsTab';
import AnalyticsSimulation from './tabs/AnalyticsSimulation';
import { useSensorData } from '../hooks/useSensorData';
import { useAlerts } from '../hooks/useAlerts';
import { useSimulation } from '../hooks/useSimulation';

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
    icon: <Zap className="w-5 h-5" />, 
    description: 'Drone security & lockdown',
    color: 'from-orange-500 to-red-500'
  },
  { 
    id: 'analytics', 
    label: 'Analytics', 
    icon: <BarChart3 className="w-5 h-5" />, 
    description: 'Performance insights',
    color: 'from-indigo-500 to-purple-500'
  }
];

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<TabType>('live-tracking');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('airsentinel-dark-mode');
    return saved ? JSON.parse(saved) : false;
  });
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notifications, setNotifications] = useState(3);
  const [isLoading, setIsLoading] = useState(true);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  // Get sensor data and alerts
  const { data: sensorData, loading: sensorLoading } = useSensorData({ limit: 50 });
  const { alerts, unacknowledgedCount } = useAlerts({ limit: 10 });
  
  // Simulation hook for demo data
  const simulation = useSimulation({
    droneCount: 8,
    updateInterval: 3000,
    centerLat: 29.8660,
    centerLng: 77.8946,
    radius: 0.015
  });

  // Initialize loading state
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  // Handle dark mode toggle
  useEffect(() => {
    localStorage.setItem('airsentinel-dark-mode', JSON.stringify(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  // Handle URL-based tab routing
  useEffect(() => {
    const searchParams = new URLSearchParams(location.search);
    const tab = searchParams.get('tab') as TabType;
    if (tab && tabs.find(t => t.id === tab)) {
      setActiveTab(tab);
    }
  }, [location.search]);

  // 3D Background Animation
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    const particles: Array<{
      x: number;
      y: number;
      z: number;
      vx: number;
      vy: number;
      vz: number;
      size: number;
      opacity: number;
    }> = [];

    // Create particles
    for (let i = 0; i < 100; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        z: Math.random() * 1000,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        vz: Math.random() * 2 + 1,
        size: Math.random() * 2 + 1,
        opacity: Math.random() * 0.5 + 0.2
      });
    }

    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);

      particles.forEach((particle, index) => {
        // Update position
        particle.x += particle.vx;
        particle.y += particle.vy;
        particle.z -= particle.vz;

        // Reset particle if it goes off screen
        if (particle.z <= 0) {
          particle.z = 1000;
          particle.x = Math.random() * canvas.width;
          particle.y = Math.random() * canvas.height;
        }

        // Calculate 3D projection
        const scale = 200 / particle.z;
        const x2d = particle.x * scale + canvas.width / 2;
        const y2d = particle.y * scale + canvas.height / 2;
        const size2d = particle.size * scale;

        // Draw particle
        ctx.beginPath();
        ctx.arc(x2d, y2d, size2d, 0, Math.PI * 2);
        ctx.fillStyle = darkMode 
          ? `rgba(59, 130, 246, ${particle.opacity * scale})` 
          : `rgba(99, 102, 241, ${particle.opacity * scale})`;
        ctx.fill();

        // Connect nearby particles
        particles.slice(index + 1).forEach(otherParticle => {
          const dx = particle.x - otherParticle.x;
          const dy = particle.y - otherParticle.y;
          const distance = Math.sqrt(dx * dx + dy * dy);

          if (distance < 100) {
            const otherScale = 200 / otherParticle.z;
            const otherX2d = otherParticle.x * otherScale + canvas.width / 2;
            const otherY2d = otherParticle.y * otherScale + canvas.height / 2;

            ctx.beginPath();
            ctx.moveTo(x2d, y2d);
            ctx.lineTo(otherX2d, otherY2d);
            ctx.strokeStyle = darkMode 
              ? `rgba(59, 130, 246, ${0.1 * scale * otherScale})` 
              : `rgba(99, 102, 241, ${0.1 * scale * otherScale})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        });
      });

      requestAnimationFrame(animate);
    };

    animate();

    const handleResize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };

    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, [darkMode]);

  // Handle tab change with URL update and animation
  const handleTabChange = (tabId: TabType) => {
    setActiveTab(tabId);
    navigate(`/dashboard?tab=${tabId}`, { replace: true });
  };

  // Get dashboard statistics - use simulation data when available
  const stats = React.useMemo(() => {
    // Prefer simulation data when available
    if (simulation.droneData.length > 0) {
      return {
        latest: simulation.droneData[0],
        avgCO2: simulation.stats.avgCO2,
        avgBattery: simulation.stats.avgBattery,
        activeDrones: simulation.stats.totalDrones,
        totalReadings: simulation.droneData.length,
        criticalAlerts: simulation.stats.unacknowledgedAlerts,
        lastUpdate: new Date()
      };
    }
    
    // Fallback to sensor data
    if (!sensorData.length) return null;

    const latest = sensorData[0];
    const avgCO2 = sensorData.reduce((sum, reading) => sum + reading.co2_level, 0) / sensorData.length;
    const avgBattery = sensorData.reduce((sum, reading) => sum + reading.battery_percent, 0) / sensorData.length;
    const activeDrones = new Set(sensorData.map(reading => reading.device_id)).size;
    const criticalAlerts = alerts.filter(alert => alert.severity === 'CRITICAL' && !alert.acknowledged).length;

    return {
      latest,
      avgCO2: Math.round(avgCO2),
      avgBattery: Math.round(avgBattery),
      activeDrones,
      totalReadings: sensorData.length,
      criticalAlerts,
      lastUpdate: latest?.timestamp?.toDate() || new Date()
    };
  }, [sensorData, alerts, simulation.droneData, simulation.stats]);

  const renderTabContent = () => {
    switch (activeTab) {
      case 'live-tracking':
        return <LiveTrackingSimulation />;
      case 'geofencing':
        return <GeofencingSimulation />;
      case 'route-analysis':
        return <RouteAnalysisTab />;
      case 'emergency-lockdown':
        return <EmergencyLockdownSimulation />;
      case 'analytics':
        return <AnalyticsSimulation />;
      default:
        return <LiveTrackingSimulation />;
    }
  };

  // Loading screen
  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-indigo-900 flex items-center justify-center">
        <div className="text-center">
          <div className="relative">
            <div className="w-32 h-32 border-4 border-blue-200 border-t-blue-500 rounded-full animate-spin mx-auto mb-8"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <Satellite className="w-12 h-12 text-blue-400 animate-pulse" />
            </div>
          </div>
          <h2 className="text-3xl font-bold text-white mb-4">AirSentinel</h2>
          <p className="text-blue-200 text-lg">Initializing drone monitoring system...</p>
          <div className="mt-8 flex justify-center space-x-2">
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
            <div className="w-2 h-2 bg-blue-400 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen relative overflow-hidden transition-all duration-500 ${
      darkMode 
        ? 'bg-gradient-to-br from-gray-900 via-slate-900 to-gray-800 text-white' 
        : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 text-gray-900'
    }`}>
      {/* 3D Background Canvas */}
      <canvas
        ref={canvasRef}
        className="fixed inset-0 pointer-events-none opacity-30"
        style={{ zIndex: 0 }}
      />

      {/* Modern Navbar */}
      <nav className={`relative z-50 ${
        darkMode 
          ? 'bg-gray-900/80 border-gray-700' 
          : 'bg-white/80 border-gray-200'
      } backdrop-blur-xl border-b transition-all duration-300`}>
        <div className="px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo and Brand */}
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setSidebarOpen(!sidebarOpen)}
                className={`p-2 rounded-xl transition-all duration-200 hover:scale-110 ${
                  darkMode 
                    ? 'hover:bg-gray-800 text-gray-300 hover:text-white' 
                    : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'
                }`}
              >
                <Menu className="w-6 h-6" />
              </button>
              <div className="flex items-center space-x-3">
                <div className="relative">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl flex items-center justify-center shadow-lg">
                    <Satellite className="w-6 h-6 text-white" />
                  </div>
                  <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse"></div>
                </div>
                <div>
                  <h1 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                    AirSentinel
                  </h1>
                  <p className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    Drone Monitoring System
                  </p>
                </div>
              </div>
            </div>

            {/* Search Bar */}
            <div className="hidden md:flex flex-1 max-w-md mx-8">
              <div className="relative w-full">
                <Search className={`absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 ${
                  darkMode ? 'text-gray-400' : 'text-gray-500'
                }`} />
                <input
                  type="text"
                  placeholder="Search drones, locations..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`w-full pl-10 pr-4 py-2 rounded-xl border transition-all duration-200 focus:ring-2 focus:ring-blue-500 focus:border-transparent ${
                    darkMode 
                      ? 'bg-gray-800 border-gray-700 text-white placeholder-gray-400' 
                      : 'bg-white border-gray-300 text-gray-900 placeholder-gray-500'
                  }`}
                />
              </div>
            </div>

            {/* Right Side Controls */}
            <div className="flex items-center space-x-3">
              {/* Status Indicators */}
              {stats && (
                <div className="hidden lg:flex items-center space-x-4 mr-4">
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                      {stats.activeDrones} Drones
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Activity className={`w-4 h-4 ${stats.avgCO2 > 600 ? 'text-red-500' : 'text-green-500'}`} />
                    <span className={`text-sm font-medium ${darkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                      {stats.avgCO2} PPM
                    </span>
                  </div>
                </div>
              )}

              {/* Notifications */}
              <button className={`relative p-2 rounded-xl transition-all duration-200 hover:scale-110 ${
                darkMode 
                  ? 'hover:bg-gray-800 text-gray-300 hover:text-white' 
                  : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'
              }`}>
                <Bell className="w-5 h-5" />
                {unacknowledgedCount > 0 && (
                  <span className="absolute -top-1 -right-1 w-5 h-5 bg-red-500 text-white text-xs rounded-full flex items-center justify-center animate-bounce">
                    {unacknowledgedCount}
                  </span>
                )}
              </button>

              {/* Dark Mode Toggle */}
              <button
                onClick={() => setDarkMode(!darkMode)}
                className={`p-2 rounded-xl transition-all duration-200 hover:scale-110 ${
                  darkMode 
                    ? 'hover:bg-gray-800 text-yellow-400 hover:text-yellow-300' 
                    : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'
                }`}
              >
                {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
              </button>

              {/* Settings */}
              <button className={`p-2 rounded-xl transition-all duration-200 hover:scale-110 ${
                darkMode 
                  ? 'hover:bg-gray-800 text-gray-300 hover:text-white' 
                  : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'
              }`}>
                <Settings className="w-5 h-5" />
              </button>

              {/* User Profile */}
              <button className={`p-2 rounded-xl transition-all duration-200 hover:scale-110 ${
                darkMode 
                  ? 'hover:bg-gray-800 text-gray-300 hover:text-white' 
                  : 'hover:bg-gray-100 text-gray-600 hover:text-gray-900'
              }`}>
                <User className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="flex relative z-10">
        {/* Modern Sidebar */}
        <aside className={`fixed inset-y-0 left-0 z-40 w-80 transform transition-transform duration-300 ease-in-out ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        } lg:translate-x-0 lg:static lg:inset-0`}>
          <div className={`h-full ${
            darkMode 
              ? 'bg-gray-900/95 border-gray-700' 
              : 'bg-white/95 border-gray-200'
          } backdrop-blur-xl border-r`}>
            <div className="flex flex-col h-full">
              {/* Sidebar Header */}
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-lg font-semibold mb-4">System Overview</h2>
                
                {/* Quick Stats */}
                {stats && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className={`p-3 rounded-xl ${
                      darkMode ? 'bg-gray-800' : 'bg-gray-50'
                    }`}>
                      <div className="flex items-center space-x-2">
                        <Navigation className="w-4 h-4 text-blue-500" />
                        <span className="text-sm font-medium">Drones</span>
                      </div>
                      <p className="text-2xl font-bold text-blue-500">{stats.activeDrones}</p>
                    </div>
                    
                    <div className={`p-3 rounded-xl ${
                      darkMode ? 'bg-gray-800' : 'bg-gray-50'
                    }`}>
                      <div className="flex items-center space-x-2">
                        <AlertTriangle className={`w-4 h-4 ${stats.criticalAlerts > 0 ? 'text-red-500' : 'text-green-500'}`} />
                        <span className="text-sm font-medium">Alerts</span>
                      </div>
                      <p className={`text-2xl font-bold ${stats.criticalAlerts > 0 ? 'text-red-500' : 'text-green-500'}`}>
                        {stats.criticalAlerts}
                      </p>
                    </div>
                    
                    <div className={`p-3 rounded-xl ${
                      darkMode ? 'bg-gray-800' : 'bg-gray-50'
                    }`}>
                      <div className="flex items-center space-x-2">
                        <Thermometer className={`w-4 h-4 ${
                          stats.avgCO2 > 600 ? 'text-red-500' : 
                          stats.avgCO2 > 400 ? 'text-yellow-500' : 'text-green-500'
                        }`} />
                        <span className="text-sm font-medium">CO₂</span>
                      </div>
                      <p className={`text-2xl font-bold ${
                        stats.avgCO2 > 600 ? 'text-red-500' : 
                        stats.avgCO2 > 400 ? 'text-yellow-500' : 'text-green-500'
                      }`}>
                        {stats.avgCO2}
                      </p>
                    </div>
                    
                    <div className={`p-3 rounded-xl ${
                      darkMode ? 'bg-gray-800' : 'bg-gray-50'
                    }`}>
                      <div className="flex items-center space-x-2">
                        <Battery className={`w-4 h-4 ${
                          stats.avgBattery > 60 ? 'text-green-500' : 
                          stats.avgBattery > 30 ? 'text-yellow-500' : 'text-red-500'
                        }`} />
                        <span className="text-sm font-medium">Battery</span>
                      </div>
                      <p className={`text-2xl font-bold ${
                        stats.avgBattery > 60 ? 'text-green-500' : 
                        stats.avgBattery > 30 ? 'text-yellow-500' : 'text-red-500'
                      }`}>
                        {stats.avgBattery}%
                      </p>
                    </div>
                  </div>
                )}
              </div>

              {/* Recent Activity */}
              <div className="flex-1 p-6 overflow-y-auto">
                <h3 className="text-sm font-semibold mb-4 flex items-center">
                  <Clock className="w-4 h-4 mr-2" />
                  Recent Activity
                </h3>
                
                <div className="space-y-3">
                  {alerts.slice(0, 5).map((alert, index) => (
                    <div key={alert.id} className={`p-3 rounded-lg border-l-4 ${
                      alert.severity === 'CRITICAL' 
                        ? 'border-red-500 bg-red-50 dark:bg-red-900/20' 
                        : alert.severity === 'DANGER'
                        ? 'border-orange-500 bg-orange-50 dark:bg-orange-900/20'
                        : 'border-yellow-500 bg-yellow-50 dark:bg-yellow-900/20'
                    }`}>
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <p className="text-sm font-medium">{alert.message}</p>
                          <p className="text-xs text-gray-500 mt-1">
                            {alert.timestamp.toDate().toLocaleTimeString()}
                          </p>
                        </div>
                        {alert.acknowledged ? (
                          <CheckCircle className="w-4 h-4 text-green-500 mt-1" />
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-red-500 mt-1" />
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Connection Status */}
              <div className="p-6 border-t border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <Wifi className="w-4 h-4 text-green-500" />
                    <span className="text-sm font-medium">Connected</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
                    <span className="text-xs text-gray-500">Live</span>
                  </div>
                </div>
                {stats && (
                  <p className="text-xs text-gray-500 mt-1">
                    Last update: {stats.lastUpdate.toLocaleTimeString()}
                  </p>
                )}
              </div>
            </div>
          </div>
        </aside>

        {/* Main Content */}
        <main className={`flex-1 transition-all duration-300 ${
          sidebarOpen ? 'lg:ml-0' : 'ml-0'
        }`}>
          {/* 3D Tab Navigation */}
          <div className={`${
            darkMode ? 'bg-gray-800/50 border-gray-700' : 'bg-white/50 border-gray-200'
          } backdrop-blur-xl border-b sticky top-16 z-30`}>
            <div className="px-6 py-4">
              <div className="flex space-x-2 overflow-x-auto">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => handleTabChange(tab.id)}
                    className={`group relative flex items-center space-x-3 px-6 py-4 rounded-2xl font-medium text-sm whitespace-nowrap transition-all duration-300 transform hover:scale-105 ${
                      activeTab === tab.id
                        ? `bg-gradient-to-r ${tab.color} text-white shadow-lg shadow-blue-500/25`
                        : darkMode
                          ? 'bg-gray-800/50 text-gray-300 hover:bg-gray-700/50 hover:text-white'
                          : 'bg-white/50 text-gray-600 hover:bg-white/80 hover:text-gray-900'
                    }`}
                  >
                    <div className={`transition-all duration-300 ${
                      activeTab === tab.id ? 'scale-110' : 'group-hover:scale-110'
                    }`}>
                      {tab.icon}
                    </div>
                    <div className="text-left">
                      <div className="font-semibold">{tab.label}</div>
                      <div className={`text-xs opacity-75 ${
                        activeTab === tab.id ? 'text-white/80' : 'text-gray-500'
                      }`}>
                        {tab.description}
                      </div>
                    </div>
                    
                    {/* Active indicator */}
                    {activeTab === tab.id && (
                      <div className="absolute inset-0 rounded-2xl bg-gradient-to-r from-white/20 to-transparent pointer-events-none"></div>
                    )}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Tab Content with 3D Effects */}
          <div className="p-6">
            <div className="transform transition-all duration-500 hover:scale-[1.01]">
              {renderTabContent()}
            </div>
          </div>
        </main>
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black/50 backdrop-blur-sm z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Floating Action Button */}
      <button className={`fixed bottom-6 right-6 w-14 h-14 rounded-full shadow-2xl transition-all duration-300 hover:scale-110 z-50 ${
        darkMode 
          ? 'bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500' 
          : 'bg-gradient-to-r from-blue-500 to-purple-500 hover:from-blue-600 hover:to-purple-600'
      }`}>
        <Zap className="w-6 h-6 text-white mx-auto" />
      </button>
    </div>
  );
};

export default Dashboard;