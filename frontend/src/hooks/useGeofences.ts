import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  onSnapshot, 
  Unsubscribe 
} from 'firebase/firestore';
import { db, COLLECTIONS, handleFirestoreError } from '../firebase';
import { Geofence } from '../types';

interface UseGeofencesOptions {
  activeOnly?: boolean;
  zoneType?: 'restricted' | 'monitoring' | 'safe';
}

interface UseGeofencesReturn {
  geofences: Geofence[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
}

/**
 * Custom hook for real-time geofence data with active filtering
 * Implements real-time updates for geofence management
 * Requirements: 3.4 - Geofence management and monitoring
 */
export const useGeofences = (options: UseGeofencesOptions = {}): UseGeofencesReturn => {
  const { activeOnly = true, zoneType } = options;

  const [geofences, setGeofences] = useState<Geofence[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refetch = () => {
    setLoading(true);
    setError(null);
  };

  useEffect(() => {
    let unsubscribe: Unsubscribe;

    const setupListener = () => {
      try {
        // Build query constraints
        const constraints: any[] = [
          orderBy('created_at', 'desc')
        ];

        // Add active filter if specified
        if (activeOnly) {
          constraints.unshift(where('active', '==', true));
        }

        // Add zone type filter if specified
        if (zoneType) {
          constraints.unshift(where('zone_type', '==', zoneType));
        }

        const q = query(collection(db, COLLECTIONS.GEOFENCES), ...constraints);

        unsubscribe = onSnapshot(
          q,
          (snapshot) => {
            try {
              const geofenceData: Geofence[] = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                created_at: doc.data().created_at
              })) as Geofence[];

              setGeofences(geofenceData);
              setLoading(false);
              setError(null);

              console.log(`🗺️ Received ${geofenceData.length} geofences via real-time listener:`, {
                activeOnly,
                zoneType: zoneType || 'all types',
                breakdown: geofenceData.reduce((acc, gf) => {
                  acc[gf.zone_type] = (acc[gf.zone_type] || 0) + 1;
                  return acc;
                }, {} as Record<string, number>)
              });

            } catch (processingError) {
              console.error('❌ Error processing geofence data:', processingError);
              setError('Failed to process geofence data');
              setLoading(false);
            }
          },
          (firestoreError) => {
            const errorMessage = handleFirestoreError(firestoreError);
            console.error('❌ Geofence listener error:', firestoreError);
            setError(errorMessage);
            setLoading(false);
          }
        );

      } catch (setupError) {
        console.error('❌ Error setting up geofence listener:', setupError);
        setError('Failed to initialize geofence data connection');
        setLoading(false);
      }
    };

    setupListener();

    // Cleanup function
    return () => {
      if (unsubscribe) {
        unsubscribe();
        console.log('🔌 Geofence listener unsubscribed');
      }
    };
  }, [activeOnly, zoneType]);

  return {
    geofences,
    loading,
    error,
    refetch
  };
};