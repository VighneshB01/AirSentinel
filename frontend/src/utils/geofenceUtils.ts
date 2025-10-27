import { Coordinate } from '../types';

/**
 * Geofencing utility functions for polygon operations and breach detection
 * Implements point-in-polygon algorithm and geofence management utilities
 * Requirements: 3.4 - Real-time breach detection using point-in-polygon algorithm
 */

/**
 * Point-in-polygon algorithm using ray casting method
 * Determines if a point is inside a polygon defined by coordinates
 * @param point - The point to test
 * @param polygon - Array of polygon vertices
 * @returns true if point is inside polygon, false otherwise
 */
export const isPointInPolygon = (
  point: Coordinate, 
  polygon: Coordinate[]
): boolean => {
  if (polygon.length < 3) return false;

  let inside = false;
  const x = point.lng;
  const y = point.lat;

  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const xi = polygon[i].lng;
    const yi = polygon[i].lat;
    const xj = polygon[j].lng;
    const yj = polygon[j].lat;

    if (((yi > y) !== (yj > y)) && (x < (xj - xi) * (y - yi) / (yj - yi) + xi)) {
      inside = !inside;
    }
  }

  return inside;
};

/**
 * Calculate the area of a polygon using the shoelace formula
 * @param polygon - Array of polygon vertices
 * @returns Area in square degrees (approximate)
 */
export const calculatePolygonArea = (polygon: Coordinate[]): number => {
  if (polygon.length < 3) return 0;

  let area = 0;
  for (let i = 0; i < polygon.length; i++) {
    const j = (i + 1) % polygon.length;
    area += polygon[i].lng * polygon[j].lat;
    area -= polygon[j].lng * polygon[i].lat;
  }
  return Math.abs(area) / 2;
};

/**
 * Calculate the centroid (center point) of a polygon
 * @param polygon - Array of polygon vertices
 * @returns Centroid coordinate
 */
export const calculatePolygonCentroid = (polygon: Coordinate[]): Coordinate => {
  if (polygon.length === 0) return { lat: 0, lng: 0 };

  let latSum = 0;
  let lngSum = 0;

  for (const point of polygon) {
    latSum += point.lat;
    lngSum += point.lng;
  }

  return {
    lat: latSum / polygon.length,
    lng: lngSum / polygon.length
  };
};

/**
 * Validate polygon coordinates
 * @param polygon - Array of polygon vertices
 * @returns Validation result with error message if invalid
 */
export const validatePolygon = (polygon: Coordinate[]): { valid: boolean; error?: string } => {
  if (polygon.length < 3) {
    return { valid: false, error: 'Polygon must have at least 3 points' };
  }

  // Check for valid coordinate ranges
  for (const point of polygon) {
    if (point.lat < -90 || point.lat > 90) {
      return { valid: false, error: 'Latitude must be between -90 and 90 degrees' };
    }
    if (point.lng < -180 || point.lng > 180) {
      return { valid: false, error: 'Longitude must be between -180 and 180 degrees' };
    }
  }

  // Check for duplicate consecutive points
  for (let i = 0; i < polygon.length; i++) {
    const current = polygon[i];
    const next = polygon[(i + 1) % polygon.length];
    
    if (Math.abs(current.lat - next.lat) < 0.000001 && 
        Math.abs(current.lng - next.lng) < 0.000001) {
      return { valid: false, error: 'Polygon contains duplicate consecutive points' };
    }
  }

  return { valid: true };
};

/**
 * Calculate distance between two points using Haversine formula
 * @param point1 - First coordinate
 * @param point2 - Second coordinate
 * @returns Distance in meters
 */
export const calculateDistance = (point1: Coordinate, point2: Coordinate): number => {
  const R = 6371000; // Earth's radius in meters
  const lat1Rad = (point1.lat * Math.PI) / 180;
  const lat2Rad = (point2.lat * Math.PI) / 180;
  const deltaLatRad = ((point2.lat - point1.lat) * Math.PI) / 180;
  const deltaLngRad = ((point2.lng - point1.lng) * Math.PI) / 180;

  const a = Math.sin(deltaLatRad / 2) * Math.sin(deltaLatRad / 2) +
    Math.cos(lat1Rad) * Math.cos(lat2Rad) *
    Math.sin(deltaLngRad / 2) * Math.sin(deltaLngRad / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  
  return R * c;
};

/**
 * Find the closest point on polygon boundary to a given point
 * @param point - The reference point
 * @param polygon - Array of polygon vertices
 * @returns Closest point on polygon boundary
 */
export const findClosestPointOnPolygon = (
  point: Coordinate, 
  polygon: Coordinate[]
): Coordinate => {
  let closestPoint = polygon[0];
  let minDistance = calculateDistance(point, polygon[0]);

  // Check all vertices
  for (const vertex of polygon) {
    const distance = calculateDistance(point, vertex);
    if (distance < minDistance) {
      minDistance = distance;
      closestPoint = vertex;
    }
  }

  // Check all edges
  for (let i = 0; i < polygon.length; i++) {
    const start = polygon[i];
    const end = polygon[(i + 1) % polygon.length];
    const closestOnEdge = findClosestPointOnLineSegment(point, start, end);
    const distance = calculateDistance(point, closestOnEdge);
    
    if (distance < minDistance) {
      minDistance = distance;
      closestPoint = closestOnEdge;
    }
  }

  return closestPoint;
};

/**
 * Find closest point on a line segment to a given point
 * @param point - The reference point
 * @param lineStart - Start of line segment
 * @param lineEnd - End of line segment
 * @returns Closest point on line segment
 */
export const findClosestPointOnLineSegment = (
  point: Coordinate,
  lineStart: Coordinate,
  lineEnd: Coordinate
): Coordinate => {
  const A = point.lng - lineStart.lng;
  const B = point.lat - lineStart.lat;
  const C = lineEnd.lng - lineStart.lng;
  const D = lineEnd.lat - lineStart.lat;

  const dot = A * C + B * D;
  const lenSq = C * C + D * D;
  
  if (lenSq === 0) return lineStart; // Line segment is a point

  let param = dot / lenSq;
  
  if (param < 0) {
    return lineStart;
  } else if (param > 1) {
    return lineEnd;
  } else {
    return {
      lng: lineStart.lng + param * C,
      lat: lineStart.lat + param * D
    };
  }
};

/**
 * Generate a buffer zone around a polygon
 * @param polygon - Original polygon vertices
 * @param bufferDistance - Buffer distance in meters
 * @returns New polygon with buffer applied
 */
export const createPolygonBuffer = (
  polygon: Coordinate[], 
  bufferDistance: number
): Coordinate[] => {
  // Simplified buffer implementation - in production, use a proper geometry library
  const centroid = calculatePolygonCentroid(polygon);
  const bufferDegrees = bufferDistance / 111000; // Rough conversion: 1 degree ≈ 111km

  return polygon.map(point => {
    const deltaLat = point.lat - centroid.lat;
    const deltaLng = point.lng - centroid.lng;
    const distance = Math.sqrt(deltaLat * deltaLat + deltaLng * deltaLng);
    
    if (distance === 0) return point;
    
    const scale = (distance + bufferDegrees) / distance;
    
    return {
      lat: centroid.lat + deltaLat * scale,
      lng: centroid.lng + deltaLng * scale
    };
  });
};

/**
 * Check if a polygon is clockwise or counter-clockwise
 * @param polygon - Array of polygon vertices
 * @returns true if clockwise, false if counter-clockwise
 */
export const isPolygonClockwise = (polygon: Coordinate[]): boolean => {
  let sum = 0;
  for (let i = 0; i < polygon.length; i++) {
    const current = polygon[i];
    const next = polygon[(i + 1) % polygon.length];
    sum += (next.lng - current.lng) * (next.lat + current.lat);
  }
  return sum > 0;
};

/**
 * Reverse polygon vertex order
 * @param polygon - Array of polygon vertices
 * @returns Polygon with reversed vertex order
 */
export const reversePolygon = (polygon: Coordinate[]): Coordinate[] => {
  return [...polygon].reverse();
};

/**
 * Simplify polygon by removing points that are too close together
 * @param polygon - Array of polygon vertices
 * @param tolerance - Minimum distance between points in meters
 * @returns Simplified polygon
 */
export const simplifyPolygon = (
  polygon: Coordinate[], 
  tolerance: number = 1
): Coordinate[] => {
  if (polygon.length <= 3) return polygon;

  const simplified: Coordinate[] = [polygon[0]];
  
  for (let i = 1; i < polygon.length; i++) {
    const distance = calculateDistance(simplified[simplified.length - 1], polygon[i]);
    if (distance >= tolerance) {
      simplified.push(polygon[i]);
    }
  }

  // Ensure we have at least 3 points
  if (simplified.length < 3 && polygon.length >= 3) {
    return [polygon[0], polygon[Math.floor(polygon.length / 2)], polygon[polygon.length - 1]];
  }

  return simplified;
};

/**
 * Get geofence zone color based on type
 * @param zoneType - Type of geofence zone
 * @returns CSS color string
 */
export const getGeofenceColor = (zoneType: string): string => {
  switch (zoneType) {
    case 'restricted': return '#ef4444'; // Red
    case 'monitoring': return '#eab308'; // Yellow
    case 'safe': return '#22c55e'; // Green
    default: return '#6b7280'; // Gray
  }
};

/**
 * Get geofence zone opacity based on type
 * @param zoneType - Type of geofence zone
 * @returns Opacity value between 0 and 1
 */
export const getGeofenceOpacity = (zoneType: string): number => {
  switch (zoneType) {
    case 'restricted': return 0.4;
    case 'monitoring': return 0.3;
    case 'safe': return 0.2;
    default: return 0.3;
  }
};