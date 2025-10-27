/**
 * MapMyIndia (Mappls) Configuration and Utilities
 * This file contains all the configuration and helper functions for MapMyIndia integration
 */

// MapMyIndia configuration
export const MAPPLS_CONFIG = {
  // Static API Key from MapMyIndia console
  API_KEY: import.meta.env.VITE_MAPPLS_API_KEY || 'accgznsdlqrtkkzhcvbwqjqsruqzfunkrtabth',
  REST_API_KEY: import.meta.env.VITE_MAPPLS_REST_API_KEY || 'accgznsdlqrtkkzhcvbwqjqsruqzfunkrtabth',
  CLIENT_ID: import.meta.env.VITE_MAPPLS_CLIENT_ID,
  CLIENT_SECRET: import.meta.env.VITE_MAPPLS_CLIENT_SECRET,
  
  // Map configuration
  DEFAULT_CENTER: {
    lat: parseFloat(import.meta.env.VITE_CAMPUS_CENTER_LAT) || 29.8660,
    lng: parseFloat(import.meta.env.VITE_CAMPUS_CENTER_LNG) || 77.8946
  },
  DEFAULT_ZOOM: parseInt(import.meta.env.VITE_CAMPUS_ZOOM_LEVEL) || 15,
  
  // Map style options
  MAP_STYLES: {
    STANDARD: 'standard',
    HYBRID: 'hybrid',
    SATELLITE: 'satellite',
    TERRAIN: 'terrain'
  },
  
  // API endpoints
  ENDPOINTS: {
    ROUTING: 'https://apis.mappls.com/advancedmaps/v1/{REST_API_KEY}/route_adv/driving',
    GEOCODING: 'https://apis.mappls.com/advancedmaps/v1/{REST_API_KEY}/geocode',
    REVERSE_GEOCODING: 'https://apis.mappls.com/advancedmaps/v1/{REST_API_KEY}/rev_geocode',
    PLACES: 'https://apis.mappls.com/advancedmaps/v1/{REST_API_KEY}/places'
  }
};

// CO2 level color mapping for heatmap
export const CO2_COLORS = {
  SAFE: { min: 0, max: 400, color: '#22c55e', label: 'Safe' },
  MODERATE: { min: 400, max: 600, color: '#eab308', label: 'Moderate' },
  HIGH: { min: 600, max: 800, color: '#f97316', label: 'High' },
  DANGER: { min: 800, max: 1000, color: '#ef4444', label: 'Danger' }
};

// Get color based on CO2 level
export const getCO2Color = (co2Level: number): string => {
  if (co2Level <= CO2_COLORS.SAFE.max) return CO2_COLORS.SAFE.color;
  if (co2Level <= CO2_COLORS.MODERATE.max) return CO2_COLORS.MODERATE.color;
  if (co2Level <= CO2_COLORS.HIGH.max) return CO2_COLORS.HIGH.color;
  return CO2_COLORS.DANGER.color;
};

// Get CO2 level category
export const getCO2Category = (co2Level: number): string => {
  if (co2Level <= CO2_COLORS.SAFE.max) return CO2_COLORS.SAFE.label;
  if (co2Level <= CO2_COLORS.MODERATE.max) return CO2_COLORS.MODERATE.label;
  if (co2Level <= CO2_COLORS.HIGH.max) return CO2_COLORS.HIGH.label;
  return CO2_COLORS.DANGER.label;
};

// Validate MapMyIndia configuration
export const validateMapplsConfig = (): boolean => {
  const requiredKeys = ['API_KEY', 'REST_API_KEY'];
  const missingKeys = requiredKeys.filter(key => !MAPPLS_CONFIG[key as keyof typeof MAPPLS_CONFIG]);
  
  if (missingKeys.length > 0) {
    console.error('Missing MapMyIndia configuration keys:', missingKeys);
    return false;
  }
  
  return true;
};

// Format coordinates for display
export const formatCoordinates = (lat: number, lng: number): string => {
  return `${lat.toFixed(6)}°N, ${lng.toFixed(6)}°E`;
};

// Calculate distance between two points (Haversine formula)
export const calculateDistance = (
  lat1: number, 
  lng1: number, 
  lat2: number, 
  lng2: number
): number => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = 
    Math.sin(dLat/2) * Math.sin(dLat/2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLng/2) * Math.sin(dLng/2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c * 1000; // Return distance in meters
};

// Check if point is within IIT Roorkee campus bounds
export const isWithinCampusBounds = (lat: number, lng: number): boolean => {
  const campusBounds = {
    north: 29.8720,
    south: 29.8600,
    east: 77.9000,
    west: 77.8900
  };
  
  return lat >= campusBounds.south && 
         lat <= campusBounds.north && 
         lng >= campusBounds.west && 
         lng <= campusBounds.east;
};

// Generate random coordinates within campus bounds for simulation
export const generateRandomCampusCoordinates = (): { lat: number; lng: number } => {
  const campusBounds = {
    north: 29.8720,
    south: 29.8600,
    east: 77.9000,
    west: 77.8900
  };
  
  const lat = campusBounds.south + Math.random() * (campusBounds.north - campusBounds.south);
  const lng = campusBounds.west + Math.random() * (campusBounds.east - campusBounds.west);
  
  return { lat, lng };
};

// Map initialization options
export const getMapInitOptions = () => ({
  map: true,
  layer: MAPPLS_CONFIG.MAP_STYLES.STANDARD,
  zoom: MAPPLS_CONFIG.DEFAULT_ZOOM,
  center: [MAPPLS_CONFIG.DEFAULT_CENTER.lng, MAPPLS_CONFIG.DEFAULT_CENTER.lat],
  traffic: false,
  geolocation: false,
  clickableIcons: true,
  backgroundColor: 'white',
  indoor: false,
  indoor_position: false,
  tilt: 0,
  rotation: 0,
  animation: {
    duration: 1000,
    easing: 'ease-in-out'
  }
});

export default MAPPLS_CONFIG;