import { useState, useEffect, useCallback } from 'react';

interface Location {
  latitude: number;
  longitude: number;
  address?: string;
  name?: string;
  type?: string;
}

interface Landmark {
  latitude: number;
  longitude: number;
  address?: string;
  name: string;
  type: string;
}

interface RouteInfo {
  distance_km: number;
  duration_minutes: number;
  efficiency_score: number;
  carbon_footprint: number;
  waypoints: Array<{
    latitude: number;
    longitude: number;
    timestamp?: string;
    altitude?: number;
    speed?: number;
  }>;
}

interface AreaInfo {
  coordinates: { latitude: number; longitude: number };
  address: string;
  place_name: string;
  nearest_landmark: {
    key: string;
    name: string;
    distance_km: number;
  };
  on_campus: boolean;
  campus_distance_km: number;
}

interface UseLocationServiceReturn {
  // Geocoding
  geocodeAddress: (address: string) => Promise<Location | null>;
  reverseGeocode: (lat: number, lng: number) => Promise<Location | null>;
  
  // Campus data
  campusLandmarks: Record<string, Landmark>;
  loadCampusLandmarks: () => Promise<void>;
  
  // Area information
  getAreaInfo: (lat: number, lng: number) => Promise<AreaInfo | null>;
  
  // Route planning
  generateOptimalRoute: (waypoints: Array<{ lat: number; lng: number }>) => Promise<RouteInfo | null>;
  calculateDistance: (lat1: number, lng1: number, lat2: number, lng2: number) => Promise<number | null>;
  
  // Campus utilities
  checkCampusBounds: (lat: number, lng: number, bufferKm?: number) => Promise<boolean>;
  findNearestLandmark: (lat: number, lng: number) => Promise<{ key: string; landmark: Landmark; distance_km: number } | null>;
  
  // Drone simulation
  simulateDronePath: (centerLat: number, centerLng: number, radiusKm?: number, numPoints?: number) => Promise<Array<any> | null>;
  
  // State
  loading: boolean;
  error: string | null;
}

const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Custom hook for location services using geopy backend
 * Provides geocoding, routing, and campus-specific location services
 */
export const useLocationService = (): UseLocationServiceReturn => {
  const [campusLandmarks, setCampusLandmarks] = useState<Record<string, Landmark>>({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Generic API call helper
  const apiCall = useCallback(async (endpoint: string, options: RequestInit = {}) => {
    try {
      setLoading(true);
      setError(null);

      const response = await fetch(`${API_BASE_URL}${endpoint}`, {
        headers: {
          'Content-Type': 'application/json',
          ...options.headers,
        },
        ...options,
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || `HTTP ${response.status}`);
      }

      const data = await response.json();
      return data;
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Unknown error occurred';
      setError(errorMessage);
      console.error('Location service API error:', err);
      return null;
    } finally {
      setLoading(false);
    }
  }, []);

  // Geocode address to coordinates
  const geocodeAddress = useCallback(async (address: string): Promise<Location | null> => {
    const data = await apiCall(`/geocode?address=${encodeURIComponent(address)}`);
    return data?.success ? data.location : null;
  }, [apiCall]);

  // Reverse geocode coordinates to address
  const reverseGeocode = useCallback(async (lat: number, lng: number): Promise<Location | null> => {
    const data = await apiCall(`/reverse-geocode?lat=${lat}&lng=${lng}`);
    return data?.success ? data.location : null;
  }, [apiCall]);

  // Load campus landmarks
  const loadCampusLandmarks = useCallback(async () => {
    const data = await apiCall('/campus/landmarks');
    if (data?.success) {
      setCampusLandmarks(data.landmarks);
    }
  }, [apiCall]);

  // Get detailed area information
  const getAreaInfo = useCallback(async (lat: number, lng: number): Promise<AreaInfo | null> => {
    const data = await apiCall(`/area-info?lat=${lat}&lng=${lng}`);
    return data?.success ? data.area_info : null;
  }, [apiCall]);

  // Generate optimal route
  const generateOptimalRoute = useCallback(async (
    waypoints: Array<{ lat: number; lng: number }>
  ): Promise<RouteInfo | null> => {
    const data = await apiCall('/route/optimal', {
      method: 'POST',
      body: JSON.stringify({ waypoints }),
    });
    return data?.success ? data.route : null;
  }, [apiCall]);

  // Calculate distance between two points
  const calculateDistance = useCallback(async (
    lat1: number, lng1: number, lat2: number, lng2: number
  ): Promise<number | null> => {
    const data = await apiCall(`/route/distance?lat1=${lat1}&lng1=${lng1}&lat2=${lat2}&lng2=${lng2}`);
    return data?.success ? data.distance_km : null;
  }, [apiCall]);

  // Check if coordinates are within campus bounds
  const checkCampusBounds = useCallback(async (
    lat: number, lng: number, bufferKm: number = 0.5
  ): Promise<boolean> => {
    const data = await apiCall(`/campus/check-bounds?lat=${lat}&lng=${lng}&buffer_km=${bufferKm}`);
    return data?.success ? data.within_campus : false;
  }, [apiCall]);

  // Find nearest campus landmark
  const findNearestLandmark = useCallback(async (
    lat: number, lng: number
  ): Promise<{ key: string; landmark: Landmark; distance_km: number } | null> => {
    const data = await apiCall(`/landmarks/nearest?lat=${lat}&lng=${lng}`);
    return data?.success ? data.nearest_landmark : null;
  }, [apiCall]);

  // Simulate drone flight path
  const simulateDronePath = useCallback(async (
    centerLat: number, centerLng: number, radiusKm: number = 0.2, numPoints: number = 20
  ): Promise<Array<any> | null> => {
    const data = await apiCall('/drone/simulate-path', {
      method: 'POST',
      body: JSON.stringify({
        center_lat: centerLat,
        center_lng: centerLng,
        radius_km: radiusKm,
        num_points: numPoints,
      }),
    });
    return data?.success ? data.path.points : null;
  }, [apiCall]);

  // Load campus landmarks on mount
  useEffect(() => {
    loadCampusLandmarks();
  }, [loadCampusLandmarks]);

  return {
    // Geocoding functions
    geocodeAddress,
    reverseGeocode,
    
    // Campus data
    campusLandmarks,
    loadCampusLandmarks,
    
    // Area information
    getAreaInfo,
    
    // Route planning
    generateOptimalRoute,
    calculateDistance,
    
    // Campus utilities
    checkCampusBounds,
    findNearestLandmark,
    
    // Drone simulation
    simulateDronePath,
    
    // State
    loading,
    error,
  };
};