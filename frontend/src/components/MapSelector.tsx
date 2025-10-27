import React, { useState } from 'react';
import OpenStreetMapComponent from './OpenStreetMapComponent';
import EnhancedMapComponent from './EnhancedMapComponent';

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

interface MapSelectorProps {
  drones: Drone[];
  onDroneClick?: (drone: Drone) => void;
  lockedDrones?: Set<string>;
}

const MapSelector: React.FC<MapSelectorProps> = ({ drones, onDroneClick, lockedDrones }) => {
  const [mapType, setMapType] = useState<'enhanced' | 'simple'>('enhanced');

  return (
    <div style={{ height: '100%', position: 'relative' }}>
      {/* Map Type Selector */}
      <div style={{
        position: 'absolute',
        top: '16px',
        left: '50%',
        transform: 'translateX(-50%)',
        zIndex: 1000,
        background: 'rgba(0, 0, 0, 0.8)',
        borderRadius: '12px',
        padding: '4px',
        display: 'flex',
        gap: '4px'
      }}>
        <button
          onClick={() => setMapType('enhanced')}
          style={{
            background: mapType === 'enhanced' 
              ? 'linear-gradient(135deg, #3b82f6, #8b5cf6)' 
              : 'transparent',
            color: 'white',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '8px',
            fontSize: '12px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}
        >
          🛰️ Satellite Map
        </button>
        <button
          onClick={() => setMapType('simple')}
          style={{
            background: mapType === 'simple' 
              ? 'linear-gradient(135deg, #3b82f6, #8b5cf6)' 
              : 'transparent',
            color: 'white',
            border: 'none',
            padding: '8px 16px',
            borderRadius: '8px',
            fontSize: '12px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s ease'
          }}
        >
          🎨 Simple View
        </button>
      </div>

      {/* Map Component */}
      {mapType === 'enhanced' ? (
        <EnhancedMapComponent 
          drones={drones}
          onDroneClick={onDroneClick}
          lockedDrones={lockedDrones}
        />
      ) : (
        <OpenStreetMapComponent 
          drones={drones}
          onDroneClick={onDroneClick}
          lockedDrones={lockedDrones}
        />
      )}
    </div>
  );
};

export default MapSelector;