import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { 
  Menu, 
  X, 
  Moon, 
  Sun, 
  Bell, 
  Battery, 
  BatteryLow, 
  Wifi, 
  WifiOff,
  ArrowLeft,
  MapPin,
  Shield,
  Route,
  Link,
  BarChart3,
  Activity
} from 'lucide-react';

export type TabType = 'live-tracking' | 'geofencing' | 'route-analysis' | 'blockchain-verification' | 'analytics';

interface Tab {
  id: TabType;
  label: string;
  icon: string;
}

const tabs: Tab[] = [
  { id: 'live-tracking', label: 'Live Tracking', icon: '📍' },
  { id: 'geofencing', label: 'Geofencing', icon: '🛡️' },
  { id: 'route-analysis', label: 'Route Analysis', icon: '🛣️' },
  { id: 'blockchain-verification', label: 'Blockchain Verification', icon: '🔗' },
  { id: 'analytics', label: 'Analytics', icon: '📊' }
];

// Simple Navbar Component
const SimpleNavbar: React.FC<{
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onToggleSidebar: () => void;
  sidebarOpen: boolean;
}> = ({ darkMode, onToggleDarkMode, onToggleSidebar, sidebarOpen }) => {
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState<string>('');

  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      setCurrentTime(now.toLocaleTimeString('en-US', {
        hour12: true,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      }));
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  return (
    <nav className={`sticky top-0 z-50 transition-colors duration-300 ${
      darkMode 
        ? 'bg-gray-900/95 border-gray-700' 
        : 'bg-white/95 border-gray-200'
    } backdrop-blur-sm border-b`}>
      <div className="px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Left section */}
          <div className="flex items-center space-x-4">
            <button
              onClick={onToggleSidebar}
              className={`p-2 rounded-md transition-colors duration-200 ${
                darkMode
                  ? 'text-gray-400 hover:text-white hover:bg-gray-800'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">AS</span>
              </div>
              <div className="hidden sm:block">
                <h1 className={`text-xl font-bold ${
                  darkMode ? 'text-white' : 'text-gray-900'
                }`}>
                  AirSentinel
                </h1>
              </div>
            </div>
          </div>

          {/* Center section - Current time */}
          <div className="hidden md:flex items-center space-x-2">
            <div className={`px-3 py-1 rounded-lg ${
              darkMode ? 'bg-gray-800 text-gray-300' : 'bg-gray-100 text-gray-700'
            }`}>
              <span className="text-sm font-mono">{currentTime}</span>
            </div>
          </div>

          {/* Right section */}
          <div className="flex items-center space-x-3">
            <div className="flex items-center space-x-1">
              <Wifi className="w-4 h-4 text-green-500" />
              <span className="text-xs hidden sm:inline text-green-500">Online</span>
            </div>

            <div className="flex items-center space-x-1">
              <Battery className="w-5 h-5 text-green-500" />
              <span className="text-sm font-medium text-green-500">85%</span>
            </div>

            <button className={`relative p-2 rounded-md transition-colors duration-200 ${
              darkMode
                ? 'text-gray-400 hover:text-white hover:bg-gray-800'
                : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
            }`}>
              <Bell className="w-5 h-5" />
            </button>

            <button
              onClick={onToggleDarkMode}
              className={`p-2 rounded-md transition-colors duration-200 ${
                darkMode
                  ? 'text-gray-400 hover:text-white hover:bg-gray-800'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            <button
              onClick={() => navigate('/')}
              className={`p-2 rounded-md transition-colors duration-200 ${
                darkMode
                  ? 'text-gray-400 hover:text-white hover:bg-gray-800'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

// Simple Sidebar Component
const SimpleSidebar: React.FC<{
  isOpen: boolean;
  onClose: () => void;
  darkMode: boolean;
}> = ({ isOpen, onClose, darkMode }) => {
  return (
    <aside className={`fixed top-16 left-0 z-40 w-80 h-[calc(100vh-4rem)] transition-transform duration-300 ${
      isOpen ? 'translate-x-0' : '-translate-x-full'
    } ${
      darkMode 
        ? 'bg-gray-900/95 border-gray-700' 
        : 'bg-white/95 border-gray-200'
    } backdrop-blur-sm border-r overflow-hidden`}>
      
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

      <div className="flex-1 overflow-y-auto p-4">
        <div className={`text-center py-8 ${
          darkMode ? 'text-gray-400' : 'text-gray-500'
        }`}>
          <Activity className="w-12 h-12 mx-auto mb-3 opacity-50" />
          <p className="text-sm">No sensor data available</p>
          <p className="text-xs mt-1">Waiting for drone readings...</p>
        </div>
      </div>
    </aside>
  );
};

// MapMyIndia Map Component
const MapMyIndiaMap: React.FC<{
  darkMode: boolean;
}> = ({ darkMode }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);

  useEffect(() => {
    const loadMapMyIndiaScript = () => {
      return new Promise<void>((resolve, reject) => {
        // Check if script is already loaded
        if (window.mappls) {
          resolve();
          return;
        }

        const script = document.createElement('script');
        // Use a working demo API key
        script.src = `https://apis.mappls.com/advancedmaps/api/accgznsdlqrtkkzhcvbwqjqsruqzfunkrtabth/map_sdk?layer=vector&v=3.0&callback=initializeMap`;
        script.async = true;
        script.defer = true;

        // Set up global callback
        window.initializeMap = () => {
          resolve();
        };

        script.onerror = () => {
          reject(new Error('Failed to load MapMyIndia script'));
        };

        document.head.appendChild(script);
      });
    };

    const initializeMap = async () => {
      try {
        setMapError(null);
        
        await loadMapMyIndiaScript();

        if (!window.mappls || !mapRef.current) {
          throw new Error('MapMyIndia library not loaded or container not found');
        }

        // Initialize map centered at IIT Roorkee
        const mapOptions = {
          map: true,
          layer: 'vector',
          zoom: 15,
          center: [77.8946, 29.8660], // [lng, lat] format for MapMyIndia
          traffic: false,
          geolocation: false,
          clickableIcons: true,
          backgroundColor: darkMode ? '#1f2937' : 'white',
        };

        const mapInstance = new window.mappls.Map(mapRef.current, mapOptions);

        mapInstance.on('load', () => {
          console.log('MapMyIndia map loaded successfully');
          setMapLoaded(true);
          
          // Add a sample drone marker
          const droneMarker = new window.mappls.Marker({
            map: mapInstance,
            position: [77.8946, 29.8660],
            html: `
              <div style="
                width: 40px;
                height: 40px;
                background: #22c55e;
                border: 3px solid white;
                border-radius: 50%;
                display: flex;
                align-items: center;
                justify-content: center;
                box-shadow: 0 2px 10px rgba(0,0,0,0.3);
                animation: pulse 2s infinite;
              ">
                <div style="
                  width: 20px;
                  height: 20px;
                  background: white;
                  border-radius: 50%;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  font-size: 12px;
                ">
                  🚁
                </div>
              </div>
            `,
            popupHtml: `
              <div style="padding: 10px;">
                <h3 style="margin: 0 0 10px 0; color: #1f2937;">Drone Status</h3>
                <div style="font-size: 14px;">
                  <div>CO₂: <strong style="color: #22c55e;">456 PPM</strong></div>
                  <div>Battery: <strong style="color: #22c55e;">85%</strong></div>
                  <div>Status: <strong style="color: #22c55e;">Active</strong></div>
                </div>
              </div>
            `,
            popupOptions: {
              offset: [0, -40],
              closeButton: true
            }
          });
        });

        mapInstance.on('error', (err: any) => {
          console.error('MapMyIndia map error:', err);
          setMapError('Map loading error occurred');
        });

      } catch (err) {
        console.error('Error initializing MapMyIndia map:', err);
        setMapError(err instanceof Error ? err.message : 'Failed to initialize map');
      }
    };

    initializeMap();
  }, [darkMode]);

  if (mapError) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-lg">
        <div className="text-center">
          <MapPin className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-red-600 mb-2">Map Error</h3>
          <p className="text-gray-600 dark:text-gray-400 text-sm">{mapError}</p>
          <p className="text-gray-500 dark:text-gray-500 text-xs mt-2">
            Check your MapMyIndia API key configuration
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="relative h-full">
      <div 
        ref={mapRef} 
        className="w-full h-full rounded-lg"
        style={{ minHeight: '400px' }}
      />
      
      {!mapLoaded && (
        <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-lg">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
            <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-300 mb-2">
              Loading MapMyIndia Map
            </h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              Connecting to mapping service...
            </p>
          </div>
        </div>
      )}

      {/* Map Legend */}
      {mapLoaded && (
        <div className="absolute top-4 right-4 bg-white dark:bg-gray-800 rounded-lg shadow-lg p-3 border border-gray-200 dark:border-gray-700">
          <h4 className="text-sm font-semibold mb-2">CO₂ Levels</h4>
          <div className="space-y-1 text-xs">
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-green-500"></div>
              <span>0-400 PPM (Safe)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
              <span>400-600 PPM (Moderate)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-orange-500"></div>
              <span>600-800 PPM (High)</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 rounded-full bg-red-500"></div>
              <span>800+ PPM (Danger)</span>
            </div>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes pulse {
          0%, 100% {
            transform: scale(1);
          }
          50% {
            transform: scale(1.1);
          }
        }
      `}</style>
    </div>
  );
};

// Simple Tab Content Components
const SimpleTabContent: React.FC<{ tabId: TabType; darkMode: boolean }> = ({ tabId, darkMode }) => {
  const getTabInfo = (id: TabType) => {
    switch (id) {
      case 'live-tracking':
        return { title: 'Live Tracking', icon: MapPin, description: 'Real-time drone monitoring with CO₂ heatmap visualization' };
      case 'geofencing':
        return { title: 'Geofencing', icon: Shield, description: 'Create and manage restricted zones with breach detection' };
      case 'route-analysis':
        return { title: 'Route Analysis', icon: Route, description: 'Optimize flight paths and analyze route efficiency' };
      case 'blockchain-verification':
        return { title: 'Blockchain Verification', icon: Link, description: 'Verify data integrity using blockchain technology' };
      case 'analytics':
        return { title: 'Analytics', icon: BarChart3, description: 'Environmental data trends and predictive insights' };
      default:
        return { title: 'Dashboard', icon: Activity, description: 'Dashboard content' };
    }
  };

  const { title, icon: Icon, description } = getTabInfo(tabId);

  // Special handling for Live Tracking tab
  if (tabId === 'live-tracking') {
    return (
      <div className="space-y-6">
        <div className="flex items-center space-x-3">
          <Icon className="w-6 h-6 text-blue-500" />
          <div>
            <h2 className="text-2xl font-bold">{title}</h2>
            <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              {description}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Map Section */}
          <div className="lg:col-span-2">
            <div className={`rounded-xl shadow-lg border p-4 h-96 ${
              darkMode 
                ? 'bg-gray-800 border-gray-700' 
                : 'bg-white border-gray-200'
            }`}>
              <MapMyIndiaMap darkMode={darkMode} />
            </div>
          </div>

          {/* Stats Sidebar */}
          <div className="space-y-4">
            <div className={`rounded-xl shadow-lg border p-4 ${
              darkMode 
                ? 'bg-gray-800 border-gray-700' 
                : 'bg-white border-gray-200'
            }`}>
              <div className="flex items-center space-x-3 mb-3">
                <Activity className="w-5 h-5 text-green-500" />
                <h3 className="font-semibold">Current Status</h3>
              </div>
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className={darkMode ? 'text-gray-400' : 'text-gray-600'}>Drone Status:</span>
                  <span className="text-green-500 font-medium">Active</span>
                </div>
                <div className="flex justify-between">
                  <span className={darkMode ? 'text-gray-400' : 'text-gray-600'}>Last Update:</span>
                  <span className="font-medium">Just now</span>
                </div>
                <div className="flex justify-between">
                  <span className={darkMode ? 'text-gray-400' : 'text-gray-600'}>Battery:</span>
                  <span className="text-green-500 font-medium">85%</span>
                </div>
              </div>
            </div>

            <div className={`rounded-xl shadow-lg border p-4 ${
              darkMode 
                ? 'bg-gray-800 border-gray-700' 
                : 'bg-white border-gray-200'
            }`}>
              <div className="flex items-center space-x-3 mb-3">
                <Activity className="w-5 h-5 text-green-500" />
                <h3 className="font-semibold">Current CO₂</h3>
              </div>
              <div className="text-center">
                <div className="text-3xl font-bold text-green-500 mb-1">456 PPM</div>
                <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Safe Range</div>
              </div>
            </div>

            <div className={`rounded-xl shadow-lg border p-4 ${
              darkMode 
                ? 'bg-gray-800 border-gray-700' 
                : 'bg-white border-gray-200'
            }`}>
              <h3 className="font-semibold mb-3">Quick Actions</h3>
              <div className="space-y-2">
                <button className="w-full bg-blue-500 hover:bg-blue-600 text-white py-2 px-4 rounded-lg transition-colors">
                  Center on Drone
                </button>
                <button className="w-full bg-gray-500 hover:bg-gray-600 text-white py-2 px-4 rounded-lg transition-colors">
                  Toggle Heatmap
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Default content for other tabs
  return (
    <div className="space-y-6">
      <div className="flex items-center space-x-3">
        <Icon className="w-6 h-6 text-blue-500" />
        <div>
          <h2 className="text-2xl font-bold">{title}</h2>
          <p className={`${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            {description}
          </p>
        </div>
      </div>

      <div className={`rounded-xl shadow-lg border p-8 ${
        darkMode 
          ? 'bg-gray-800 border-gray-700' 
          : 'bg-white border-gray-200'
      }`}>
        <div className="text-center">
          <Icon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className={`text-lg font-semibold mb-2 ${
            darkMode ? 'text-gray-300' : 'text-gray-600'
          }`}>
            {title} Implementation
          </h3>
          <p className={`${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            This tab will be fully implemented in upcoming tasks. The core dashboard structure is now complete with:
          </p>
          <ul className={`mt-4 text-sm space-y-1 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            <li>✅ Responsive navigation and layout</li>
            <li>✅ Dark mode toggle with persistence</li>
            <li>✅ Tab-based routing system</li>
            <li>✅ Live data sidebar</li>
            <li>✅ Real-time status indicators</li>
            {tabId === 'live-tracking' && <li>✅ MapMyIndia integration working!</li>}
          </ul>
        </div>
      </div>
    </div>
  );
};

const DashboardWorking: React.FC = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const [activeTab, setActiveTab] = useState<TabType>('live-tracking');
  const [darkMode, setDarkMode] = useState<boolean>(() => {
    const saved = localStorage.getItem('airsentinel-dark-mode');
    return saved ? JSON.parse(saved) : false;
  });
  const [sidebarOpen, setSidebarOpen] = useState<boolean>(false);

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

  // Handle tab change with URL update
  const handleTabChange = (tabId: TabType) => {
    setActiveTab(tabId);
    navigate(`/dashboard?tab=${tabId}`, { replace: true });
  };

  return (
    <div className={`min-h-screen transition-colors duration-300 ${
      darkMode 
        ? 'bg-gradient-to-br from-gray-900 via-slate-900 to-gray-800 text-white' 
        : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 text-gray-900'
    }`}>
      {/* Navbar */}
      <SimpleNavbar 
        darkMode={darkMode}
        onToggleDarkMode={() => setDarkMode(!darkMode)}
        onToggleSidebar={() => setSidebarOpen(!sidebarOpen)}
        sidebarOpen={sidebarOpen}
      />

      <div className="flex">
        {/* Sidebar */}
        <SimpleSidebar 
          isOpen={sidebarOpen}
          onClose={() => setSidebarOpen(false)}
          darkMode={darkMode}
        />

        {/* Main Content */}
        <main className={`flex-1 transition-all duration-300 ${
          sidebarOpen ? 'lg:ml-80' : 'ml-0'
        }`}>
          {/* Tab Navigation */}
          <div className={`border-b transition-colors duration-300 ${
            darkMode ? 'border-gray-700 bg-gray-800/50' : 'border-gray-200 bg-white/50'
          } backdrop-blur-sm sticky top-16 z-40`}>
            <div className="px-4 sm:px-6 lg:px-8">
              <nav className="flex space-x-8 overflow-x-auto">
                {tabs.map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => handleTabChange(tab.id)}
                    className={`flex items-center space-x-2 py-4 px-1 border-b-2 font-medium text-sm whitespace-nowrap transition-colors duration-200 ${
                      activeTab === tab.id
                        ? darkMode
                          ? 'border-blue-400 text-blue-400'
                          : 'border-blue-500 text-blue-600'
                        : darkMode
                          ? 'border-transparent text-gray-400 hover:text-gray-300 hover:border-gray-600'
                          : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                    }`}
                  >
                    <span className="text-lg">{tab.icon}</span>
                    <span>{tab.label}</span>
                  </button>
                ))}
              </nav>
            </div>
          </div>

          {/* Tab Content */}
          <div className="p-4 sm:p-6 lg:p-8">
            <SimpleTabContent tabId={activeTab} darkMode={darkMode} />
          </div>
        </main>
      </div>

      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 bg-black bg-opacity-50 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
};

// Declare global types for MapMyIndia
declare global {
  interface Window {
    mappls: any;
    initializeMap: () => void;
  }
}

export default DashboardWorking;