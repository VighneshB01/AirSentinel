import { useState, useEffect, useCallback } from 'react';
import { createDocument, updateDocument, COLLECTIONS } from '../firebase';
import { SensorReading } from '../types';

interface LockdownEvent {
  id: string;
  droneId: string;
  reason: string;
  timestamp: Date;
  action: 'lockdown' | 'unlock';
  user: string;
  location?: { lat: number; lng: number };
}

interface DroneSecurityStatus {
  droneId: string;
  isLocked: boolean;
  lastSignal: Date;
  signalLost: boolean;
  batteryLevel: number;
  batteryCritical: boolean;
  location: { lat: number; lng: number };
  lockdownReason?: string;
}

interface UseEmergencyLockdownReturn {
  lockdownDrone: (droneId: string, reason: string) => Promise<boolean>;
  unlockDrone: (droneId: string, authCode: string) => Promise<boolean>;
  getDroneSecurityStatus: (droneId: string) => DroneSecurityStatus | null;
  lockdownHistory: LockdownEvent[];
  autoLockdownEnabled: boolean;
  setAutoLockdownEnabled: (enabled: boolean) => void;
  signalThreshold: number;
  setSignalThreshold: (seconds: number) => void;
  batteryThreshold: number;
  setBatteryThreshold: (percentage: number) => void;
}

/**
 * Custom hook for emergency drone lockdown functionality
 * Implements automatic lockdown for crashed/lost drones with owner authentication
 */
export const useEmergencyLockdown = (
  sensorData: SensorReading[]
): UseEmergencyLockdownReturn => {
  const [lockdownHistory, setLockdownHistory] = useState<LockdownEvent[]>([]);
  const [autoLockdownEnabled, setAutoLockdownEnabled] = useState(true);
  const [signalThreshold, setSignalThreshold] = useState(30); // seconds
  const [batteryThreshold, setBatteryThreshold] = useState(10); // percentage
  const [lockedDrones, setLockedDrones] = useState<Set<string>>(new Set());

  // Valid authentication codes (in production, this would be encrypted/hashed)
  const VALID_AUTH_CODES = ['123456', 'OWNER01', 'EMERGENCY'];

  // Monitor drone status and trigger auto-lockdown
  useEffect(() => {
    if (!autoLockdownEnabled || !sensorData.length) return;

    const now = new Date();
    const droneLastSeen = new Map<string, Date>();
    
    // Track last seen times for each drone
    sensorData.forEach(reading => {
      const timestamp = reading.timestamp?.toDate() || now;
      const existing = droneLastSeen.get(reading.device_id);
      
      if (!existing || timestamp > existing) {
        droneLastSeen.set(reading.device_id, timestamp);
      }
    });

    // Check for emergency conditions
    droneLastSeen.forEach((lastSeen, droneId) => {
      const timeDiff = (now.getTime() - lastSeen.getTime()) / 1000;
      const latestReading = sensorData.find(r => r.device_id === droneId);
      
      if (!latestReading || lockedDrones.has(droneId)) return;

      let shouldLockdown = false;
      let reason = '';

      // Check signal loss
      if (timeDiff > signalThreshold) {
        shouldLockdown = true;
        reason = `Signal lost for ${Math.round(timeDiff)} seconds`;
      }
      
      // Check critical battery
      if (latestReading.battery_percent <= batteryThreshold) {
        shouldLockdown = true;
        reason = `Critical battery level: ${latestReading.battery_percent}%`;
      }

      if (shouldLockdown) {
        lockdownDrone(droneId, reason);
      }
    });
  }, [sensorData, autoLockdownEnabled, signalThreshold, batteryThreshold, lockedDrones]);

  const lockdownDrone = useCallback(async (droneId: string, reason: string): Promise<boolean> => {
    try {
      // Add to locked drones set
      setLockedDrones(prev => new Set(prev).add(droneId));

      // Create lockdown event
      const lockdownEvent: LockdownEvent = {
        id: `lockdown_${Date.now()}_${droneId}`,
        droneId,
        reason,
        timestamp: new Date(),
        action: 'lockdown',
        user: 'System Auto-Lockdown'
      };

      // Add to history
      setLockdownHistory(prev => [lockdownEvent, ...prev]);

      // Store in Firebase (optional)
      await createDocument(COLLECTIONS.ALERTS, {
        alert_id: lockdownEvent.id,
        severity: 'CRITICAL',
        message: `EMERGENCY LOCKDOWN: ${reason}`,
        location: sensorData.find(r => r.device_id === droneId) ? {
          latitude: sensorData.find(r => r.device_id === droneId)!.latitude,
          longitude: sensorData.find(r => r.device_id === droneId)!.longitude
        } : { latitude: 0, longitude: 0 },
        co2_level: sensorData.find(r => r.device_id === droneId)?.co2_level || 0,
        acknowledged: false
      });

      // Show browser notification
      if (Notification.permission === 'granted') {
        new Notification('🔒 Emergency Lockdown Activated', {
          body: `Drone ${droneId}: ${reason}`,
          icon: '/favicon.ico',
          tag: `lockdown_${droneId}`,
          requireInteraction: true
        });
      }

      console.log(`🔒 EMERGENCY LOCKDOWN: ${droneId} - ${reason}`);
      return true;

    } catch (error) {
      console.error('❌ Error during lockdown:', error);
      return false;
    }
  }, [sensorData]);

  const unlockDrone = useCallback(async (droneId: string, authCode: string): Promise<boolean> => {
    try {
      // Validate authentication code
      if (!VALID_AUTH_CODES.includes(authCode)) {
        console.warn('❌ Invalid authentication code provided');
        return false;
      }

      // Remove from locked drones set
      setLockedDrones(prev => {
        const newSet = new Set(prev);
        newSet.delete(droneId);
        return newSet;
      });

      // Create unlock event
      const unlockEvent: LockdownEvent = {
        id: `unlock_${Date.now()}_${droneId}`,
        droneId,
        reason: 'Owner authentication successful',
        timestamp: new Date(),
        action: 'unlock',
        user: 'Owner (Authenticated)'
      };

      // Add to history
      setLockdownHistory(prev => [unlockEvent, ...prev]);

      // Store in Firebase
      await createDocument(COLLECTIONS.ALERTS, {
        alert_id: unlockEvent.id,
        severity: 'WARNING',
        message: `Drone ${droneId} unlocked by owner`,
        location: sensorData.find(r => r.device_id === droneId) ? {
          latitude: sensorData.find(r => r.device_id === droneId)!.latitude,
          longitude: sensorData.find(r => r.device_id === droneId)!.longitude
        } : { latitude: 0, longitude: 0 },
        co2_level: sensorData.find(r => r.device_id === droneId)?.co2_level || 0,
        acknowledged: false
      });

      console.log(`🔓 DRONE UNLOCKED: ${droneId} by owner`);
      return true;

    } catch (error) {
      console.error('❌ Error during unlock:', error);
      return false;
    }
  }, [sensorData]);

  const getDroneSecurityStatus = useCallback((droneId: string): DroneSecurityStatus | null => {
    const latestReading = sensorData.find(r => r.device_id === droneId);
    if (!latestReading) return null;

    const now = new Date();
    const lastSignal = latestReading.timestamp?.toDate() || now;
    const timeDiff = (now.getTime() - lastSignal.getTime()) / 1000;

    return {
      droneId,
      isLocked: lockedDrones.has(droneId),
      lastSignal,
      signalLost: timeDiff > signalThreshold,
      batteryLevel: latestReading.battery_percent,
      batteryCritical: latestReading.battery_percent <= batteryThreshold,
      location: { lat: latestReading.latitude, lng: latestReading.longitude },
      lockdownReason: timeDiff > signalThreshold 
        ? `Signal lost for ${Math.round(timeDiff)} seconds`
        : latestReading.battery_percent <= batteryThreshold
        ? `Critical battery: ${latestReading.battery_percent}%`
        : undefined
    };
  }, [sensorData, lockedDrones, signalThreshold, batteryThreshold]);

  return {
    lockdownDrone,
    unlockDrone,
    getDroneSecurityStatus,
    lockdownHistory,
    autoLockdownEnabled,
    setAutoLockdownEnabled,
    signalThreshold,
    setSignalThreshold,
    batteryThreshold,
    setBatteryThreshold
  };
};