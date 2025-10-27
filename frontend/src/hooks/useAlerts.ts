import { useState, useEffect } from 'react';
import { 
  collection, 
  query, 
  where, 
  orderBy, 
  limit, 
  onSnapshot, 
  Unsubscribe 
} from 'firebase/firestore';
import { db, COLLECTIONS, handleFirestoreError } from '../firebase';
import { Alert } from '../types';

interface UseAlertsOptions {
  limit?: number;
  severity?: 'WARNING' | 'DANGER' | 'CRITICAL';
  acknowledgedOnly?: boolean;
  unacknowledgedOnly?: boolean;
}

interface UseAlertsReturn {
  alerts: Alert[];
  loading: boolean;
  error: string | null;
  refetch: () => void;
  unacknowledgedCount: number;
}

/**
 * Custom hook for real-time alert monitoring with timestamp ordering
 * Implements real-time alert updates and filtering capabilities
 * Requirements: 3.4 - Alert management and monitoring
 */
export const useAlerts = (options: UseAlertsOptions = {}): UseAlertsReturn => {
  const {
    limit: alertLimit = 100,
    severity,
    acknowledgedOnly = false,
    unacknowledgedOnly = false
  } = options;

  const [alerts, setAlerts] = useState<Alert[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [unacknowledgedCount, setUnacknowledgedCount] = useState(0);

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
          orderBy('timestamp', 'desc'),
          limit(alertLimit)
        ];

        // Add severity filter if specified
        if (severity) {
          constraints.unshift(where('severity', '==', severity));
        }

        // Add acknowledgment filters
        if (acknowledgedOnly) {
          constraints.unshift(where('acknowledged', '==', true));
        } else if (unacknowledgedOnly) {
          constraints.unshift(where('acknowledged', '==', false));
        }

        const q = query(collection(db, COLLECTIONS.ALERTS), ...constraints);

        unsubscribe = onSnapshot(
          q,
          (snapshot) => {
            try {
              const alertData: Alert[] = snapshot.docs.map(doc => ({
                id: doc.id,
                ...doc.data(),
                timestamp: doc.data().timestamp,
                resolved_at: doc.data().resolved_at
              })) as Alert[];

              // Calculate unacknowledged count
              const unacknowledged = alertData.filter(alert => !alert.acknowledged).length;

              setAlerts(alertData);
              setUnacknowledgedCount(unacknowledged);
              setLoading(false);
              setError(null);

              console.log(`🚨 Received ${alertData.length} alerts via real-time listener:`, {
                severity: severity || 'all severities',
                unacknowledged,
                breakdown: alertData.reduce((acc, alert) => {
                  acc[alert.severity] = (acc[alert.severity] || 0) + 1;
                  return acc;
                }, {} as Record<string, number>)
              });

              // Log new critical alerts for immediate attention
              const newCriticalAlerts = alertData.filter(
                alert => alert.severity === 'CRITICAL' && !alert.acknowledged
              );
              
              if (newCriticalAlerts.length > 0) {
                console.warn(`🔴 ${newCriticalAlerts.length} CRITICAL unacknowledged alerts detected!`);
              }

            } catch (processingError) {
              console.error('❌ Error processing alert data:', processingError);
              setError('Failed to process alert data');
              setLoading(false);
            }
          },
          (firestoreError) => {
            const errorMessage = handleFirestoreError(firestoreError);
            console.error('❌ Alert listener error:', firestoreError);
            setError(errorMessage);
            setLoading(false);
          }
        );

      } catch (setupError) {
        console.error('❌ Error setting up alert listener:', setupError);
        setError('Failed to initialize alert data connection');
        setLoading(false);
      }
    };

    setupListener();

    // Cleanup function
    return () => {
      if (unsubscribe) {
        unsubscribe();
        console.log('🔌 Alert listener unsubscribed');
      }
    };
  }, [alertLimit, severity, acknowledgedOnly, unacknowledgedOnly]);

  return {
    alerts,
    loading,
    error,
    refetch,
    unacknowledgedCount
  };
};