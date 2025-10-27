import React, { useEffect, useRef, useState, useCallback } from 'react';
import { AlertTriangle, MapPin, Layers, RotateCcw } from 'lucide-react';

// Mappls Map Component using official SDK
const MapplsMap: React.FC<{
  sensorData: any[];
  onMarkerClick?: (data: any) => void;
  darkMode?: boolean;
  showHeatmap?: boolean;
  onCenterOnDrone?: () => void;
}> = ({ sensorData, onMarkerClick, darkMode = false, showHeatmap = true, onCenterOnDrone }) => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markersRef = useRef<any[]>([]);
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [lastUpdateTime, setLastUpdateTime] = useState<Date>(new Date());

  // IIT Roorkee coordinates
  const IIT_ROORKEE = { lat: 29.8660, lng: 77.8946 };

  const loadMapplsScript = useCallback(() => {
    return new Promise<void>((resolve, reject) => {
      // Check if Mappls is already loaded
      if (window.mappls) {
        resolve();
        return;
      }

      // Remove existing script if any
      const existingScript = document.querySelector('script[src*="mappls.com"]');
      if (existingScript) {
        existingScript.remove();
      }

      const script = document.createElement('script');
      // Using the official Mappls Web SDK
      script.src = 'https://apis.mappls.com/advancedmaps/api/accgznsdlqrtkkzhcvbwqjqsruqzfunkrtabth/map_sdk?layer=vector&v=3.0';
      script.async = true;
      script.defer = true;

      script.onload = () => {
        // Wait a bit for the library to fully initialize
        setTimeout(() => {
          if (window.mappls) {
            resolve();
          } else {
            reject(new Error('Mappls library not available after loading'));
          }
        }, 100);
      };

      script.onerror = () => {
        reject(new Error('Failed to load Mappls script'));
      };

      document.head.appendChild(script);
    });
  }, []);

  const initializeMap = useCallback(async () => {
    if (!mapRef.current) return;

    try {
      setMapError(null);
      setMapLoaded(false);

      await loadMapplsScript();

      if (!window.mappls) {
        throw new Error('Mappls library not loaded');
      }

      // Clear existing map
      mapRef.current.innerHTML = '';

      // Initialize map with proper options
      const mapOptions = {
        center: [IIT_ROORKEE.lat, IIT_ROORKEE.lng],
        zoom: 15,
        zoomControl: true,
        location: false,
        fullscreenControl: true,
        traffic: false,
        geolocation: false,
        disableDoubleClickZoom: false,
        backgroundColor: darkMode ? '#1f2937' : '#ffffff'
      };

      console.log('Initializing Mappls map with options:', mapOptions);

      // Create map instance
      const map = new window.mappls.Map(mapRef.current.id || 'map', mapOptions);

      // Wait for map to load
      map.on('load', () => {
        console.log('✅ Mappls map loaded successfully');
        setMapLoaded(true);
        setLastUpdateTime(new Date());
        mapInstanceRef.current = map;
        
        // Add initial markers
        updateMarkers(map);
      });

      map.on('error', (error: any) => {
        console.error('❌ Mappls map error:', error);
        setMapError('Map rendering error: ' + (error.message || 'Unknown error'));
      });

    } catch (error) {
      console.error('❌ Error initializing Mappls map:', error);
      setMapError(error instanceof Error ? error.message : 'Failed to initialize map');
    }
  }, [darkMode]);

  const updateMarkers = useCallback((map: any) => {
    if (!map || !sensorData.length) return;

    try {
      // Clear existing markers
      markersRef.current.forEach(marker => {
        if (marker && marker.remove) {
          marker.remove();
        }
      });
      markersRef.current = [];

      // Add markers for each sensor reading
      sensorData.forEach((reading, index) => {
        const isLatest = index === 0;
        const co2Color = getCO2Color(reading.co2_level);
        
        // Create marker
        const marker = new window.mappls.Marker({
          map: map,
          position: { lat: reading.latitude, lng: reading.longitude },
          fitbounds: false,
          icon: {
            url: createMarkerIcon(co2Color, isLatest),
            size: { width: isLatest ? 50 : 40, height: isLatest ? 50 : 40 },
            anchor: { x: 25, y: 25 }
          }
        });

        // Add popup
        const popupContent = createPopupContent(reading, isLatest, co2Color);
        marker.bindPopup(popupContent, {
          openButton: true,
          closeButton: true
        });

        // Add click event
        marker.addListener('click', () => {
          if (onMarkerClick) {
            onMarkerClick(reading);
          }
        });

        markersRef.current.push(marker);
      });

      // Center on latest reading
      if (sensorData.length > 0) {
        const latest = sensorData[0];
        map.setCenter({ lat: latest.latitude, lng: latest.longitude });
      }

    } catch (error) {
      console.error('Error updating markers:', error);
    }
  }, [sensorData, onMarkerClick]);

  // Helper function to get CO2 color
  const getCO2Color = (co2Level: number): string => {
    if (co2Level <= 400) return '#22c55e'; // Green
    if (co2Level <= 600) return '#eab308'; // Yellow
    if (co2Level <= 800) return '#f97316'; // Orange
    return '#ef4444'; // Red
  };

  // Helper function to create marker icon
  const createMarkerIcon = (color: string, isLatest: boolean): string => {
    const canvas = document.createElement('canvas');
    const size = isLatest ? 50 : 40;
    canvas.width = size;
    canvas.height = size;
    const ctx = canvas.getContext('2d');
    
    if (ctx) {
      // Draw circle
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.arc(size/2, size/2, size/2 - 3, 0, 2 * Math.PI);
      ctx.fill();
      
      // Draw border
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 3;
      ctx.stroke();
      
      // Add drone emoji
      ctx.font = `${size/3}px Arial`;
      ctx.textAlign = 'center';
      ctx.fillStyle = '#ffffff';
      ctx.fillText('🚁', size/2, size/2 + size/8);
    }
    
    return canvas.toDataURL();
  };

  // Helper function to create popup content
  const createPopupContent = (reading: any, isLatest: boolean, co2Color: string): string => {
    const co2Category = reading.co2_level <= 400 ? 'Safe' : 
                       reading.co2_level <= 600 ? 'Moderate' : 
                       reading.co2_level <= 800 ? 'High' : 'Danger';

    return `
      <div style="padding: 12px; min-width: 200px; font-family: system-ui, sans-serif;">
        <div style="display: flex; align-items: center; margin-bottom: 10px;">
          <div style="width: 8px; height: 8px; background: ${isLatest ? '#22c55e' : '#6b7280'}; border-radius: 50%; margin-right: 8px;"></div>
          <h3 style="margin: 0; font-size: 16px; font-weight: bold;">${reading.device_id} ${isLatest ? '(Live)' : ''}</h3>
        </div>
        <div style="display: grid; gap: 8px; font-size: 14px;">
          <div style="display: flex; justify-content: space-between;">
            <span>🌡️ CO₂ Level:</span>
            <span style="color: ${co2Color}; font-weight: bold;">${reading.co2_level} PPM</span>
          </div>
          <div style="text-align: center; margin: 5px 0;">
            <span style="background: ${co2Color}; color: white; padding: 2px 8px; border-radius: 12px; font-size: 12px; font-weight: bold;">
              ${co2Category.toUpperCase()}
            </span>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span>🔋 Battery:</span>
            <span style="color: ${reading.battery_percent > 20 ? '#22c55e' : '#ef4444'}; font-weight: bold;">${reading.battery_percent}%</span>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span>📍 Location:</span>
            <span style="font-family: monospace; font-size: 11px;">${reading.latitude.toFixed(4)}°N, ${reading.longitude.toFixed(4)}°E</span>
          </div>
          <div style="display: flex; justify-content: space-between;">
            <span>⏰ Time:</span>
            <span style="font-size: 12px;">${reading.timestamp?.toDate ? reading.timestamp.toDate().toLocaleTimeString() : 'N/A'}</span>
          </div>
          ${reading.verified ? 
            '<div style="background: #dcfce7; color: #166534; padding: 4px 8px; border-radius: 4px; font-size: 12px; text-align: center; margin-top: 8px;">✅ Blockchain Verified</div>' : 
            '<div style="background: #fef3c7; color: #92400e; padding: 4px 8px; border-radius: 4px; font-size: 12px; text-align: center; margin-top: 8px;">⏳ Pending Verification</div>'
          }
        </div>
      </div>
    `;
  };

  // Center on drone function
  const centerOnDrone = useCallback(() => {
    if (mapInstanceRef.current && sensorData.length > 0) {
      const latest = sensorData[0];
      mapInstanceRef.current.setCenter({ lat: latest.latitude, lng: latest.longitude });
      mapInstanceRef.current.setZoom(17);
      if (onCenterOnDrone) {
        onCenterOnDrone();
      }
    }
  }, [sensorData, onCenterOnDrone]);

  // Initialize map on mount
  useEffect(() => {
    if (mapRef.current) {
      // Set a unique ID for the map container
      mapRef.current.id = 'mappls-map-' + Math.random().toString(36).substr(2, 9);
      initializeMap();
    }

    return () => {
      // Cleanup
      if (mapInstanceRef.current) {
        try {
          markersRef.current.forEach(marker => {
            if (marker && marker.remove) {
              marker.remove();
            }
          });
          markersRef.current = [];
        } catch (e) {
          console.warn('Error during cleanup:', e);
        }
      }
    };
  }, [initializeMap]);

  // Update markers when sensor data changes
  useEffect(() => {
    if (mapInstanceRef.current && mapLoaded) {
      updateMarkers(mapInstanceRef.current);
    }
  }, [sensorData, mapLoaded, updateMarkers]);

  // Expose center function globally
  useEffect(() => {
    (window as any).centerOnDrone = centerOnDrone;
  }, [centerOnDrone]);

  if (mapError) {
    return (
      <div className="h-full flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-lg">
        <div className="text-center p-6">
          <AlertTriangle className="w-16 h-16 text-orange-500 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-orange-600 mb-2">Map Loading Issue</h3>
          <p className="text-gray-600 dark:text-gray-400 text-sm mb-4">{mapError}</p>
          <div className="bg-blue-50 dark:bg-blue-900/20 p-4 rounded-lg text-left">
            <h4 className="font-semibold text-blue-800 dark:text-blue-300 mb-2">Demo Mode Active</h4>
            <p className="text-blue-700 dark:text-blue-400 text-sm">
              The map service is currently unavailable, but you can still see the drone data and controls.
            </p>
          </div>
          <button 
            onClick={initializeMap}
            className="mt-4 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors"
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
              Loading Mappls Map
            </h3>
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              Initializing real-time drone tracking...
            </p>
          </div>
        </div>
      )}

      {/* Map Controls */}
      {mapLoaded && (
        <div className="absolute top-4 right-4 space-y-3">
          {/* Legend */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-3 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between mb-2">
              <h4 className="text-sm font-semibold">CO₂ Levels</h4>
              {showHeatmap && (
                <div className="flex items-center space-x-1">
                  <Layers className="w-3 h-3 text-blue-500" />
                  <span className="text-xs text-blue-500">Live</span>
                </div>
              )}
            </div>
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

          {/* Update Status */}
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-2 border border-gray-200 dark:border-gray-700">
            <div className="flex items-center space-x-2 text-xs">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
              <span className="text-gray-600 dark:text-gray-400">
                Updated: {lastUpdateTime.toLocaleTimeString()}
              </span>
            </div>
          </div>

          {/* Center Button */}
          <button
            onClick={centerOnDrone}
            className="bg-blue-500 hover:bg-blue-600 text-white p-2 rounded-lg shadow-lg transition-colors"
            title="Center on Drone"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      )}
    </div>
  );
};

// Declare global types for Mappls
declare global {
  interface Window {
    mappls: any;
  }
}

export default MapplsMap;