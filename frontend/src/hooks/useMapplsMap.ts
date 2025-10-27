/**
 * Custom React Hook for MapMyIndia (Mappls) Map Integration
 * This hook provides a clean interface for managing MapMyIndia maps in React components
 */

import { useEffect, useRef, useState, useCallback } from 'react';
import { MAPPLS_CONFIG, validateMapplsConfig, getMapInitOptions } from '../utils/mapConfig';

// Define types for MapMyIndia objects
interface MapplsMap {
  setCenter: (coordinates: [number, number]) => void;
  setZoom: (zoom: number) => void;
  flyTo: (options: { center: [number, number]; zoom?: number; duration?: number }) => void;
  addMarker: (options: MarkerOptions) => MapplsMarker;
  removeMarker: (marker: MapplsMarker) => void;
  addPolyline: (options: PolylineOptions) => MapplsPolyline;
  removePolyline: (polyline: MapplsPolyline) => void;
  addPolygon: (options: PolygonOptions) => MapplsPolygon;
  removePolygon: (polygon: MapplsPolygon) => void;
  on: (event: string, callback: Function) => void;
  off: (event: string, callback: Function) => void;
  getCenter: () => [number, number];
  getZoom: () => number;
  getBounds: () => any;
  resize: () => void;
}

interface MapplsMarker {
  setLngLat: (coordinates: [number, number]) => MapplsMarker;
  setPopup: (popup: any) => MapplsMarker;
  remove: () => void;
  getElement: () => HTMLElement;
}

interface MapplsPolyline {
  setPath: (coordinates: [number, number][]) => void;
  remove: () => void;
}

interface MapplsPolygon {
  setPath: (coordinates: [number, number][]) => void;
  remove: () => void;
}

interface MarkerOptions {
  position: [number, number];
  icon?: string;
  width?: number;
  height?: number;
  html?: string;
  popupHtml?: string;
  popupOptions?: any;
  draggable?: boolean;
}

interface PolylineOptions {
  path: [number, number][];
  strokeColor?: string;
  strokeOpacity?: number;
  strokeWeight?: number;
  fitbounds?: boolean;
}

interface PolygonOptions {
  paths: [number, number][];
  strokeColor?: string;
  strokeOpacity?: number;
  strokeWeight?: number;
  fillColor?: string;
  fillOpacity?: number;
  fitbounds?: boolean;
}

interface UseMapplsMapOptions {
  containerId: string;
  center?: [number, number];
  zoom?: number;
  style?: string;
  onMapLoad?: (map: MapplsMap) => void;
  onMapClick?: (event: any) => void;
  onMapError?: (error: Error) => void;
}

interface UseMapplsMapReturn {
  map: MapplsMap | null;
  isLoaded: boolean;
  error: string | null;
  addMarker: (options: MarkerOptions) => MapplsMarker | null;
  removeMarker: (marker: MapplsMarker) => void;
  addPolyline: (options: PolylineOptions) => MapplsPolyline | null;
  removePolyline: (polyline: MapplsPolyline) => void;
  addPolygon: (options: PolygonOptions) => MapplsPolygon | null;
  removePolygon: (polygon: MapplsPolygon) => void;
  flyTo: (coordinates: [number, number], zoom?: number) => void;
  setCenter: (coordinates: [number, number]) => void;
  setZoom: (zoom: number) => void;
}

declare global {
  interface Window {
    mappls: any;
    initializeMap: any;
  }
}

export const useMapplsMap = (options: UseMapplsMapOptions): UseMapplsMapReturn => {
  const [map, setMap] = useState<MapplsMap | null>(null);
  const [isLoaded, setIsLoaded] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mapRef = useRef<MapplsMap | null>(null);
  const markersRef = useRef<MapplsMarker[]>([]);
  const polylinesRef = useRef<MapplsPolyline[]>([]);
  const polygonsRef = useRef<MapplsPolygon[]>([]);

  // Load MapMyIndia script
  const loadMapplsScript = useCallback(() => {
    return new Promise<void>((resolve, reject) => {
      // Check if script is already loaded
      if (window.mappls) {
        resolve();
        return;
      }

      // Validate configuration
      if (!validateMapplsConfig()) {
        reject(new Error('Invalid MapMyIndia configuration. Please check your API keys.'));
        return;
      }

      const script = document.createElement('script');
      script.src = `https://apis.mappls.com/advancedmaps/api/${MAPPLS_CONFIG.API_KEY}/map_sdk?layer=vector&v=3.0&callback=initializeMap`;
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
  }, []);

  // Initialize map
  const initializeMap = useCallback(async () => {
    try {
      setError(null);
      
      await loadMapplsScript();

      if (!window.mappls) {
        throw new Error('MapMyIndia library not loaded');
      }

      const mapOptions = {
        ...getMapInitOptions(),
        center: options.center || getMapInitOptions().center,
        zoom: options.zoom || getMapInitOptions().zoom,
      };

      const mapInstance = new window.mappls.Map(options.containerId, mapOptions);

      // Set up event listeners
      mapInstance.on('load', () => {
        setIsLoaded(true);
        options.onMapLoad?.(mapInstance);
      });

      if (options.onMapClick) {
        mapInstance.on('click', options.onMapClick);
      }

      mapInstance.on('error', (err: any) => {
        const errorMessage = err.message || 'Map error occurred';
        setError(errorMessage);
        options.onMapError?.(new Error(errorMessage));
      });

      mapRef.current = mapInstance;
      setMap(mapInstance);

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to initialize map';
      setError(errorMessage);
      options.onMapError?.(new Error(errorMessage));
    }
  }, [options, loadMapplsScript]);

  // Initialize map on mount
  useEffect(() => {
    initializeMap();

    // Cleanup on unmount
    return () => {
      if (mapRef.current) {
        // Clean up markers
        markersRef.current.forEach(marker => {
          try {
            marker.remove();
          } catch (e) {
            console.warn('Error removing marker:', e);
          }
        });

        // Clean up polylines
        polylinesRef.current.forEach(polyline => {
          try {
            polyline.remove();
          } catch (e) {
            console.warn('Error removing polyline:', e);
          }
        });

        // Clean up polygons
        polygonsRef.current.forEach(polygon => {
          try {
            polygon.remove();
          } catch (e) {
            console.warn('Error removing polygon:', e);
          }
        });

        mapRef.current = null;
        setMap(null);
        setIsLoaded(false);
      }
    };
  }, [initializeMap]);

  // Helper functions
  const addMarker = useCallback((markerOptions: MarkerOptions): MapplsMarker | null => {
    if (!mapRef.current) return null;

    try {
      const marker = mapRef.current.addMarker(markerOptions);
      markersRef.current.push(marker);
      return marker;
    } catch (err) {
      console.error('Error adding marker:', err);
      return null;
    }
  }, []);

  const removeMarker = useCallback((marker: MapplsMarker) => {
    if (!mapRef.current) return;

    try {
      mapRef.current.removeMarker(marker);
      markersRef.current = markersRef.current.filter(m => m !== marker);
    } catch (err) {
      console.error('Error removing marker:', err);
    }
  }, []);

  const addPolyline = useCallback((polylineOptions: PolylineOptions): MapplsPolyline | null => {
    if (!mapRef.current) return null;

    try {
      const polyline = mapRef.current.addPolyline(polylineOptions);
      polylinesRef.current.push(polyline);
      return polyline;
    } catch (err) {
      console.error('Error adding polyline:', err);
      return null;
    }
  }, []);

  const removePolyline = useCallback((polyline: MapplsPolyline) => {
    if (!mapRef.current) return;

    try {
      mapRef.current.removePolyline(polyline);
      polylinesRef.current = polylinesRef.current.filter(p => p !== polyline);
    } catch (err) {
      console.error('Error removing polyline:', err);
    }
  }, []);

  const addPolygon = useCallback((polygonOptions: PolygonOptions): MapplsPolygon | null => {
    if (!mapRef.current) return null;

    try {
      const polygon = mapRef.current.addPolygon(polygonOptions);
      polygonsRef.current.push(polygon);
      return polygon;
    } catch (err) {
      console.error('Error adding polygon:', err);
      return null;
    }
  }, []);

  const removePolygon = useCallback((polygon: MapplsPolygon) => {
    if (!mapRef.current) return;

    try {
      mapRef.current.removePolygon(polygon);
      polygonsRef.current = polygonsRef.current.filter(p => p !== polygon);
    } catch (err) {
      console.error('Error removing polygon:', err);
    }
  }, []);

  const flyTo = useCallback((coordinates: [number, number], zoom?: number) => {
    if (!mapRef.current) return;

    try {
      mapRef.current.flyTo({
        center: coordinates,
        zoom: zoom || mapRef.current.getZoom(),
        duration: 1000
      });
    } catch (err) {
      console.error('Error flying to coordinates:', err);
    }
  }, []);

  const setCenter = useCallback((coordinates: [number, number]) => {
    if (!mapRef.current) return;

    try {
      mapRef.current.setCenter(coordinates);
    } catch (err) {
      console.error('Error setting center:', err);
    }
  }, []);

  const setZoom = useCallback((zoom: number) => {
    if (!mapRef.current) return;

    try {
      mapRef.current.setZoom(zoom);
    } catch (err) {
      console.error('Error setting zoom:', err);
    }
  }, []);

  return {
    map,
    isLoaded,
    error,
    addMarker,
    removeMarker,
    addPolyline,
    removePolyline,
    addPolygon,
    removePolygon,
    flyTo,
    setCenter,
    setZoom
  };
};

export default useMapplsMap;