import React, { useState, useEffect } from 'react';
import { DataSimulator } from '../utils/DataSimulator';
import { SensorDataInput } from '../types';

const SimpleSimulator: React.FC = () => {
  const [simulator] = useState(() => new DataSimulator());
  const [isRunning, setIsRunning] = useState(false);
  const [lastData, setLastData] = useState<SensorDataInput | null>(null);
  const [dataHistory, setDataHistory] = useState<SensorDataInput[]>([]);

  const handleStart = () => {
    simulator.start((data: SensorDataInput) => {
      setLastData(data);
      setDataHistory(prev => [data, ...prev.slice(0, 9)]); // Keep last 10
    });
    setIsRunning(true);
  };

  const handleStop = () => {
    simulator.stop();
    setIsRunning(false);
  };

  const handleScenario = (scenarioName: keyof typeof DataSimulator.SCENARIOS) => {
    simulator.runScenario(scenarioName, (data: SensorDataInput) => {
      setLastData(data);
      setDataHistory(prev => [data, ...prev.slice(0, 9)]);
    });
    setIsRunning(true);
  };

  useEffect(() => {
    return () => {
      if (isRunning) {
        simulator.stop();
      }
    };
  }, [simulator, isRunning]);

  return (
    <div style={{ 
      minHeight: '100vh', 
      backgroundColor: '#f8fafc', 
      padding: '2rem',
      fontFamily: 'Arial, sans-serif'
    }}>
      <div style={{ maxWidth: '1200px', margin: '0 auto' }}>
        <h1 style={{ 
          fontSize: '2.5rem', 
          fontWeight: 'bold', 
          color: '#1e293b',
          marginBottom: '2rem',
          textAlign: 'center'
        }}>
          🚁 AirSentinel Data Simulator
        </h1>

        {/* Controls */}
        <div style={{
          backgroundColor: 'white',
          padding: '2rem',
          borderRadius: '12px',
          boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
          marginBottom: '2rem'
        }}>
          <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: '#374151' }}>
            Controls
          </h2>
          
          <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem' }}>
            <button
              onClick={isRunning ? handleStop : handleStart}
              style={{
                backgroundColor: isRunning ? '#ef4444' : '#10b981',
                color: 'white',
                padding: '0.75rem 1.5rem',
                border: 'none',
                borderRadius: '8px',
                fontSize: '1rem',
                fontWeight: '500',
                cursor: 'pointer'
              }}
            >
              {isRunning ? '🛑 Stop' : '▶️ Start'} Simulation
            </button>

            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '0.5rem',
              padding: '0.75rem',
              backgroundColor: isRunning ? '#dcfce7' : '#f3f4f6',
              borderRadius: '8px'
            }}>
              <div style={{
                width: '8px',
                height: '8px',
                borderRadius: '50%',
                backgroundColor: isRunning ? '#10b981' : '#6b7280'
              }}></div>
              <span style={{ fontSize: '0.875rem', color: '#374151' }}>
                {isRunning ? 'Running' : 'Stopped'}
              </span>
            </div>
          </div>

          <div style={{ marginBottom: '1rem' }}>
            <h3 style={{ fontSize: '1.125rem', marginBottom: '0.5rem', color: '#374151' }}>
              Pre-configured Scenarios:
            </h3>
            <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap' }}>
              {Object.entries(DataSimulator.SCENARIOS).map(([key, scenario]) => (
                <button
                  key={key}
                  onClick={() => handleScenario(key as keyof typeof DataSimulator.SCENARIOS)}
                  disabled={isRunning}
                  style={{
                    padding: '0.5rem 1rem',
                    border: '1px solid #d1d5db',
                    borderRadius: '6px',
                    backgroundColor: isRunning ? '#f3f4f6' : 'white',
                    color: isRunning ? '#6b7280' : '#374151',
                    fontSize: '0.875rem',
                    cursor: isRunning ? 'not-allowed' : 'pointer'
                  }}
                >
                  {scenario.name}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Current Data */}
        {lastData && (
          <div style={{
            backgroundColor: 'white',
            padding: '2rem',
            borderRadius: '12px',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
            marginBottom: '2rem'
          }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: '#374151' }}>
              Latest Data
            </h2>
            <div style={{ 
              display: 'grid', 
              gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', 
              gap: '1rem' 
            }}>
              <div style={{ padding: '1rem', backgroundColor: '#f8fafc', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Device ID</div>
                <div style={{ fontSize: '1.125rem', fontWeight: '600', color: '#1e293b' }}>
                  {lastData.device_id}
                </div>
              </div>
              <div style={{ padding: '1rem', backgroundColor: '#f0f9ff', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>CO₂ Level</div>
                <div style={{ fontSize: '1.125rem', fontWeight: '600', color: '#0369a1' }}>
                  {lastData.co2_level} PPM
                </div>
              </div>
              <div style={{ padding: '1rem', backgroundColor: '#f0fdf4', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Battery</div>
                <div style={{ fontSize: '1.125rem', fontWeight: '600', color: '#059669' }}>
                  {lastData.battery_percent}%
                </div>
              </div>
              <div style={{ padding: '1rem', backgroundColor: '#fef7ff', borderRadius: '8px' }}>
                <div style={{ fontSize: '0.875rem', color: '#6b7280' }}>Location</div>
                <div style={{ fontSize: '1.125rem', fontWeight: '600', color: '#7c3aed' }}>
                  {lastData.latitude.toFixed(4)}, {lastData.longitude.toFixed(4)}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Data History */}
        {dataHistory.length > 0 && (
          <div style={{
            backgroundColor: 'white',
            padding: '2rem',
            borderRadius: '12px',
            boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)'
          }}>
            <h2 style={{ fontSize: '1.5rem', marginBottom: '1rem', color: '#374151' }}>
              Recent Data ({dataHistory.length} points)
            </h2>
            <div style={{ 
              maxHeight: '300px', 
              overflowY: 'auto',
              border: '1px solid #e5e7eb',
              borderRadius: '8px'
            }}>
              {dataHistory.map((data, index) => (
                <div 
                  key={index}
                  style={{
                    padding: '0.75rem 1rem',
                    borderBottom: index < dataHistory.length - 1 ? '1px solid #f3f4f6' : 'none',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    fontSize: '0.875rem'
                  }}
                >
                  <span style={{ color: '#6b7280' }}>
                    📍 {data.latitude.toFixed(4)}, {data.longitude.toFixed(4)}
                  </span>
                  <span style={{ color: '#0369a1', fontWeight: '500' }}>
                    🌬️ {data.co2_level} PPM
                  </span>
                  <span style={{ color: '#059669', fontWeight: '500' }}>
                    🔋 {data.battery_percent}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Instructions */}
        <div style={{
          backgroundColor: '#eff6ff',
          border: '1px solid #bfdbfe',
          padding: '1.5rem',
          borderRadius: '12px',
          marginTop: '2rem'
        }}>
          <h3 style={{ fontSize: '1.125rem', fontWeight: '600', color: '#1e40af', marginBottom: '0.5rem' }}>
            🎯 How to Use
          </h3>
          <ul style={{ color: '#1e40af', fontSize: '0.875rem', lineHeight: '1.5' }}>
            <li>• Click "Start Simulation" to begin generating realistic drone data</li>
            <li>• Try different scenarios to test various conditions</li>
            <li>• Watch the circular flight path around IIT Roorkee coordinates</li>
            <li>• Observe CO₂ variations based on simulated location types</li>
            <li>• Monitor battery drain over time</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default SimpleSimulator;