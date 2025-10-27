import React, { useEffect, useRef } from 'react';
import { MapPin, Battery, Thermometer, AlertTriangle } from 'lucide-react';

interface DroneData {
  id: string;
  device_id: string;
  latitude: number;
  longitude: number;
  co2_level: number;
  battery_percent: number;
  altitude: number;
  speed: number;
  status: 'active' | 'warning' | 'critical' | 'offline';
  timestamp: Date;
}

interface SimulationMapProps {
  droneData: DroneData[];
  onDroneClick?: (drone: DroneData) => void;
  centerLat?: number;
  centerLng?: number;
}

const SimulationMap: React.FC<SimulationMapProps> = ({
  droneData,
  onDroneClick,
  centerLat = 29.8660,
  centerLng = 77.8946
}) => {
  const mapRef = useRef<HTMLDivElement>(null);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'active': return '#10b981';
      case 'warning': return '#f59e0b';
      case 'critical': return '#ef4444';
      case 'offline': return '#6b7280';
      default: return '#6b7280';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'active': return '✈️';
      case 'warning': return '⚠️';
      case 'critical': return '🚨';
      case 'offline': return '📴';
      default: return '🚁';
    }
  };

  return (
    <div className="relative w-full h-full bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 rounded-xl overflow-hidden">
      {/* Map Background */}
      <div className="absolute inset-0 opacity-20">
        <div className="w-full h-full bg-gradient-to-br from-green-400 via-blue-500 to-purple-600"></div>
        {/* Grid overlay */}
        <div className="absolute inset-0" style={{
          backgroundImage: `
            linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
            linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
          `,
          backgroundSize: '50px 50px'
        }}></div>
      </div>

      {/* Campus Center Marker */}
      <div 
        className="absolute transform -translate-x-1/2 -translate-y-1/2 z-10"
        style={{
          left: '50%',
          top: '50%'
        }}
      >
        <div className="relative">
          <div className="w-4 h-4 bg-white rounded-full border-2 border-blue-500 animate-pulse"></div>
          <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 text-xs text-white font-medium bg-black/50 px-2 py-1 rounded whitespace-nowrap">
            IIT Roorkee
          </div>
        </div>
      </div>

      {/* Drone Markers */}
      {droneData.map((drone, index) => {
        // Calculate position relative to center
        const latOffset = (drone.latitude - centerLat) * 5000; // Scale factor
        const lngOffset = (drone.longitude - centerLng) * 5000;
        
        const x = 50 + (lngOffset * 2); // Convert to percentage
        const y = 50 - (latOffset * 2); // Invert Y axis
        
        return (
          <div
            key={drone.id}
            className="absolute transform -translate-x-1/2 -translate-y-1/2 cursor-pointer z-20 group"
            style={{
              left: `${Math.max(5, Math.min(95, x))}%`,
              top: `${Math.max(5, Math.min(95, y))}%`,
              animation: `float 3s ease-in-out infinite ${index * 0.5}s`
            }}
            onClick={() => onDroneClick?.(drone)}
          >
            {/* Drone Icon */}
            <div 
              className="relative w-8 h-8 rounded-full flex items-center justify-center text-white font-bold shadow-lg transition-all duration-300 group-hover:scale-125"
              style={{ backgroundColor: getStatusColor(drone.status) }}
            >
              <span className="text-sm">{getStatusIcon(drone.status)}</span>
              
              {/* Pulse animation for active drones */}
              {drone.status === 'active' && (
                <div 
                  className="absolute inset-0 rounded-full animate-ping opacity-75"
                  style={{ backgroundColor: getStatusColor(drone.status) }}
                ></div>
              )}
            </div>

            {/* Drone Info Tooltip */}
            <div className="absolute bottom-full left-1/2 transform -translate-x-1/2 mb-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
              <div className="bg-black/90 text-white text-xs rounded-lg p-3 whitespace-nowrap shadow-xl">
                <div className="font-bold text-center mb-1">{drone.device_id}</div>
                <div className="space-y-1">
                  <div className="flex items-center space-x-2">
                    <Battery className="w-3 h-3" />
                    <span>{drone.battery_percent}%</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Thermometer className="w-3 h-3" />
                    <span>{drone.co2_level} PPM</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MapPin className="w-3 h-3" />
                    <span>{drone.altitude}m</span>
                  </div>
                </div>
                {/* Tooltip arrow */}
                <div className="absolute top-full left-1/2 transform -translate-x-1/2 border-4 border-transparent border-t-black/90"></div>
              </div>
            </div>

            {/* Flight Path Trail */}
            <div className="absolute inset-0 pointer-events-none">
              <div 
                className="w-1 h-1 rounded-full opacity-50"
                style={{ 
                  backgroundColor: getStatusColor(drone.status),
                  boxShadow: `0 0 10px ${getStatusColor(drone.status)}`
                }}
              ></div>
            </div>
          </div>
        );
      })}

      {/* Map Legend */}
      <div className="absolute bottom-4 left-4 bg-black/70 text-white p-3 rounded-lg text-xs">
        <div className="font-bold mb-2">Drone Status</div>
        <div className="space-y-1">
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-green-500 rounded-full"></div>
            <span>Active</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-yellow-500 rounded-full"></div>
            <span>Warning</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-red-500 rounded-full"></div>
            <span>Critical</span>
          </div>
          <div className="flex items-center space-x-2">
            <div className="w-3 h-3 bg-gray-500 rounded-full"></div>
            <span>Offline</span>
          </div>
        </div>
      </div>

      {/* Map Controls */}
      <div className="absolute top-4 right-4 space-y-2">
        <button className="bg-black/70 text-white p-2 rounded-lg hover:bg-black/90 transition-colors">
          <MapPin className="w-4 h-4" />
        </button>
        <button className="bg-black/70 text-white p-2 rounded-lg hover:bg-black/90 transition-colors">
          <Thermometer className="w-4 h-4" />
        </button>
      </div>

      <style jsx>{`
        @keyframes float {
          0%, 100% { transform: translate(-50%, -50%) translateY(0px); }
          50% { transform: translate(-50%, -50%) translateY(-5px); }
        }
      `}</style>
    </div>
  );
};

export default SimulationMap;