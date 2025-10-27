import { useState, useEffect, useCallback } from 'react';

interface DroneData {
  id: string;
  device_id: string;
  latitude: number;
  longitude: number;
  co2_level: number;
  battery_percent: number;
  altitude: number;
  speed: number;
  status: 'active' | 'warning' | 'critical' | 'offline';
  timestamp: Date;
}

interface SimulationConfig {
  droneCount: number;
  updateInterval: number;
  centerLat: number;
  centerLng: number;
  radius: number;
}

const DEFAULT_CONFIG: SimulationConfig = {
  droneCount: 5,
  updateInterval: 2000, // 2 seconds
  centerLat: 29.8660, // IIT Roorkee
  centerLng: 77.8946,
  radius: 0.01 // ~1km radius
};

export const useSimulation = (config: Partial<SimulationConfig> = {}) => {
  const [isRunning, setIsRunning] = useState(false);
  const [droneData, setDroneData] = useState<DroneData[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const finalConfig = { ...DEFAULT_CONFIG, ...config };

  const generateDroneData = useCallback((): DroneData[] => {
    const drones: DroneData[] = [];
    
    for (let i = 0; i < finalConfig.droneCount; i++) {
      const angle = (i / finalConfig.droneCount) * 2 * Math.PI + (Date.now() / 10000) % (2 * Math.PI);
      const distance = finalConfig.radius * (0.3 + 0.7 * Math.random());
      
      const lat = finalConfig.centerLat + distance * Math.cos(angle);
      const lng = finalConfig.centerLng + distance * Math.sin(angle);
      
      const co2 = 300 + Math.random() * 400 + Math.sin(Date.now() / 5000 + i) * 100;
      const battery = Math.max(10, 100 - (Date.now() / 100000) % 90 + Math.random() * 20);
      
      let status: DroneData['status'] = 'active';
      if (battery < 20) status = 'warning';
      if (battery < 10 || co2 > 700) status = 'critical';
      if (Math.random() < 0.05) status = 'offline';
      
      drones.push({
        id: `drone_${i}`,
        device_id: `DRONE-${String(i + 1).padStart(3, '0')}`,
        latitude: lat,
        longitude: lng,
        co2_level: Math.round(co2),
        battery_percent: Math.round(battery),
        altitude: Math.round(50 + Math.random() * 100),
        speed: Math.round(5 + Math.random() * 15),
        status,
        timestamp: new Date()
      });
    }
    
    return drones;
  }, [finalConfig]);

  const generateAlerts = useCallback((drones: DroneData[]) => {
    const newAlerts: any[] = [];
    
    drones.forEach(drone => {
      if (drone.co2_level > 600) {
        newAlerts.push({
          id: `alert_${drone.id}_co2_${Date.now()}`,
          device_id: drone.device_id,
          type: 'CO2_HIGH',
          severity: drone.co2_level > 700 ? 'CRITICAL' : 'WARNING',
          message: `High CO₂ detected: ${drone.co2_level} PPM`,
          location: { lat: drone.latitude, lng: drone.longitude },
          timestamp: new Date(),
          acknowledged: false
        });
      }
      
      if (drone.battery_percent < 20) {
        newAlerts.push({
          id: `alert_${drone.id}_battery_${Date.now()}`,
          device_id: drone.device_id,
          type: 'BATTERY_LOW',
          severity: drone.battery_percent < 10 ? 'CRITICAL' : 'WARNING',
          message: `Low battery: ${drone.battery_percent}%`,
          location: { lat: drone.latitude, lng: drone.longitude },
          timestamp: new Date(),
          acknowledged: false
        });
      }
    });
    
    return newAlerts;
  }, []);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    
    if (isRunning) {
      const updateData = () => {
        const newDroneData = generateDroneData();
        const newAlerts = generateAlerts(newDroneData);
        
        setDroneData(newDroneData);
        setAlerts(prev => [...newAlerts, ...prev.slice(0, 50)]); // Keep last 50 alerts
      };
      
      // Initial data
      updateData();
      
      // Set up interval
      interval = setInterval(updateData, finalConfig.updateInterval);
    }
    
    return () => {
      if (interval) {
        clearInterval(interval);
      }
    };
  }, [isRunning, generateDroneData, generateAlerts, finalConfig.updateInterval]);

  const startSimulation = useCallback(() => {
    setIsRunning(true);
  }, []);

  const stopSimulation = useCallback(() => {
    setIsRunning(false);
  }, []);

  const toggleSimulation = useCallback(() => {
    setIsRunning(prev => !prev);
  }, []);

  return {
    isRunning,
    droneData,
    alerts,
    startSimulation,
    stopSimulation,
    toggleSimulation,
    stats: {
      totalDrones: droneData.length,
      activeDrones: droneData.filter(d => d.status === 'active').length,
      warningDrones: droneData.filter(d => d.status === 'warning').length,
      criticalDrones: droneData.filter(d => d.status === 'critical').length,
      offlineDrones: droneData.filter(d => d.status === 'offline').length,
      avgCO2: droneData.length > 0 ? Math.round(droneData.reduce((sum, d) => sum + d.co2_level, 0) / droneData.length) : 0,
      avgBattery: droneData.length > 0 ? Math.round(droneData.reduce((sum, d) => sum + d.battery_percent, 0) / droneData.length) : 0,
      unacknowledgedAlerts: alerts.filter(a => !a.acknowledged).length
    }
  };
};