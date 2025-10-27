import React, { useRef } from 'react';

interface Drone {
  id: string;
  lat: number;
  lng: number;
  status: string;
  battery: number;
  co2: number;
  altitude: number;
  speed: number;
}

interface OpenStreetMapProps {
  drones: Drone[];
  onDroneClick?: (drone: Drone) => void;
  lockedDrones?: Set<string>;
}

const OpenStreetMapComponent: React.FC<OpenStreetMapProps> = ({ 
  drones, 
  onDroneClick, 
  lockedDrones = new Set() 
}) => {
  const mapRef = useRef<HTMLDivElement>(null);

  const getStatusColor = (drone: Drone) => {
    if (lockedDrones.has(drone.id)) return '#8b5cf6';
    switch (drone.status) {
      case 'active': return '#10b981';
      case 'warning': return '#f59e0b';
      case 'critical': return '#ef4444';
      default: return '#6b7280';
    }
  };

  const getStatusIcon = (drone: Drone) => {
    if (lockedDrones.has(drone.id)) return '🔒';
    switch (drone.status) {
      case 'active': return '✈️';
      case 'warning': return '⚠️';
      case 'critical': return '🚨';
      default: return '📴';
    }
  };

  return (
    <div 
      ref={mapRef}
      style={{
        width: '100%',
        height: '100%',
        background: 'linear-gradient(135deg, #1e40af 0%, #3730a3 50%, #581c87 100%)',
        borderRadius: '16px',
        position: 'relative',
        overflow: 'hidden',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)'
      }}
    >
      {/* OpenStreetMap-style background */}
      <div style={{
        position: 'absolute',
        inset: 0,
        background: `
          radial-gradient(circle at 30% 20%, rgba(59, 130, 246, 0.3) 0%, transparent 50%),
          radial-gradient(circle at 70% 80%, rgba(139, 92, 246, 0.3) 0%, transparent 50%),
          linear-gradient(135deg, #1e40af 0%, #3730a3 100%)
        `,
        opacity: 0.8
      }} />

      {/* Grid overlay for map-like appearance */}
      <div style={{
        position: 'absolute',
        inset: 0,
        backgroundImage: `
          linear-gradient(rgba(255,255,255,0.1) 1px, transparent 1px),
          linear-gradient(90deg, rgba(255,255,255,0.1) 1px, transparent 1px)
        `,
        backgroundSize: '50px 50px',
        opacity: 0.3
      }} />

      {/* Campus landmarks */}
      <div style={{
        position: 'absolute',
        top: '50%',
        left: '50%',
        transform: 'translate(-50%, -50%)',
        background: 'rgba(255, 255, 255, 0.9)',
        borderRadius: '8px',
        padding: '8px 12px',
        fontSize: '12px',
        fontWeight: '600',
        color: '#1e40af',
        boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
        zIndex: 10
      }}>
        🏛️ IIT Roorkee Campus
      </div>

      {/* Drone markers */}
      {drones.map((drone) => {
        // Convert lat/lng to screen coordinates (simplified)
        const centerLat = 29.8660;
        const centerLng = 77.8946;
        const scale = 8000; // Adjust for zoom level
        
        const x = 50 + ((drone.lng - centerLng) * scale);
        const y = 50 - ((drone.lat - centerLat) * scale);
        
        return (
          <div
            key={drone.id}
            onClick={() => onDroneClick?.(drone)}
            style={{
              position: 'absolute',
              left: `${Math.max(2, Math.min(98, x))}%`,
              top: `${Math.max(2, Math.min(98, y))}%`,
              transform: 'translate(-50%, -50%)',
              cursor: 'pointer',
              zIndex: 20,
              transition: 'all 0.3s ease'
            }}
          >
            {/* Drone marker */}
            <div style={{
              width: '32px',
              height: '32px',
              background: getStatusColor(drone),
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: '16px',
              border: '3px solid white',
              boxShadow: '0 4px 12px rgba(0, 0, 0, 0.3)',
              animation: drone.status === 'active' && !lockedDrones.has(drone.id) 
                ? 'pulse 2s infinite' 
                : 'none'
            }}>
              {getStatusIcon(drone)}
            </div>

            {/* Drone info tooltip */}
            <div style={{
              position: 'absolute',
              bottom: '100%',
              left: '50%',
              transform: 'translateX(-50%)',
              marginBottom: '8px',
              background: 'rgba(0, 0, 0, 0.9)',
              color: 'white',
              padding: '8px 12px',
              borderRadius: '8px',
              fontSize: '12px',
              whiteSpace: 'nowrap',
              opacity: 0,
              pointerEvents: 'none',
              transition: 'opacity 0.2s ease',
              zIndex: 30
            }}
            className="drone-tooltip"
            >
              <div style={{ fontWeight: '600', marginBottom: '4px' }}>{drone.id}</div>
              <div>🔋 {drone.battery}% | 🌡️ {drone.co2} PPM</div>
              <div>📏 {drone.altitude}m | 🚀 {drone.speed} m/s</div>
              {lockedDrones.has(drone.id) && (
                <div style={{ color: '#8b5cf6', fontWeight: '600' }}>🔒 LOCKED</div>
              )}
            </div>

            {/* Pulse animation for active drones */}
            {drone.status === 'active' && !lockedDrones.has(drone.id) && (
              <div style={{
                position: 'absolute',
                inset: '-4px',
                borderRadius: '50%',
                background: getStatusColor(drone),
                opacity: 0.3,
                animation: 'pulse-ring 2s infinite'
              }} />
            )}
          </div>
        );
      })}

      {/* Map controls */}
      <div style={{
        position: 'absolute',
        top: '16px',
        right: '16px',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px'
      }}>
        <button style={{
          background: 'rgba(0, 0, 0, 0.7)',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          padding: '8px',
          cursor: 'pointer',
          fontSize: '16px'
        }}>
          🔍
        </button>
        <button style={{
          background: 'rgba(0, 0, 0, 0.7)',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          padding: '8px',
          cursor: 'pointer',
          fontSize: '16px'
        }}>
          📍
        </button>
      </div>

      {/* Map legend */}
      <div style={{
        position: 'absolute',
        bottom: '16px',
        left: '16px',
        background: 'rgba(0, 0, 0, 0.8)',
        borderRadius: '8px',
        padding: '12px',
        fontSize: '12px',
        color: 'white'
      }}>
        <div style={{ fontWeight: '600', marginBottom: '8px' }}>Drone Status</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '12px', height: '12px', background: '#10b981', borderRadius: '50%' }} />
            <span>Active</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '12px', height: '12px', background: '#f59e0b', borderRadius: '50%' }} />
            <span>Warning</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '12px', height: '12px', background: '#ef4444', borderRadius: '50%' }} />
            <span>Critical</span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <div style={{ width: '12px', height: '12px', background: '#8b5cf6', borderRadius: '50%' }} />
            <span>Locked</span>
          </div>
        </div>
      </div>

      <style>{`
        .drone-tooltip:hover {
          opacity: 1 !important;
        }
        
        @keyframes pulse {
          0%, 100% { transform: translate(-50%, -50%) scale(1); opacity: 1; }
          50% { transform: translate(-50%, -50%) scale(1.1); opacity: 0.8; }
        }
        
        @keyframes pulse-ring {
          0% { transform: scale(1); opacity: 0.3; }
          100% { transform: scale(2); opacity: 0; }
        }
        
        div:hover .drone-tooltip {
          opacity: 1 !important;
        }
      `}</style>
    </div>
  );
};

export default OpenStreetMapComponent;