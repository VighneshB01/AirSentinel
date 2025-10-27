import { useState, useEffect, useCallback } from 'react';
import { createDocument, COLLECTIONS } from '../firebase';
import { Geofence, SensorReading, Alert } from '../types';
import { isPointInPolygon } from '../utils/geofenceUtils';

interface BreachDetectionOptions {
  enableNotifications?: boolean;
  enableSound?: boolean;
  onBreachDetected?: (breach: Alert) => void;
}

interface UseBreachDetectionReturn {
  checkForBreaches: (sensorData: SensorReading[], geofences: Geofence[]) => Promise<Alert[]>;
  createBreachAlert: (breach: Partial<Alert>) => Promise<string | null>;
  loading: boolean;
  error: string | null;
}

/**
 * Custom hook for real-time geofence breach detection
 * Implements point-in-polygon algorithm for breach detection
 * Requirements: 3.4 - Real-time breach detection and alert generation
 */
export const useBreachDetection = (
  options: BreachDetectionOptions = {}
): UseBreachDetectionReturn => {
  const { enableNotifications = true, enableSound = true, onBreachDetected } = options;
  
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [lastCheckedPositions, setLastCheckedPositions] = useState<Map<string, string>>(new Map());

  // Request notification permission
  useEffect(() => {
    if (enableNotifications && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, [enableNotifications]);

  const createBreachAlert = useCallback(async (breach: Partial<Alert>): Promise<string | null> => {
    try {
      const alertData = {
        alert_id: `breach_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        severity: 'DANGER' as const,
        acknowledged: false,
        ...breach
      };

      const docRef = await createDocument(COLLECTIONS.ALERTS, alertData);
      
      if (docRef) {
        console.log('✅ Breach alert created:', docRef.id);
        return docRef.id;
      }
      
      return null;
    } catch (err) {
      console.error('❌ Error creating breach alert:', err);
      setError(err instanceof Error ? err.message : 'Failed to create breach alert');
      return null;
    }
  }, []);

  const checkForBreaches = useCallback(async (
    sensorData: SensorReading[], 
    geofences: Geofence[]
  ): Promise<Alert[]> => {
    if (!sensorData.length || !geofences.length) return [];

    setLoading(true);
    setError(null);
    const detectedBreaches: Alert[] = [];

    try {
      for (const reading of sensorData) {
        const dronePosition = { lat: reading.latitude, lng: reading.longitude };
        const positionKey = `${reading.device_id}_${reading.latitude}_${reading.longitude}`;
        
        // Skip if we've already checked this exact position
        if (lastCheckedPositions.has(reading.device_id) && 
            lastCheckedPositions.get(reading.device_id) === positionKey) {
          continue;
        }

        for (const geofence of geofences) {
          // Only check active restricted zones
          if (!geofence.active || geofence.zone_type !== 'restricted') continue;

          const isInside = isPointInPolygon(dronePosition, geofence.coordinates);
          
          if (isInside) {
            const breachAlert: Partial<Alert> = {
              alert_id: `breach_${Date.now()}_${reading.device_id}`,
              severity: 'DANGER',
              message: `Drone ${reading.device_id} breached restricted zone: ${geofence.name}`,
              location: {
                latitude: reading.latitude,
                longitude: reading.longitude
              },
              co2_level: reading.co2_level,
              acknowledged: false
            };

            // Create alert in database
            const alertId = await createBreachAlert(breachAlert);
            
            if (alertId) {
              const fullAlert = { ...breachAlert, id: alertId } as Alert;
              detectedBreaches.push(fullAlert);

              // Trigger callback
              if (onBreachDetected) {
                onBreachDetected(fullAlert);
              }

              // Show browser notification
              if (enableNotifications && Notification.permission === 'granted') {
                new Notification('Geofence Breach Detected!', {
                  body: breachAlert.message,
                  icon: '/favicon.ico',
                  tag: `breach_${reading.device_id}`,
                  requireInteraction: true
                });
              }

              // Play alert sound
              if (enableSound) {
                try {
                  const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmwhBSuBzvLZiTYIG2m98OScTgwOUarm7blmGgU7k9n1unEiBC13yO/eizEIHWq+8+OWT');
                  audio.play().catch(console.error);
                } catch (soundError) {
                  console.warn('Could not play alert sound:', soundError);
                }
              }

              console.log(`🚨 BREACH DETECTED: ${reading.device_id} in ${geofence.name}`);
            }
          }
        }

        // Update last checked position
        setLastCheckedPositions(prev => new Map(prev.set(reading.device_id, positionKey)));
      }

      setLoading(false);
      return detectedBreaches;

    } catch (err) {
      console.error('❌ Error checking for breaches:', err);
      setError(err instanceof Error ? err.message : 'Failed to check for breaches');
      setLoading(false);
      return [];
    }
  }, [createBreachAlert, onBreachDetected, enableNotifications, enableSound, lastCheckedPositions]);

  return {
    checkForBreaches,
    createBreachAlert,
    loading,
    error
  };
};