import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  ArrowLeft 
} from 'lucide-react';
import { useAlerts } from '../hooks/useAlerts';
import { useSensorData } from '../hooks/useSensorData';

interface NavbarProps {
  darkMode: boolean;
  onToggleDarkMode: () => void;
  onToggleSidebar: () => void;
  sidebarOpen: boolean;
}

const Navbar: React.FC<NavbarProps> = ({
  darkMode,
  onToggleDarkMode,
  onToggleSidebar,
  sidebarOpen
}) => {
  const navigate = useNavigate();
  const [currentTime, setCurrentTime] = useState<string>('');
  const [isOnline, setIsOnline] = useState<boolean>(navigator.onLine);
  
  // Get latest sensor data for battery indicator
  const { data: sensorData } = useSensorData({ limit: 1 });
  const { data: alerts } = useAlerts();
  
  // Get latest battery level
  const latestBattery = sensorData?.[0]?.battery_percent || 0;
  
  // Count unacknowledged alerts
  const unacknowledgedAlerts = alerts?.filter(alert => !alert.acknowledged).length || 0;

  // Update current time every second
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

  // Handle online/offline status
  useEffect(() => {
    const handleOnline = () => setIsOnline(true);
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  const getBatteryIcon = (level: number) => {
    if (level < 20) {
      return <BatteryLow className="w-5 h-5 text-red-500" />;
    }
    return <Battery className="w-5 h-5 text-green-500" />;
  };

  const getBatteryColor = (level: number) => {
    if (level < 20) return 'text-red-500';
    if (level < 50) return 'text-yellow-500';
    return 'text-green-500';
  };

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
            {/* Sidebar toggle */}
            <button
              onClick={onToggleSidebar}
              className={`p-2 rounded-md transition-colors duration-200 ${
                darkMode
                  ? 'text-gray-400 hover:text-white hover:bg-gray-800'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
              aria-label="Toggle sidebar"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>

            {/* Logo and title */}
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
                <p className={`text-xs ${
                  darkMode ? 'text-gray-400' : 'text-gray-500'
                }`}>
                  Environmental Monitoring
                </p>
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
            {/* Connection status */}
            <div className="flex items-center space-x-1">
              {isOnline ? (
                <Wifi className="w-4 h-4 text-green-500" />
              ) : (
                <WifiOff className="w-4 h-4 text-red-500" />
              )}
              <span className={`text-xs hidden sm:inline ${
                isOnline 
                  ? 'text-green-500' 
                  : 'text-red-500'
              }`}>
                {isOnline ? 'Online' : 'Offline'}
              </span>
            </div>

            {/* Battery indicator */}
            <div className="flex items-center space-x-1">
              {getBatteryIcon(latestBattery)}
              <span className={`text-sm font-medium ${getBatteryColor(latestBattery)}`}>
                {latestBattery}%
              </span>
            </div>

            {/* Alert bell */}
            <button
              className={`relative p-2 rounded-md transition-colors duration-200 ${
                darkMode
                  ? 'text-gray-400 hover:text-white hover:bg-gray-800'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
              aria-label="View alerts"
            >
              <Bell className="w-5 h-5" />
              {unacknowledgedAlerts > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center animate-pulse">
                  {unacknowledgedAlerts > 9 ? '9+' : unacknowledgedAlerts}
                </span>
              )}
            </button>

            {/* Dark mode toggle */}
            <button
              onClick={onToggleDarkMode}
              className={`p-2 rounded-md transition-colors duration-200 ${
                darkMode
                  ? 'text-gray-400 hover:text-white hover:bg-gray-800'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
              aria-label="Toggle dark mode"
            >
              {darkMode ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            </button>

            {/* Back to home */}
            <button
              onClick={() => navigate('/')}
              className={`p-2 rounded-md transition-colors duration-200 ${
                darkMode
                  ? 'text-gray-400 hover:text-white hover:bg-gray-800'
                  : 'text-gray-600 hover:text-gray-900 hover:bg-gray-100'
              }`}
              aria-label="Back to home"
            >
              <ArrowLeft className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;