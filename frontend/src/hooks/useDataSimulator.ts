/**
 * React hook for managing DataSimulator
 * Provides easy integration with React components
 * Requirements: 7.3, 7.4, 7.5
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { DataSimulator, SimulationConfig, SimulationScenario } from '../utils/DataSimulator';
import { SensorDataInput } from '../types';
import { useAddSensorData } from './useAddSensorData';

interface UseDataSimulatorReturn {
  // Simulation control
  start: (autoSave?: boolean) => void;
  stop: () => void;
  isRunning: boolean;
  
  // Configuration
  setFrequency: (frequency: number) => void;
  setVariation: (variation: number) => void;
  setRadius: (radius: number) => void;
  setDeviceId: (deviceId: string) => void;
  
  // Scenarios
  runScenario: (scenarioName: keyof typeof DataSimulator.SCENARIOS, autoSave?: boolean) => void;
  availableScenarios: Record<string, SimulationScenario>;
  
  // Manual data injection
  injectData: (data: Partial<SensorDataInput>, autoSave?: boolean) => void;
  
  // Status and data
  status: {
    isRunning: boolean;
    config: SimulationConfig;
    currentBattery: number;
    currentAngle: number;
    uptime: number;
  };
  lastGeneratedData: SensorDataInput | null;
  generatedDataHistory: SensorDataInput[];
  
  // Error handling
  error: string | null;
  clearError: () => void;
}

export const useDataSimulator = (initialConfig?: Partial<SimulationConfig>): UseDataSimulatorReturn => {
  const simulatorRef = useRef<DataSimulator | null>(null);
  const [isRunning, setIsRunning] = useState(false);
  const [lastGeneratedData, setLastGeneratedData] = useState<SensorDataInput | null>(null);
  const [generatedDataHistory, setGeneratedDataHistory] = useState<SensorDataInput[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<UseDataSimulatorReturn['status']>({
    isRunning: false,
    config: {
      deviceId: 'sim-drone-001',
      frequency: 5,
      variation: 10,
      radius: 200,
      batteryDrainRate: 1
    },
    currentBattery: 100,
    currentAngle: 0,
    uptime: 0
  });

  const { addSensorData, loading: addingData, error: addError } = useAddSensorData();

  // Initialize simulator
  useEffect(() => {
    simulatorRef.current = new DataSimulator(initialConfig);
    updateStatus();
  }, []);

  // Update status periodically when running
  useEffect(() => {
    let statusInterval: NodeJS.Timeout;
    
    if (isRunning) {
      statusInterval = setInterval(() => {
        updateStatus();
      }, 1000);
    }

    return () => {
      if (statusInterval) {
        clearInterval(statusInterval);
      }
    };
  }, [isRunning]);

  // Handle add sensor data errors
  useEffect(() => {
    if (addError) {
      setError(`Failed to save sensor data: ${addError}`);
    }
  }, [addError]);

  const updateStatus = useCallback(() => {
    if (simulatorRef.current) {
      const currentStatus = simulatorRef.current.getStatus();
      setStatus(currentStatus);
      setIsRunning(currentStatus.isRunning);
    }
  }, []);

  const handleDataGenerated = useCallback(async (data: SensorDataInput, autoSave: boolean = false) => {
    setLastGeneratedData(data);
    setGeneratedDataHistory(prev => {
      const newHistory = [data, ...prev];
      // Keep only last 50 entries
      return newHistory.slice(0, 50);
    });

    if (autoSave) {
      try {
        await addSensorData(data);
        console.log('✅ Auto-saved sensor data to Firebase');
      } catch (error) {
        console.error('❌ Failed to auto-save sensor data:', error);
        setError('Failed to auto-save sensor data');
      }
    }
  }, [addSensorData]);

  const start = useCallback((autoSave: boolean = false) => {
    if (!simulatorRef.current) {
      setError('Simulator not initialized');
      return;
    }

    try {
      setError(null);
      simulatorRef.current.start((data) => handleDataGenerated(data, autoSave));
      setIsRunning(true);
      console.log('🚁 Simulation started', autoSave ? 'with auto-save' : '');
    } catch (err: any) {
      setError(err.message || 'Failed to start simulation');
    }
  }, [handleDataGenerated]);

  const stop = useCallback(() => {
    if (!simulatorRef.current) {
      setError('Simulator not initialized');
      return;
    }

    try {
      simulatorRef.current.stop();
      setIsRunning(false);
      console.log('🛑 Simulation stopped');
    } catch (err: any) {
      setError(err.message || 'Failed to stop simulation');
    }
  }, []);

  const setFrequency = useCallback((frequency: number) => {
    if (!simulatorRef.current) {
      setError('Simulator not initialized');
      return;
    }

    try {
      simulatorRef.current.setFrequency(frequency);
      updateStatus();
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to set frequency');
    }
  }, [updateStatus]);

  const setVariation = useCallback((variation: number) => {
    if (!simulatorRef.current) {
      setError('Simulator not initialized');
      return;
    }

    try {
      simulatorRef.current.setVariation(variation);
      updateStatus();
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to set variation');
    }
  }, [updateStatus]);

  const setRadius = useCallback((radius: number) => {
    if (!simulatorRef.current) {
      setError('Simulator not initialized');
      return;
    }

    try {
      simulatorRef.current.setRadius(radius);
      updateStatus();
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to set radius');
    }
  }, [updateStatus]);

  const setDeviceId = useCallback((deviceId: string) => {
    if (!simulatorRef.current) {
      setError('Simulator not initialized');
      return;
    }

    try {
      simulatorRef.current.setDeviceId(deviceId);
      updateStatus();
      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to set device ID');
    }
  }, [updateStatus]);

  const runScenario = useCallback((scenarioName: keyof typeof DataSimulator.SCENARIOS, autoSave: boolean = false) => {
    if (!simulatorRef.current) {
      setError('Simulator not initialized');
      return;
    }

    try {
      setError(null);
      simulatorRef.current.runScenario(scenarioName, (data) => handleDataGenerated(data, autoSave));
      setIsRunning(true);
      console.log(`🎬 Running scenario: ${scenarioName}`, autoSave ? 'with auto-save' : '');
    } catch (err: any) {
      setError(err.message || 'Failed to run scenario');
    }
  }, [handleDataGenerated]);

  const injectData = useCallback(async (data: Partial<SensorDataInput>, autoSave: boolean = false) => {
    if (!simulatorRef.current) {
      setError('Simulator not initialized');
      return;
    }

    try {
      const injectedData = simulatorRef.current.injectData(data);
      setLastGeneratedData(injectedData);
      setGeneratedDataHistory(prev => [injectedData, ...prev.slice(0, 49)]);

      if (autoSave) {
        await addSensorData(injectedData);
        console.log('✅ Injected data auto-saved to Firebase');
      }

      setError(null);
    } catch (err: any) {
      setError(err.message || 'Failed to inject data');
    }
  }, [addSensorData]);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      if (simulatorRef.current && isRunning) {
        simulatorRef.current.stop();
      }
    };
  }, [isRunning]);

  return {
    // Simulation control
    start,
    stop,
    isRunning,
    
    // Configuration
    setFrequency,
    setVariation,
    setRadius,
    setDeviceId,
    
    // Scenarios
    runScenario,
    availableScenarios: DataSimulator.SCENARIOS,
    
    // Manual data injection
    injectData,
    
    // Status and data
    status,
    lastGeneratedData,
    generatedDataHistory,
    
    // Error handling
    error,
    clearError
  };
};