import React, { useState, useEffect, useRef, useCallback } from 'react';
import { 
  Shield, 
  AlertTriangle, 
  Plus, 
  Edit, 
  Trash2, 
  MapPin, 
  Clock, 
  Volume2, 
  VolumeX,
  X,
  Save,
  RotateCcw,
  Eye,
  EyeOff
} from 'lucide-react';
import { useGeofences } from '../../hooks/useGeofences';
import { useAlerts } from '../../hooks/useAlerts';
import { useSensorData } from '../../hooks/useSensorData';
import { createDocument, updateDocument, deleteDocument, COLLECTIONS } from '../../firebase';
import { Geofence, Alert, SensorReading, GeofenceInput } from '../../types';
import { MAPPLS_CONFIG } from '../../utils/mapConfig';
import BreachLogTable from '../BreachLogTable';

interface GeofenceFormData {
  name: string;
  zone_type: 'restricted' | 'monitoring' | 'safe';
  coordinates: Array<{ lat: number; lng: number }>;
}

const GeofencingTab: React.FC = () => {
  const mapRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const drawingManagerRef = useRef<any>(null);
  const geofencePolygonsRef = useRef<any[]>([]);
  const alertSoundRef = useRef<HTMLAudioElement | null>(null);

  // State management
  const [mapLoaded, setMapLoaded] = useState(false);
  const [mapError, setMapError] = useState<string | null>(null);
  const [isDrawing, setIsDrawing] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingGeofence, setEditingGeofence] = useState<Geofence | null>(null);
  const [currentPolygon, setCurrentPolygon] = useState<Array<{ lat: number; lng: number }>>([]);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [showBreachModal, setShowBreachModal] = useState(false);
  const [currentBreach, setCurrentBreach] = useState<Alert | null>(null);
  const [geofenceVisibility, setGeofenceVisibility] = useState<Record<string, boolean>>({});

  // Form state
  const [formData, setFormData] = useState<GeofenceFormData>({
    name: '',
    zone_type: 'monitoring',
    coordinates: []
  });

  // Hooks
  const { geofences, loading: geofencesLoading, error: geofencesError } = useGeofences();
  const { alerts, loading: alertsLoading } = useAlerts({ limit: 50 });
  const { data: sensorData } = useSensorData({ limit: 1 }); // Get latest sensor reading for breach detection

  // IIT Roorkee coordinates
  const IIT_ROORKEE = { lat: 29.8660, lng: 77.8946 };

  // Initialize Web Audio API for alerts
  useEffect(() => {
    if (soundEnabled) {
      alertSoundRef.current = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT');
    }
  }, [soundEnabled]);

  // Load MapmyIndia script
  const loadMapplsScript = useCallback(() => {
    return new Promise<void>((resolve, reject) => {
      if (window.mappls) {
        resolve();
        return;
      }

      const script = document.createElement('script');
      script.src = `https://apis.mappls.com/advancedmaps/api/${MAPPLS_CONFIG.API_KEY}/map_sdk?layer=vector&v=3.0&callback=initializeMap`;
      script.async = true;
      script.defer = true;

      (window as any).initializeMap = () => {
        resolve();
      };

      script.onerror = () => {
        reject(new Error('Failed to load Mappls script'));
      };

      document.head.appendChild(script);
    });
  }, []);

  // Initialize map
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

      // Initialize map
      const mapOptions = {
        center: [IIT_ROORKEE.lat, IIT_ROORKEE.lng],
        zoom: 15,
        zoomControl: true,
        location: false,
        fullscreenControl: true,
        traffic: false,
        geolocation: false,
        disableDoubleClickZoom: false
      };

      const map = new window.mappls.Map(mapRef.current.id || 'geofence-map', mapOptions);

      map.on('load', () => {
        console.log('✅ Geofencing map loaded successfully');
        setMapLoaded(true);
        mapInstanceRef.current = map;
        
        // Initialize drawing tools
        initializeDrawingTools(map);
        
        // Load existing geofences
        loadGeofencesOnMap(map);
      });

      map.on('error', (error: any) => {
        console.error('❌ Geofencing map error:', error);
        setMapError('Map rendering error: ' + (error.message || 'Unknown error'));
      });

    } catch (error) {
      console.error('❌ Error initializing geofencing map:', error);
      setMapError(error instanceof Error ? error.message : 'Failed to initialize map');
    }
  }, []);

  // Initialize drawing tools
  const initializeDrawingTools = (map: any) => {
    try {
      // Add click listener for polygon drawing
      map.on('click', (e: any) => {
        if (isDrawing) {
          const coords = { lat: e.latlng.lat, lng: e.latlng.lng };
          setCurrentPolygon(prev => [...prev, coords]);
        }
      });

      // Add double-click listener to finish polygon
      map.on('dblclick', (e: any) => {
        if (isDrawing && currentPolygon.length >= 3) {
          finishDrawing();
        }
      });

    } catch (error) {
      console.error('Error initializing drawing tools:', error);
    }
  };

  // Load geofences on map
  const loadGeofencesOnMap = (map: any) => {
    // Clear existing polygons
    geofencePolygonsRef.current.forEach(polygon => {
      if (polygon && polygon.remove) {
        polygon.remove();
      }
    });
    geofencePolygonsRef.current = [];

    // Add geofence polygons
    geofences.forEach(geofence => {
      if (geofenceVisibility[geofence.id!] !== false) {
        addGeofenceToMap(map, geofence);
      }
    });
  };

  // Add geofence to map
  const addGeofenceToMap = (map: any, geofence: Geofence) => {
    try {
      const color = getGeofenceColor(geofence.zone_type);
      
      // Create polygon
      const polygon = new window.mappls.Polygon({
        map: map,
        paths: geofence.coordinates.map(coord => ({ lat: coord.lat, lng: coord.lng })),
        fillColor: color,
        fillOpacity: 0.3,
        strokeColor: color,
        strokeOpacity: 0.8,
        strokeWeight: 2
      });

      // Add popup
      const popupContent = `
        <div style="padding: 10px; font-family: system-ui, sans-serif;">
          <h4 style="margin: 0 0 8px 0; color: ${color};">${geofence.name}</h4>
          <p style="margin: 0; font-size: 12px; color: #666;">
            Type: ${geofence.zone_type.toUpperCase()}<br>
            Created: ${geofence.created_at.toDate().toLocaleDateString()}
          </p>
        </div>
      `;

      polygon.bindPopup(popupContent);
      geofencePolygonsRef.current.push(polygon);

    } catch (error) {
      console.error('Error adding geofence to map:', error);
    }
  };

  // Get geofence color based on type
  const getGeofenceColor = (type: string): string => {
    switch (type) {
      case 'restricted': return '#ef4444';
      case 'monitoring': return '#eab308';
      case 'safe': return '#22c55e';
      default: return '#6b7280';
    }
  };

  // Start drawing mode
  const startDrawing = () => {
    setIsDrawing(true);
    setCurrentPolygon([]);
    setShowCreateForm(true);
  };

  // Finish drawing
  const finishDrawing = () => {
    setIsDrawing(false);
    setFormData(prev => ({ ...prev, coordinates: currentPolygon }));
  };

  // Cancel drawing
  const cancelDrawing = () => {
    setIsDrawing(false);
    setCurrentPolygon([]);
    setShowCreateForm(false);
    setFormData({ name: '', zone_type: 'monitoring', coordinates: [] });
  };

  // Handle form submission
  const handleCreateGeofence = async () => {
    try {
      if (!formData.name.trim() || formData.coordinates.length < 3) {
        alert('Please provide a name and draw a polygon with at least 3 points');
        return;
      }

      const geofenceData: GeofenceInput = {
        name: formData.name.trim(),
        zone_type: formData.zone_type,
        coordinates: formData.coordinates
      };

      await createDocument(COLLECTIONS.GEOFENCES, {
        ...geofenceData,
        active: true
      });

      console.log('✅ Geofence created successfully');
      
      // Reset form
      cancelDrawing();
      
      // Reload geofences on map
      if (mapInstanceRef.current) {
        loadGeofencesOnMap(mapInstanceRef.current);
      }

    } catch (error) {
      console.error('❌ Error creating geofence:', error);
      alert('Failed to create geofence. Please try again.');
    }
  };

  // Delete geofence
  const handleDeleteGeofence = async (geofenceId: string) => {
    if (!confirm('Are you sure you want to delete this geofence?')) return;

    try {
      await deleteDocument(COLLECTIONS.GEOFENCES, geofenceId);
      console.log('✅ Geofence deleted successfully');
      
      // Reload geofences on map
      if (mapInstanceRef.current) {
        loadGeofencesOnMap(mapInstanceRef.current);
      }
    } catch (error) {
      console.error('❌ Error deleting geofence:', error);
      alert('Failed to delete geofence. Please try again.');
    }
  };

  // Toggle geofence visibility
  const toggleGeofenceVisibility = (geofenceId: string) => {
    setGeofenceVisibility(prev => ({
      ...prev,
      [geofenceId]: !prev[geofenceId]
    }));
  };

  // Point-in-polygon algorithm for breach detection
  const isPointInPolygon = (point: { lat: number; lng: number }, polygon: Array<{ lat: number; lng: number }>): boolean => {
    let inside = false;
    for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
      if (((polygon[i].lat > point.lat) !== (polygon[j].lat > point.lat)) &&
          (point.lng < (polygon[j].lng - polygon[i].lng) * (point.lat - polygon[i].lat) / (polygon[j].lat - polygon[i].lat) + polygon[i].lng)) {
        inside = !inside;
      }
    }
    return inside;
  };

  // Check for geofence breaches
  useEffect(() => {
    if (sensorData.length > 0 && geofences.length > 0) {
      const latestReading = sensorData[0];
      const dronePosition = { lat: latestReading.latitude, lng: latestReading.longitude };

      geofences.forEach(geofence => {
        if (geofence.zone_type === 'restricted' && geofence.active) {
          const isInside = isPointInPolygon(dronePosition, geofence.coordinates);
          
          if (isInside) {
            // Create breach alert
            const breachAlert: Partial<Alert> = {
              alert_id: `breach_${Date.now()}`,
              severity: 'DANGER',
              message: `Drone breached restricted zone: ${geofence.name}`,
              location: {
                latitude: latestReading.latitude,
                longitude: latestReading.longitude
              },
              co2_level: latestReading.co2_level,
              acknowledged: false
            };

            // Show breach modal
            setCurrentBreach(breachAlert as Alert);
            setShowBreachModal(true);

            // Play alert sound
            if (soundEnabled && alertSoundRef.current) {
              alertSoundRef.current.play().catch(console.error);
            }

            // Show browser notification
            if (Notification.permission === 'granted') {
              new Notification('Geofence Breach Detected!', {
                body: `Drone entered restricted zone: ${geofence.name}`,
                icon: '/favicon.ico'
              });
            }
          }
        }
      });
    }
  }, [sensorData, geofences, soundEnabled]);

  // Request notification permission
  useEffect(() => {
    if (Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Initialize map on mount
  useEffect(() => {
    if (mapRef.current) {
      mapRef.current.id = 'geofence-map-' + Math.random().toString(36).substr(2, 9);
      initializeMap();
    }

    return () => {
      // Cleanup
      if (mapInstanceRef.current) {
        geofencePolygonsRef.current.forEach(polygon => {
          if (polygon && polygon.remove) {
            polygon.remove();
          }
        });
        geofencePolygonsRef.current = [];
      }
    };
  }, [initializeMap]);

  // Update geofences on map when data changes
  useEffect(() => {
    if (mapInstanceRef.current && mapLoaded) {
      loadGeofencesOnMap(mapInstanceRef.current);
    }
  }, [geofences, mapLoaded, geofenceVisibility]);

  // Filter recent alerts (last 24 hours)
  const recentAlerts = alerts.filter(alert => {
    const alertTime = alert.timestamp.toDate();
    const now = new Date();
    const timeDiff = now.getTime() - alertTime.getTime();
    return timeDiff <= 24 * 60 * 60 * 1000; // 24 hours
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <Shield className="w-6 h-6 text-purple-500" />
          <div>
            <h2 className="text-2xl font-bold">Geofencing</h2>
            <p className="text-gray-600 dark:text-gray-400">
              Create and manage restricted zones with breach detection
            </p>
          </div>
        </div>
        <div className="flex items-center space-x-3">
          <button
            onClick={() => setSoundEnabled(!soundEnabled)}
            className={`p-2 rounded-lg transition-colors ${
              soundEnabled 
                ? 'bg-green-100 text-green-600 hover:bg-green-200' 
                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
            }`}
            title={soundEnabled ? 'Disable alert sounds' : 'Enable alert sounds'}
          >
            {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
          </button>
          <button 
            onClick={startDrawing}
            disabled={isDrawing}
            className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
              isDrawing 
                ? 'bg-gray-300 text-gray-500 cursor-not-allowed'
                : 'bg-purple-500 hover:bg-purple-600 text-white'
            }`}
          >
            <Plus className="w-4 h-4" />
            <span>{isDrawing ? 'Drawing...' : 'Create Geofence'}</span>
          </button>
        </div>
      </div>

      <div className="space-y-6">
        {/* Map and Sidebar Row */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Map */}
          <div className="lg:col-span-2">
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">Geofence Map</h3>
                {isDrawing && (
                  <div className="flex items-center space-x-2">
                    <span className="text-sm text-blue-600">Click to add points, double-click to finish</span>
                    <button
                      onClick={cancelDrawing}
                      className="text-red-500 hover:text-red-700"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
              
              <div className="relative h-96">
                {mapError ? (
                  <div className="h-full flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-lg">
                    <div className="text-center p-6">
                      <AlertTriangle className="w-16 h-16 text-orange-500 mx-auto mb-4" />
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
                ) : (
                  <>
                    <div 
                      ref={mapRef} 
                      className="w-full h-full rounded-lg"
                    />
                    
                    {!mapLoaded && (
                      <div className="absolute inset-0 flex items-center justify-center bg-gray-100 dark:bg-gray-700 rounded-lg">
                        <div className="text-center">
                          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
                          <h3 className="text-lg font-semibold text-gray-600 dark:text-gray-300 mb-2">
                            Loading Geofence Map
                          </h3>
                          <p className="text-gray-500 dark:text-gray-400 text-sm">
                            Initializing polygon drawing tools...
                          </p>
                        </div>
                      </div>
                    )}

                    {/* Drawing indicator */}
                    {isDrawing && currentPolygon.length > 0 && (
                      <div className="absolute top-4 left-4 bg-blue-500 text-white px-3 py-2 rounded-lg text-sm">
                        Points: {currentPolygon.length} {currentPolygon.length >= 3 && '(Double-click to finish)'}
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>

        {/* Sidebar */}
        <div className="space-y-4">
          {/* Active Geofences */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4">
            <h3 className="font-semibold mb-3">Active Geofences ({geofences.length})</h3>
            {geofencesLoading ? (
              <div className="text-center py-4">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-purple-500 mx-auto"></div>
              </div>
            ) : geofences.length === 0 ? (
              <div className="text-center text-gray-500 dark:text-gray-400 py-4">
                No geofences created yet
              </div>
            ) : (
              <div className="space-y-3 max-h-64 overflow-y-auto">
                {geofences.map((geofence) => (
                  <div 
                    key={geofence.id} 
                    className={`p-3 border rounded-lg ${
                      geofence.zone_type === 'restricted' 
                        ? 'bg-red-50 dark:bg-red-900/20 border-red-200 dark:border-red-800'
                        : geofence.zone_type === 'monitoring'
                        ? 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800'
                        : 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className={`font-medium ${
                        geofence.zone_type === 'restricted' 
                          ? 'text-red-800 dark:text-red-300'
                          : geofence.zone_type === 'monitoring'
                          ? 'text-yellow-800 dark:text-yellow-300'
                          : 'text-green-800 dark:text-green-300'
                      }`}>
                        {geofence.name}
                      </span>
                      <div className="flex items-center space-x-1">
                        <button
                          onClick={() => toggleGeofenceVisibility(geofence.id!)}
                          className="text-gray-500 hover:text-gray-700 p-1"
                          title={geofenceVisibility[geofence.id!] === false ? 'Show on map' : 'Hide from map'}
                        >
                          {geofenceVisibility[geofence.id!] === false ? 
                            <EyeOff className="w-3 h-3" /> : 
                            <Eye className="w-3 h-3" />
                          }
                        </button>
                        <button
                          onClick={() => handleDeleteGeofence(geofence.id!)}
                          className="text-red-500 hover:text-red-700 p-1"
                          title="Delete geofence"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className={`text-xs px-2 py-1 rounded ${
                        geofence.zone_type === 'restricted' 
                          ? 'bg-red-100 dark:bg-red-800 text-red-800 dark:text-red-200'
                          : geofence.zone_type === 'monitoring'
                          ? 'bg-yellow-100 dark:bg-yellow-800 text-yellow-800 dark:text-yellow-200'
                          : 'bg-green-100 dark:bg-green-800 text-green-800 dark:text-green-200'
                      }`}>
                        {geofence.zone_type.toUpperCase()}
                      </span>
                      <span className="text-xs text-gray-500">
                        {geofence.coordinates.length} points
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Alerts */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 p-4">
            <div className="flex items-center space-x-3 mb-3">
              <AlertTriangle className="w-5 h-5 text-red-500" />
              <h3 className="font-semibold">Recent Alerts ({recentAlerts.length})</h3>
            </div>
            {alertsLoading ? (
              <div className="text-center py-4">
                <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-red-500 mx-auto"></div>
              </div>
            ) : recentAlerts.length === 0 ? (
              <div className="text-center text-gray-500 dark:text-gray-400 py-4">
                No recent alerts
              </div>
            ) : (
              <div className="space-y-2 text-sm max-h-48 overflow-y-auto">
                {recentAlerts.slice(0, 10).map((alert) => (
                  <div 
                    key={alert.id} 
                    className={`p-2 rounded ${
                      alert.severity === 'CRITICAL' 
                        ? 'bg-red-100 dark:bg-red-900/20'
                        : alert.severity === 'DANGER'
                        ? 'bg-orange-100 dark:bg-orange-900/20'
                        : 'bg-yellow-100 dark:bg-yellow-900/20'
                    }`}
                  >
                    <div className={`font-medium ${
                      alert.severity === 'CRITICAL' 
                        ? 'text-red-800 dark:text-red-300'
                        : alert.severity === 'DANGER'
                        ? 'text-orange-800 dark:text-orange-300'
                        : 'text-yellow-800 dark:text-yellow-300'
                    }`}>
                      {alert.message}
                    </div>
                    <div className="flex items-center justify-between mt-1">
                      <span className={`text-xs ${
                        alert.severity === 'CRITICAL' 
                          ? 'text-red-600 dark:text-red-400'
                          : alert.severity === 'DANGER'
                          ? 'text-orange-600 dark:text-orange-400'
                          : 'text-yellow-600 dark:text-yellow-400'
                      }`}>
                        {alert.timestamp.toDate().toLocaleTimeString()}
                      </span>
                      <span className={`text-xs px-2 py-1 rounded ${
                        alert.severity === 'CRITICAL' 
                          ? 'bg-red-200 text-red-800'
                          : alert.severity === 'DANGER'
                          ? 'bg-orange-200 text-orange-800'
                          : 'bg-yellow-200 text-yellow-800'
                      }`}>
                        {alert.severity}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
        </div>

        {/* Historical Breach Log */}
        <div>
          <BreachLogTable 
            alerts={alerts}
            loading={alertsLoading}
            onViewLocation={(alert) => {
              // Center map on alert location
              if (mapInstanceRef.current) {
                mapInstanceRef.current.setCenter({ 
                  lat: alert.location.latitude, 
                  lng: alert.location.longitude 
                });
                mapInstanceRef.current.setZoom(17);
              }
            }}
            onAcknowledgeAlert={async (alertId) => {
              try {
                await updateDocument(COLLECTIONS.ALERTS, alertId, { 
                  acknowledged: true,
                  resolved_at: new Date()
                });
                console.log('✅ Alert acknowledged:', alertId);
              } catch (error) {
                console.error('❌ Error acknowledging alert:', error);
                alert('Failed to acknowledge alert. Please try again.');
              }
            }}
          />
        </div>
      </div>

      {/* Create Geofence Form Modal */}
      {showCreateForm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-md mx-4">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold">Create Geofence</h3>
              <button
                onClick={cancelDrawing}
                className="text-gray-500 hover:text-gray-700"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-sm font-medium mb-2">Name</label>
                <input
                  type="text"
                  value={formData.name}
                  onChange={(e) => setFormData(prev => ({ ...prev, name: e.target.value }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700"
                  placeholder="Enter geofence name"
                />
              </div>

              <div>
                <label className="block text-sm font-medium mb-2">Zone Type</label>
                <select
                  value={formData.zone_type}
                  onChange={(e) => setFormData(prev => ({ ...prev, zone_type: e.target.value as any }))}
                  className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent dark:bg-gray-700"
                >
                  <option value="monitoring">Monitoring Zone</option>
                  <option value="restricted">Restricted Zone</option>
                  <option value="safe">Safe Zone</option>
                </select>
              </div>

              <div className="text-sm text-gray-600 dark:text-gray-400">
                <p>Polygon: {currentPolygon.length} points</p>
                {currentPolygon.length < 3 && (
                  <p className="text-orange-600">Need at least 3 points to create a geofence</p>
                )}
              </div>

              <div className="flex space-x-3">
                <button
                  onClick={cancelDrawing}
                  className="flex-1 px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={handleCreateGeofence}
                  disabled={!formData.name.trim() || currentPolygon.length < 3}
                  className="flex-1 px-4 py-2 bg-purple-500 text-white rounded-lg hover:bg-purple-600 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
                >
                  Create
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Breach Alert Modal */}
      {showBreachModal && currentBreach && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white dark:bg-gray-800 rounded-xl p-6 w-full max-w-md mx-4 border-4 border-red-500 animate-pulse">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="w-8 h-8 text-white" />
              </div>
              <h3 className="text-xl font-bold text-red-600 mb-2">GEOFENCE BREACH DETECTED!</h3>
              <p className="text-gray-700 dark:text-gray-300 mb-4">{currentBreach.message}</p>
              
              <div className="bg-red-50 dark:bg-red-900/20 p-4 rounded-lg mb-4">
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="font-medium">Location:</span>
                    <br />
                    <span className="font-mono text-xs">
                      {currentBreach.location.latitude.toFixed(4)}°N,<br />
                      {currentBreach.location.longitude.toFixed(4)}°E
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">CO₂ Level:</span>
                    <br />
                    <span className="font-bold text-red-600">{currentBreach.co2_level} PPM</span>
                  </div>
                </div>
              </div>

              <button
                onClick={() => setShowBreachModal(false)}
                className="w-full px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
              >
                Acknowledge Alert
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default GeofencingTab;