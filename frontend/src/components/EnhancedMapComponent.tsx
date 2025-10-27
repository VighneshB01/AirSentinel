import React, { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, LayersControl, Circle, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

// Fix for default markers in React Leaflet
delete (L.Icon.Default.prototype as any)._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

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

interface EnhancedMapProps {
  drones: Drone[];
  onDroneClick?: (drone: Drone) => void;
  lockedDrones?: Set<string>;
}

// IIT Roorkee campus landmarks
const campusLandmarks = [
  { name: 'Main Gate', lat: 29.8660, lng: 77.8946, type: 'gate' },
  { name: 'Administration Block', lat: 29.8670, lng: 77.8950, type: 'admin' },
  { name: 'Central Library', lat: 29.8650, lng: 77.8940, type: 'library' },
  { name: 'Hostel Area', lat: 29.8680, lng: 77.8960, type: 'hostel' },
  { name: 'Sports Complex', lat: 29.8640, lng: 77.8930, type: 'sports' },
  { name: 'Academic Block', lat: 29.8690, lng: 77.8970, type: 'academic' },
  { name: 'Cafeteria', lat: 29.8630, lng: 77.8920, type: 'cafeteria' },
  { name: 'Research Center', lat: 29.8700, lng: 77.8980, type: 'research' }
];

// Create custom drone icons
const createDroneIcon = (drone: Drone, isLocked: boolean) => {
  let color = '#10b981'; // active - green
  let iconText = '🚁';
  
  if (isLocked) {
    color = '#8b5cf6'; // locked - purple
    iconText = '🔒';
  } else {
    switch (drone.status) {
      case 'warning':
        color = '#f59e0b'; // warning - yellow
        iconText = '⚠️';
        break;
      case 'critical':
        color = '#ef4444'; // critical - red
        iconText = '🚨';
        break;
      case 'active':
      default:
        color = '#10b981'; // active - green
        iconText = '🚁';
        break;
    }
  }

  return L.divIcon({
    html: `
      <div style="
        width: 40px;
        height: 40px;
        background: ${color};
        border: 3px solid white;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 18px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.3);
        animation: ${drone.status === 'active' && !isLocked ? 'pulse 2s infinite' : 'none'};
      ">
        ${iconText}
      </div>
      <style>
        @keyframes pulse {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.1); opacity: 0.8; }
        }
      </style>
    `,
    className: 'custom-drone-marker',
    iconSize: [40, 40],
    iconAnchor: [20, 20],
    popupAnchor: [0, -20]
  });
};

// Create landmark icons
const createLandmarkIcon = (type: string) => {
  const icons: { [key: string]: string } = {
    gate: '🚪',
    admin: '🏛️',
    library: '📚',
    hostel: '🏠',
    sports: '⚽',
    academic: '🎓',
    cafeteria: '🍽️',
    research: '🔬'
  };

  return L.divIcon({
    html: `
      <div style="
        width: 30px;
        height: 30px;
        background: rgba(59, 130, 246, 0.9);
        border: 2px solid white;
        border-radius: 50%;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 14px;
        box-shadow: 0 2px 8px rgba(0,0,0,0.2);
      ">
        ${icons[type] || '📍'}
      </div>
    `,
    className: 'custom-landmark-marker',
    iconSize: [30, 30],
    iconAnchor: [15, 15],
    popupAnchor: [0, -15]
  });
};

const EnhancedMapComponent: React.FC<EnhancedMapProps> = ({ 
  drones, 
  onDroneClick, 
  lockedDrones = new Set() 
}) => {
  const [mapCenter] = useState<[number, number]>([29.8660, 77.8946]); // IIT Roorkee coordinates
  const [mapZoom] = useState(16);

  // Generate flight path for visualization
  const generateFlightPath = () => {
    const center = { lat: 29.8660, lng: 77.8946 };
    const radius = 0.003; // Approximate radius in degrees
    const points: [number, number][] = [];
    
    for (let i = 0; i <= 360; i += 10) {
      const angle = (i * Math.PI) / 180;
      const lat = center.lat + radius * Math.cos(angle);
      const lng = center.lng + radius * Math.sin(angle);
      points.push([lat, lng]);
    }
    
    return points;
  };

  const flightPath = generateFlightPath();

  return (
    <div style={{ height: '100%', width: '100%', borderRadius: '16px', overflow: 'hidden' }}>
      <MapContainer
        center={mapCenter}
        zoom={mapZoom}
        style={{ height: '100%', width: '100%' }}
        zoomControl={true}
        scrollWheelZoom={true}
      >
        <LayersControl position="topright">
          {/* Satellite View */}
          <LayersControl.BaseLayer checked name="🛰️ Satellite View">
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              attribution='&copy; <a href="https://www.esri.com/">Esri</a> &mdash; Source: Esri, Maxar, GeoEye, Earthstar Geographics, CNES/Airbus DS, USDA, USGS, AeroGRID, IGN, and the GIS User Community'
            />
          </LayersControl.BaseLayer>

          {/* Detailed Street Map */}
          <LayersControl.BaseLayer name="🗺️ Detailed Streets">
            <TileLayer
              url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
              attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
            />
          </LayersControl.BaseLayer>

          {/* Terrain View */}
          <LayersControl.BaseLayer name="🏔️ Terrain View">
            <TileLayer
              url="https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png"
              attribution='Map data: &copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors, <a href="http://viewfinderpanoramas.org">SRTM</a> | Map style: &copy; <a href="https://opentopomap.org">OpenTopoMap</a> (<a href="https://creativecommons.org/licenses/by-sa/3.0/">CC-BY-SA</a>)'
            />
          </LayersControl.BaseLayer>

          {/* Hybrid View */}
          <LayersControl.BaseLayer name="🌍 Hybrid View">
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
              attribution='&copy; <a href="https://www.esri.com/">Esri</a>'
            />
            <TileLayer
              url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
              attribution='&copy; <a href="https://www.esri.com/">Esri</a>'
            />
          </LayersControl.BaseLayer>

          {/* Campus Landmarks Overlay */}
          <LayersControl.Overlay checked name="🏛️ Campus Landmarks">
            <>
              {campusLandmarks.map((landmark, index) => (
                <Marker
                  key={`landmark-${index}`}
                  position={[landmark.lat, landmark.lng]}
                  icon={createLandmarkIcon(landmark.type)}
                >
                  <Popup>
                    <div style={{ textAlign: 'center', minWidth: '150px' }}>
                      <h3 style={{ margin: '0 0 8px 0', color: '#1e40af', fontWeight: 'bold' }}>
                        {landmark.name}
                      </h3>
                      <p style={{ margin: '0', fontSize: '12px', color: '#64748b' }}>
                        📍 {landmark.lat.toFixed(4)}, {landmark.lng.toFixed(4)}
                      </p>
                    </div>
                  </Popup>
                </Marker>
              ))}
            </>
          </LayersControl.Overlay>

          {/* Flight Path Overlay */}
          <LayersControl.Overlay name="✈️ Flight Path">
            <>
              <Polyline
                positions={flightPath}
                color="#3b82f6"
                weight={3}
                opacity={0.7}
                dashArray="10, 10"
              />
              <Circle
                center={mapCenter}
                radius={300} // 300 meters radius
                color="#3b82f6"
                fillColor="#3b82f6"
                fillOpacity={0.1}
                weight={2}
              />
            </>
          </LayersControl.Overlay>

          {/* Geofence Zones Overlay */}
          <LayersControl.Overlay name="🚫 Restricted Zones">
            <>
              {/* Restricted zone example */}
              <Circle
                center={[29.8700, 77.8980]}
                radius={150}
                color="#ef4444"
                fillColor="#ef4444"
                fillOpacity={0.2}
                weight={2}
              />
              <Circle
                center={[29.8620, 77.8910]}
                radius={100}
                color="#f59e0b"
                fillColor="#f59e0b"
                fillOpacity={0.2}
                weight={2}
              />
            </>
          </LayersControl.Overlay>
        </LayersControl>

        {/* Drone Markers */}
        {drones.map((drone) => (
          <Marker
            key={drone.id}
            position={[drone.lat, drone.lng]}
            icon={createDroneIcon(drone, lockedDrones.has(drone.id))}
            eventHandlers={{
              click: () => onDroneClick?.(drone)
            }}
          >
            <Popup>
              <div style={{ minWidth: '200px', textAlign: 'center' }}>
                <h3 style={{ 
                  margin: '0 0 12px 0', 
                  color: lockedDrones.has(drone.id) ? '#8b5cf6' : '#1e40af',
                  fontWeight: 'bold',
                  fontSize: '16px'
                }}>
                  {drone.id}
                  {lockedDrones.has(drone.id) && (
                    <span style={{ 
                      marginLeft: '8px', 
                      background: '#8b5cf6', 
                      color: 'white', 
                      padding: '2px 6px', 
                      borderRadius: '4px', 
                      fontSize: '10px' 
                    }}>
                      LOCKED
                    </span>
                  )}
                </h3>
                
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: '1fr 1fr', 
                  gap: '8px', 
                  marginBottom: '12px' 
                }}>
                  <div style={{ 
                    background: '#f0f9ff', 
                    padding: '8px', 
                    borderRadius: '6px',
                    border: '1px solid #e0f2fe'
                  }}>
                    <div style={{ fontSize: '12px', color: '#0369a1', fontWeight: '600' }}>🔋 Battery</div>
                    <div style={{ 
                      fontSize: '18px', 
                      fontWeight: 'bold',
                      color: drone.battery > 50 ? '#059669' : drone.battery > 20 ? '#d97706' : '#dc2626'
                    }}>
                      {drone.battery}%
                    </div>
                  </div>
                  
                  <div style={{ 
                    background: '#fef3c7', 
                    padding: '8px', 
                    borderRadius: '6px',
                    border: '1px solid #fde68a'
                  }}>
                    <div style={{ fontSize: '12px', color: '#92400e', fontWeight: '600' }}>🌬️ CO₂</div>
                    <div style={{ fontSize: '18px', fontWeight: 'bold', color: '#92400e' }}>
                      {drone.co2} PPM
                    </div>
                  </div>
                </div>

                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: '1fr 1fr', 
                  gap: '8px', 
                  fontSize: '12px',
                  color: '#64748b'
                }}>
                  <div>📏 Altitude: {drone.altitude}m</div>
                  <div>🚀 Speed: {drone.speed} m/s</div>
                </div>

                <div style={{ 
                  marginTop: '12px', 
                  fontSize: '11px', 
                  color: '#94a3b8',
                  borderTop: '1px solid #e2e8f0',
                  paddingTop: '8px'
                }}>
                  📍 {drone.lat.toFixed(6)}, {drone.lng.toFixed(6)}
                </div>
              </div>
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Map Info Panel */}
      <div style={{
        position: 'absolute',
        bottom: '16px',
        left: '16px',
        background: 'rgba(0, 0, 0, 0.8)',
        color: 'white',
        padding: '12px',
        borderRadius: '8px',
        fontSize: '12px',
        maxWidth: '250px',
        zIndex: 1000
      }}>
        <div style={{ fontWeight: 'bold', marginBottom: '8px' }}>
          🗺️ IIT Roorkee Campus Map
        </div>
        <div style={{ marginBottom: '4px' }}>
          📍 Center: 29.8660°N, 77.8946°E
        </div>
        <div style={{ marginBottom: '4px' }}>
          🚁 Active Drones: {drones.filter(d => d.status === 'active').length}
        </div>
        <div>
          🔒 Locked: {lockedDrones.size}
        </div>
      </div>

      {/* Layer Control Info */}
      <div style={{
        position: 'absolute',
        top: '16px',
        left: '16px',
        background: 'rgba(59, 130, 246, 0.9)',
        color: 'white',
        padding: '8px 12px',
        borderRadius: '8px',
        fontSize: '12px',
        fontWeight: 'bold',
        zIndex: 1000
      }}>
        🛰️ Use layer control (top-right) to switch map views
      </div>
    </div>
  );
};

export default EnhancedMapComponent;