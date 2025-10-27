import { useState } from 'react';
import { createDocument, COLLECTIONS } from '../firebase';
import { GeofenceInput } from '../types';

interface UseAddGeofenceReturn {
  addGeofence: (geofenceData: GeofenceInput) => Promise<string | null>;
  loading: boolean;
  error: string | null;
}

/**
 * Custom hook for adding new geofences to Firestore
 * Implements geofence creation with validation and error handling
 * Requirements: 3.1 - Geofence creation and management
 */
export const useAddGeofence = (): UseAddGeofenceReturn => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const addGeofence = async (geofenceData: GeofenceInput): Promise<string | null> => {
    setLoading(true);
    setError(null);

    try {
      // Validate geofence data
      if (!geofenceData.name.trim()) {
        throw new Error('Geofence name is required');
      }

      if (geofenceData.coordinates.length < 3) {
        throw new Error('Geofence must have at least 3 coordinate points');
      }

      // Validate coordinates
      for (const coord of geofenceData.coordinates) {
        if (coord.lat < -90 || coord.lat > 90 || coord.lng < -180 || coord.lng > 180) {
          throw new Error('Invalid coordinate values');
        }
      }

      // Create geofence document
      const docRef = await createDocument(COLLECTIONS.GEOFENCES, {
        ...geofenceData,
        active: true
      });

      if (docRef) {
        console.log('✅ Geofence created successfully:', docRef.id);
        setLoading(false);
        return docRef.id;
      } else {
        throw new Error('Failed to create geofence document');
      }

    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create geofence';
      console.error('❌ Error creating geofence:', err);
      setError(errorMessage);
      setLoading(false);
      return null;
    }
  };

  return {
    addGeofence,
    loading,
    error
  };
};