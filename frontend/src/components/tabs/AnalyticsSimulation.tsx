import React from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  Activity, 
  Zap,
  Battery,
  Thermometer,
  Navigation,
  AlertTriangle,
  CheckCircle,
  Clock
} from 'lucide-react';
import { useSimulation } from '../../hooks/useSimulation';

const AnalyticsSimulation: React.FC = () => {
  const simulation = useSimulation({
    droneCount: 8,
    updateInterval: 3000
  });

  // Generate mock chart data
  const chartData = Array.from({ length: 24 }, (_, i) => ({
    hour: `${i}:00`,
    co2: 300 + Math.random() * 400 + Math.sin(i / 4) * 100,
    battery: 60 + Math.random() * 30,
    flights: Math.floor(Math.random() * 10) + 5
  }));

  const performanceMetrics = [
    {
      title: 'Flight Efficiency',
      value: '94.2%',
      change: '+2.1%',
      trend: 'up',
      color: 'text-green-500',
      icon: <Navigation className="w-5 h-5" />
    },
    {
      title: 'Battery Usage',
      value: '76.8%',
      change: '-1.3%',
      trend: 'down',
      color: 'text-blue-500',
      icon: <Battery className="w-5 h-5" />
    },
    {
      title: 'CO₂ Monitoring',
      value: '98.7%',
      change: '+0.8%',
      trend: 'up',
      color: 'text-purple-500',
      icon: <Thermometer className="w-5 h-5" />
    },
    {
      title: 'System Uptime',
      value: '99.9%',
      change: '+0.1%',
      trend: 'up',
      color: 'text-emerald-500',
      icon: <CheckCircle className="w-5 h-5" />
    }
  ];

  return (
    <div className="space-y-6 slide-in-up">
      {/* Header */}
      <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <div className="relative">
              <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-500 rounded-xl flex items-center justify-center shadow-lg pulse-glow">
                <BarChart3 className="w-6 h-6 text-white" />
              </div>
              <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white animate-pulse status-online"></div>
            </div>
            <div>
              <h2 className="text-3xl font-bold gradient-text">Analytics Dashboard</h2>
              <p className="text-gray-600 dark:text-gray-400 text-lg">
                Performance insights and data visualization
              </p>
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <div className="glass-morphism rounded-lg px-4 py-2">
              <div className="flex items-center space-x-2">
                <Activity className="w-5 h-5 text-green-500" />
                <span className="font-bold text-green-500">Live Data</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Performance Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 stagger-animation">
        {performanceMetrics.map((metric, index) => (
          <div 
            key={metric.title}
            className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border" 
            style={{'--stagger-delay': index} as React.CSSProperties}
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400 font-medium">{metric.title}</p>
                <p className={`text-3xl font-bold neon-glow animate-counter ${metric.color}`}>
                  {metric.value}
                </p>
                <div className="flex items-center mt-2">
                  <TrendingUp className={`w-4 h-4 mr-2 ${
                    metric.trend === 'up' ? 'text-green-500' : 'text-red-500'
                  }`} />
                  <span className={`text-xs font-medium ${
                    metric.trend === 'up' ? 'text-green-500' : 'text-red-500'
                  }`}>
                    {metric.change}
                  </span>
                </div>
              </div>
              <div className={`w-12 h-12 bg-gradient-to-br ${
                metric.color.includes('green') ? 'from-green-500 to-emerald-500' :
                metric.color.includes('blue') ? 'from-blue-500 to-cyan-500' :
                metric.color.includes('purple') ? 'from-purple-500 to-pink-500' :
                'from-emerald-500 to-teal-500'
              } rounded-xl flex items-center justify-center shadow-lg float-animation`}>
                <div className="text-white">
                  {metric.icon}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* CO₂ Levels Chart */}
        <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-orange-500 to-red-500 rounded-lg flex items-center justify-center">
                <Thermometer className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-xl font-bold gradient-text">CO₂ Levels (24h)</h3>
            </div>
          </div>

          <div className="relative h-64">
            <svg className="w-full h-full" viewBox="0 0 400 200">
              <defs>
                <linearGradient id="co2Gradient" x1="0%" y1="0%" x2="0%" y2="100%">
                  <stop offset="0%" stopColor="#f59e0b" stopOpacity="0.8"/>
                  <stop offset="100%" stopColor="#f59e0b" stopOpacity="0.1"/>
                </linearGradient>
              </defs>
              
              {/* Grid lines */}
              {[0, 50, 100, 150, 200].map(y => (
                <line key={y} x1="0" y1={y} x2="400" y2={y} stroke="rgba(255,255,255,0.1)" strokeWidth="1"/>
              ))}
              
              {/* Chart line */}
              <path
                d={`M 0 ${200 - (chartData[0].co2 - 200) / 4} ${chartData.map((point, i) => 
                  `L ${(i * 400) / (chartData.length - 1)} ${200 - (point.co2 - 200) / 4}`
                ).join(' ')}`}
                fill="url(#co2Gradient)"
                stroke="#f59e0b"
                strokeWidth="2"
              />
              
              {/* Data points */}
              {chartData.map((point, i) => (
                <circle
                  key={i}
                  cx={(i * 400) / (chartData.length - 1)}
                  cy={200 - (point.co2 - 200) / 4}
                  r="3"
                  fill="#f59e0b"
                  className="hover:r-5 transition-all duration-200"
                />
              ))}
            </svg>
            
            {/* Y-axis labels */}
            <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-gray-400 -ml-8">
              <span>800</span>
              <span>600</span>
              <span>400</span>
              <span>200</span>
              <span>0</span>
            </div>
          </div>
          
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-400">Average: {simulation.stats.avgCO2} PPM</p>
          </div>
        </div>

        {/* Battery Status */}
        <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-green-500 to-emerald-500 rounded-lg flex items-center justify-center">
                <Battery className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-xl font-bold gradient-text">Battery Status</h3>
            </div>
          </div>

          <div className="space-y-4">
            {simulation.droneData.slice(0, 6).map((drone, index) => (
              <div key={drone.id} className="glass-morphism rounded-lg p-3">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-medium text-white">{drone.device_id}</span>
                  <span className={`font-bold ${
                    drone.battery_percent > 60 ? 'text-green-500' :
                    drone.battery_percent > 30 ? 'text-yellow-500' : 'text-red-500'
                  }`}>
                    {drone.battery_percent}%
                  </span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-2">
                  <div 
                    className={`h-2 rounded-full transition-all duration-500 ${
                      drone.battery_percent > 60 ? 'bg-gradient-to-r from-green-400 to-green-600' :
                      drone.battery_percent > 30 ? 'bg-gradient-to-r from-yellow-400 to-yellow-600' :
                      'bg-gradient-to-r from-red-400 to-red-600'
                    }`}
                    style={{ width: `${drone.battery_percent}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
          
          <div className="mt-4 text-center">
            <p className="text-sm text-gray-400">Fleet Average: {simulation.stats.avgBattery}%</p>
          </div>
        </div>

        {/* System Status */}
        <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                <Activity className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-xl font-bold gradient-text">System Status</h3>
            </div>
          </div>

          <div className="space-y-4">
            <div className="flex items-center justify-between p-3 glass-morphism rounded-lg">
              <div className="flex items-center space-x-3">
                <CheckCircle className="w-5 h-5 text-green-500" />
                <span className="text-white">Active Drones</span>
              </div>
              <span className="font-bold text-green-500">{simulation.stats.activeDrones}</span>
            </div>
            
            <div className="flex items-center justify-between p-3 glass-morphism rounded-lg">
              <div className="flex items-center space-x-3">
                <AlertTriangle className="w-5 h-5 text-yellow-500" />
                <span className="text-white">Warnings</span>
              </div>
              <span className="font-bold text-yellow-500">{simulation.stats.warningDrones}</span>
            </div>
            
            <div className="flex items-center justify-between p-3 glass-morphism rounded-lg">
              <div className="flex items-center space-x-3">
                <Zap className="w-5 h-5 text-red-500" />
                <span className="text-white">Critical</span>
              </div>
              <span className="font-bold text-red-500">{simulation.stats.criticalDrones}</span>
            </div>
            
            <div className="flex items-center justify-between p-3 glass-morphism rounded-lg">
              <div className="flex items-center space-x-3">
                <Clock className="w-5 h-5 text-blue-500" />
                <span className="text-white">Uptime</span>
              </div>
              <span className="font-bold text-blue-500">99.9%</span>
            </div>
          </div>
        </div>

        {/* Recent Alerts */}
        <div className="card-3d interactive-hover glass-morphism rounded-2xl p-6 glow-border">
          <div className="flex items-center justify-between mb-6">
            <div className="flex items-center space-x-3">
              <div className="w-8 h-8 bg-gradient-to-br from-red-500 to-pink-500 rounded-lg flex items-center justify-center">
                <AlertTriangle className="w-5 h-5 text-white" />
              </div>
              <h3 className="text-xl font-bold gradient-text">Recent Alerts</h3>
            </div>
          </div>

          <div className="space-y-3 max-h-64 overflow-y-auto custom-scrollbar">
            {simulation.alerts.slice(0, 8).map((alert) => (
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
                  <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                    alert.severity === 'CRITICAL' ? 'bg-red-500/20 text-red-400' : 'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {alert.severity}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default AnalyticsSimulation;