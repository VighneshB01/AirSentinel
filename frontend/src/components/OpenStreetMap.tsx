import React, { useEffect, useRef, useState } from 'react';
import { MapPin, Navigation, Zap, Battery, Thermometer } from 'lucide-react';

// OpenStreetMap component using Leaflet
const OpenStreetMap: React.FC<{
  sensorData: any[];
  onMarkerClick?: (data: any) => void;
  darkMode?: boolean;
  showRoute?: boolean;
  centerLocation?: { lat: number; lng: number };
}> = ({ 
  sensorData, 
  onMarkerClick, 
  darkMode = false, 
  showRoute = true,
  centerLocation = { lat: 29.8660, lng: 77.8946 } // IIT Roorkee
}) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const routeLayerRef = useRef<any>(null);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);

  // Load Leaflet dynamically
  const loadLeaflet = async () => {
    try {
      // Load Leaflet CSS
      if (!document.querySelector('link[href*="leaflet.css"]')) {
        const link = document.createElement('link');
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
      }

      // Load Leaflet JS
      if (!(window as any).L) {
        await new Promise((resolve, reject) => {
          const script = document.createElement('script');
          script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
          script.onload = resolve;
          script.onerror = reject;
          document.head.appendChild(script);
        });
      }

      return (window as any).L;
    } catch (error) {
      throw new Error('Failed to load Leaflet library');
    }
  };

  // Initialize map
  const initializeMap = async () => {
    if (!mapRef.current) return;

    try {
      setMapError(null);
      setMapLoaded(false);

      const L = await loadLeaflet();

      // Clear existing map
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
      }

      // Create map instance
      const map = L.map(mapRef.current, {
        center: [centerLocation.lat, centerLocation.lng],
        zoom: 15,
        zoomControl: true,
        attributionControl: true
      });

      // Add OpenStreetMap tiles
      const tileLayer = darkMode 
        ? L.tileLayer('https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>',
            subdomains: 'abcd',
            maxZoom: 20
          })
        : L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
            maxZoom: 20
          });

      tileLayer.addTo(map);

      // Add IIT Roorkee campus marker
      const campusIcon = L.divIcon({
        html: `
          <div class="campus-marker">
            <div class="campus-icon">🏛️</div>
            <div class="campus-label">IIT Roorkee</div>
          </div>
        `,
        className: 'custom-campus-marker',
        iconSize: [80, 40],
        iconAnchor: [40, 40]
      });

      L.marker([29.8660, 77.8946], { icon: campusIcon })
        .addTo(map)
        .bindPopup(`
          <div class="campus-popup">
            <h3>🏛️ IIT Roorkee Campus</h3>
            <p><strong>Location:</strong> Roorkee, Uttarakhand</p>
            <p><strong>Coordinates:</strong> 29.8660°N, 77.8946°E</p>
            <p><strong>Monitoring Zone:</strong> Active</p>
          </div>
        `);

      mapInstanceRef.current = map;
      setMapLoaded(true);

      // Add drone markers and route
      updateDroneData(map, L);

      console.log('✅ OpenStreetMap initialized successfully');

    } catch (error) {
      console.error('❌ Error initializing map:', error);
      setMapError(error instanceof Error ? error.message : 'Failed to initialize map');
    }
  };

  // Update drone markers and route
  const updateDroneData = (map: any, L: any) => {
    if (!map || !L || !sensorData.length) return;

    try {
      // Clear existing markers
      markersRef.current.forEach(marker => {
        map.removeLayer(marker);
      });
      markersRef.current = [];

      // Clear existing route
      if (routeLayerRef.current) {
        map.removeLayer(routeLayerRef.current);
      }

      // Sort sensor data by timestamp
      const sortedData = [...sensorData].sort((a, b) => 
        a.timestamp.toDate().getTime() - b.timestamp.toDate().getTime()
      );

      // Create route polyline if enabled
      if (showRoute && sortedData.length > 1) {
        const routeCoords = sortedData.map(reading => [reading.latitude, reading.longitude]);
        
        routeLayerRef.current = L.polyline(routeCoords, {
          color: '#3b82f6',
          weight: 3,
          opacity: 0.7,
          dashArray: '10, 5'
        }).addTo(map);

        // Add direction arrows
        const decorator = L.polylineDecorator(routeLayerRef.current, {
          patterns: [{
            offset: 25,
            repeat: 50,
            symbol: L.Symbol.arrowHead({
              pixelSize: 10,
              polygon: false,
              pathOptions: { stroke: true, weight: 2, color: '#3b82f6' }
            })
          }]
        });
        
        if ((window as any).L.polylineDecorator) {
          decorator.addTo(map);
        }
      }

      // Add drone markers
      sortedData.forEach((reading, index) => {
        const isLatest = index === sortedData.length - 1;
        const co2Color = getCO2Color(reading.co2_level);
        const batteryColor = getBatteryColor(reading.battery_percent);

        // Create custom drone icon
        const droneIcon = L.divIcon({
          html: `
            <div class="drone-marker ${isLatest ? 'latest' : 'historical'}">
              <div class="drone-icon" style="background-color: ${co2Color}">
                🚁
              </div>
              ${isLatest ? '<div class="pulse-ring"></div>' : ''}
              <div class="drone-info">
                <div class="co2-level" style="color: ${co2Color}">${reading.co2_level} PPM</div>
                <div class="battery-level" style="color: ${batteryColor}">${reading.battery_percent}%</div>
              </div>
            </div>
          `,
          className: 'custom-drone-marker',
          iconSize: [60, 60],
          iconAnchor: [30, 30]
        });

        const marker = L.marker([reading.latitude, reading.longitude], { icon: droneIcon })
          .addTo(map)
          .bindPopup(createDronePopup(reading, isLatest));

        // Add click event
        marker.on('click', () => {
          if (onMarkerClick) {
            onMarkerClick(reading);
          }
        });

        markersRef.current.push(marker);
      });

      // Fit map to show all markers
      if (sortedData.length > 0) {
        const group = new L.featureGroup(markersRef.current);
        map.fitBounds(group.getBounds().pad(0.1));
      }

    } catch (error) {
      console.error('Error updating drone data:', error);
    }
  };

  // Create drone popup content
  const createDronePopup = (reading: any, isLatest: boolean) => {
    const co2Category = getCO2Category(reading.co2_level);
    const batteryStatus = getBatteryStatus(reading.battery_percent);
    
    return `
      <div class="drone-popup">
        <div class="popup-header">
          <h3>🚁 ${reading.device_id} ${isLatest ? '(Live)' : ''}</h3>
          ${isLatest ? '<span class="live-indicator">● LIVE</span>' : ''}
        </div>
        
        <div class="popup-content">
          <div class="metric">
            <span class="metric-icon">🌡️</span>
            <span class="metric-label">CO₂ Level:</span>
            <span class="metric-value co2-${co2Category.toLowerCase()}">${reading.co2_level} PPM</span>
            <span class="metric-status">${co2Category}</span>
          </div>
          
          <div class="metric">
            <span class="metric-icon">🔋</span>
            <span class="metric-label">Battery:</span>
            <span class="metric-value battery-${batteryStatus.toLowerCase()}">${reading.battery_percent}%</span>
            <span class="metric-status">${batteryStatus}</span>
          </div>
          
          <div class="metric">
            <span class="metric-icon">📍</span>
            <span class="metric-label">Location:</span>
            <span class="metric-value coordinates">${reading.latitude.toFixed(4)}°N, ${reading.longitude.toFixed(4)}°E</span>
          </div>
          
          <div class="metric">
            <span class="metric-icon">⏰</span>
            <span class="metric-label">Time:</span>
            <span class="metric-value">${reading.timestamp?.toDate ? reading.timestamp.toDate().toLocaleString() : 'N/A'}</span>
          </div>
          
          ${reading.verified ? 
            '<div class="verification-status verified">✅ Blockchain Verified</div>' : 
            '<div class="verification-status pending">⏳ Pending Verification</div>'
          }
        </div>
      </div>
    `;
  };

  // Helper functions
  const getCO2Color = (co2Level: number): string => {
    if (co2Level <= 400) return '#22c55e'; // Green
    if (co2Level <= 600) return '#eab308'; // Yellow
    if (co2Level <= 800) return '#f97316'; // Orange
    return '#ef4444'; // Red
  };

  const getCO2Category = (co2Level: number): string => {
    if (co2Level <= 400) return 'Safe';
    if (co2Level <= 600) return 'Moderate';
    if (co2Level <= 800) return 'High';
    return 'Danger';
  };

  const getBatteryColor = (batteryLevel: number): string => {
    if (batteryLevel > 60) return '#22c55e'; // Green
    if (batteryLevel > 30) return '#eab308'; // Yellow
    if (batteryLevel > 15) return '#f97316'; // Orange
    return '#ef4444'; // Red
  };

  const getBatteryStatus = (batteryLevel: number): string => {
    if (batteryLevel > 60) return 'Good';
    if (batteryLevel > 30) return 'Medium';
    if (batteryLevel > 15) return 'Low';
    return 'Critical';
  };

  // Initialize map on mount
  useEffect(() => {
    initializeMap();

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
      }
    };
  }, [darkMode, centerLocation]);

  // Update drone data when sensor data changes
  useEffect(() => {
    if (mapInstanceRef.current && mapLoaded) {
      const L = (window as any).L;
      if (L) {
        updateDroneData(mapInstanceRef.current, L);
      }
    }
  }, [sensorData, showRoute, mapLoaded]);

  if (mapError) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-lg">
        <div className="text-center p-6">
          <MapPin className="w-16 h-16 text-orange-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-orange-600 mb-2">Map Loading Issue</h3>
          <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">{mapError}</p>
          <button 
            onClick={initializeMap}
            className="px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
          >
            Retry Map Loading
          </button>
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
              Loading OpenStreetMap
            </h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              Initializing drone tracking system...
            </p>
          </div>
        </div>
      )}

      {/* Map Controls */}
      {mapLoaded && (
        <div className="absolute top-4 right-4 space-y-3">
          {/* Legend */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-3 border border-gray-200 dark:border-gray-700">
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

          {/* Stats */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-3 border border-gray-200 dark:border-gray-700">
            <div className="text-xs space-y-1">
              <div className="flex items-center justify-between">
                <span className="text-gray-600 dark:text-gray-400">Active Drones:</span>
                <span className="font-semibold">{new Set(sensorData.map(d => d.device_id)).size}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600 dark:text-gray-400">Data Points:</span>
                <span className="font-semibold">{sensorData.length}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-gray-600 dark:text-gray-400">Route Shown:</span>
                <span className={`font-semibold ${showRoute ? 'text-green-600' : 'text-gray-400'}`}>
                  {showRoute ? 'Yes' : 'No'}
                </span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Custom Styles */}
      <style jsx>{`
        .custom-campus-marker {
          background: transparent !important;
          border: none !important;
        }
        
        .campus-marker {
          text-align: center;
          font-size: 12px;
          font-weight: bold;
        }
        
        .campus-icon {
          font-size: 20px;
          margin-bottom: 2px;
        }
        
        .campus-label {
          background: rgba(59, 130, 246, 0.9);
          color: white;
          padding: 2px 6px;
          border-radius: 4px;
          font-size: 10px;
        }
        
        .custom-drone-marker {
          background: transparent !important;
          border: none !important;
        }
        
        .drone-marker {
          position: relative;
          text-align: center;
        }
        
        .drone-icon {
          width: 40px;
          height: 40px;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 20px;
          border: 3px solid white;
          box-shadow: 0 2px 8px rgba(0,0,0,0.3);
          margin: 0 auto 4px;
        }
        
        .drone-marker.latest .drone-icon {
          animation: pulse 2s infinite;
        }
        
        .pulse-ring {
          position: absolute;
          top: -5px;
          left: 50%;
          transform: translateX(-50%);
          width: 50px;
          height: 50px;
          border: 2px solid #3b82f6;
          border-radius: 50%;
          animation: pulse-ring 2s infinite;
        }
        
        .drone-info {
          font-size: 8px;
          font-weight: bold;
          line-height: 1;
        }
        
        .co2-level, .battery-level {
          display: block;
          background: rgba(255,255,255,0.9);
          padding: 1px 3px;
          border-radius: 2px;
          margin: 1px 0;
        }
        
        @keyframes pulse {
          0% { transform: scale(1); }
          50% { transform: scale(1.1); }
          100% { transform: scale(1); }
        }
        
        @keyframes pulse-ring {
          0% { transform: translateX(-50%) scale(0.8); opacity: 1; }
          100% { transform: translateX(-50%) scale(1.4); opacity: 0; }
        }
        
        .drone-popup {
          font-family: system-ui, sans-serif;
          min-width: 250px;
        }
        
        .popup-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 12px;
          padding-bottom: 8px;
          border-bottom: 1px solid #e5e7eb;
        }
        
        .popup-header h3 {
          margin: 0;
          font-size: 16px;
          font-weight: bold;
        }
        
        .live-indicator {
          color: #22c55e;
          font-size: 12px;
          font-weight: bold;
        }
        
        .metric {
          display: grid;
          grid-template-columns: 20px 1fr auto;
          gap: 8px;
          align-items: center;
          margin-bottom: 8px;
          font-size: 14px;
        }
        
        .metric-icon {
          font-size: 16px;
        }
        
        .metric-label {
          font-weight: 500;
          color: #6b7280;
        }
        
        .metric-value {
          font-weight: bold;
          text-align: right;
        }
        
        .metric-value.coordinates {
          font-family: monospace;
          font-size: 12px;
        }
        
        .metric-status {
          grid-column: 3;
          font-size: 11px;
          padding: 2px 6px;
          border-radius: 4px;
          font-weight: bold;
        }
        
        .co2-safe { color: #22c55e; }
        .co2-moderate { color: #eab308; }
        .co2-high { color: #f97316; }
        .co2-danger { color: #ef4444; }
        
        .battery-good { color: #22c55e; }
        .battery-medium { color: #eab308; }
        .battery-low { color: #f97316; }
        .battery-critical { color: #ef4444; }
        
        .verification-status {
          margin-top: 12px;
          padding: 6px 12px;
          border-radius: 6px;
          text-align: center;
          font-size: 12px;
          font-weight: bold;
        }
        
        .verification-status.verified {
          background: #dcfce7;
          color: #166534;
        }
        
        .verification-status.pending {
          background: #fef3c7;
          color: #92400e;
        }
        
        .campus-popup h3 {
          margin: 0 0 8px 0;
          font-size: 16px;
          font-weight: bold;
        }
        
        .campus-popup p {
          margin: 4px 0;
          font-size: 14px;
        }
      `}</style>
    </div>
  );
};

export default OpenStreetMap;