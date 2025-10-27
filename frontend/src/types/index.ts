import { Timestamp } from 'firebase/firestore';

/**
 * Core data model interfaces for AirSentinel application
 * Based on Firestore document schemas defined in the design document
 */

// Sensor Reading Interface
export interface SensorReading {
  id?: string;                    // Firestore document ID
  device_id: string;              // Unique drone identifier
  timestamp: Timestamp;           // Firestore server timestamp
  latitude: number;               // GPS coordinate (-90 to 90)
  longitude: number;              // GPS coordinate (-180 to 180)
  co2_level: number;             // CO₂ in PPM (350-1000 range)
  battery_percent: number;        // Battery level (0-100)
  data_hash: string;             // SHA-256 hash of data
  tx_id?: string;                // Blockchain transaction ID
  verified: boolean;             // Blockchain verification status
  created_at: Timestamp;         // Document creation time
}

// Geofence Interface
export interface Geofence {
  id?: string;                   // Firestore document ID
  name: string;                  // Human-readable zone name
  zone_type: 'restricted' | 'monitoring' | 'safe'; // Zone classification
  coordinates: Array<{          // Polygon boundary points
    lat: number;
    lng: number;
  }>;
  created_at: Timestamp;         // Creation timestamp
  active: boolean;               // Enable/disable geofence
}

// Alert Interface
export interface Alert {
  id?: string;                   // Firestore document ID
  alert_id: string;              // UUID for alert
  severity: 'WARNING' | 'DANGER' | 'CRITICAL'; // Alert severity level
  message: string;               // Alert description
  location: {                    // Alert location
    latitude: number;
    longitude: number;
  };
  co2_level: number;            // Triggering CO₂ level
  timestamp: Timestamp;          // Alert creation time
  acknowledged: boolean;         // User acknowledgment status
  resolved_at?: Timestamp;       // Resolution timestamp
}

// Blockchain Transaction Interface
export interface BlockchainTransaction {
  id?: string;                   // Firestore document ID
  tx_id: string;                 // Blockchain transaction hash
  block_number: number;          // Block number in blockchain
  data_hash: string;             // Original data hash
  sensor_data_id: string;        // Reference to sensor_data document
  timestamp: Timestamp;          // Transaction timestamp
  gas_used: string;              // Gas consumed (for Polygon)
  status: 'pending' | 'confirmed' | 'failed'; // Transaction status
}

// Route Interface
export interface Route {
  id?: string;                   // Firestore document ID
  route_name: string;            // Route identifier
  waypoints: Array<{             // Route path points
    lat: number;
    lng: number;
  }>;
  optimal_distance: number;      // Calculated optimal distance (meters)
  actual_distance: number;       // Actual flight distance (meters)
  efficiency_score: number;      // Percentage efficiency (0-100)
  timestamp: Timestamp;          // Route analysis time
}

// Input data types for API calls
export interface SensorDataInput {
  device_id: string;
  latitude: number;
  longitude: number;
  co2_level: number;
  battery_percent: number;
}

export interface GeofenceInput {
  name: string;
  zone_type: 'restricted' | 'monitoring' | 'safe';
  coordinates: Array<{
    lat: number;
    lng: number;
  }>;
}

// Verification result interface
export interface VerificationResult {
  verified: boolean;
  original_hash: string;
  recalculated_hash: string;
  blockchain_tx: string;
  message: string;
}

// Analytics data interface
export interface AnalyticsData {
  average_co2: number;
  max_co2: number;
  min_co2: number;
  total_readings: number;
  alert_count: number;
  timestamp_range: {
    start: Timestamp;
    end: Timestamp;
  };
}

// Coordinate interface for reusability
export interface Coordinate {
  lat: number;
  lng: number;
}

// Location interface
export interface Location {
  latitude: number;
  longitude: number;
}