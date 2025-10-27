/**
 * Usage examples for AirSentinel Firebase hooks
 * These examples demonstrate how to use the custom hooks in React components
 */

import React from 'react';
import {
  useSensorData,
  useAddSensorData,
  useSensorDataRange,
  useGeofences,
  useAlerts
} from './index';

// Example 1: Real-time sensor data display
export const LiveDataComponent: React.FC = () => {
  const { data, loading, error } = useSensorData({ limit: 10 });

  if (loading) return <div>Loading sensor data...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h3>Live Sensor Data ({data.length} readings)</h3>
      {data.map(reading => (
        <div key={reading.id}>
          Device: {reading.device_id} | 
          CO₂: {reading.co2_level} PPM | 
          Battery: {reading.battery_percent}%
        </div>
      ))}
    </div>
  );
};

// Example 2: Add new sensor data
export const DataInputComponent: React.FC = () => {
  const { addSensorData, loading, error } = useAddSensorData();

  const handleSubmit = async () => {
    const result = await addSensorData({
      device_id: 'drone-001',
      latitude: 29.8660,
      longitude: 77.8946,
      co2_level: 450,
      battery_percent: 85
    });

    if (result) {
      console.log('Data added with ID:', result);
    }
  };

  return (
    <div>
      <button onClick={handleSubmit} disabled={loading}>
        {loading ? 'Adding...' : 'Add Sensor Data'}
      </button>
      {error && <div>Error: {error}</div>}
    </div>
  );
};

// Example 3: Analytics data for date range
export const AnalyticsComponent: React.FC = () => {
  const startDate = new Date(Date.now() - 24 * 60 * 60 * 1000); // 24 hours ago
  const endDate = new Date();

  const { data, loading, error, totalCount } = useSensorDataRange({
    startDate,
    endDate,
    minCO2: 400,
    maxCO2: 800
  });

  if (loading) return <div>Loading analytics...</div>;
  if (error) return <div>Error: {error}</div>;

  const avgCO2 = data.length > 0 
    ? data.reduce((sum, reading) => sum + reading.co2_level, 0) / data.length 
    : 0;

  return (
    <div>
      <h3>24-Hour Analytics</h3>
      <p>Total readings: {totalCount}</p>
      <p>Average CO₂: {avgCO2.toFixed(1)} PPM</p>
      <p>Date range: {startDate.toLocaleDateString()} - {endDate.toLocaleDateString()}</p>
    </div>
  );
};

// Example 4: Geofence monitoring
export const GeofenceComponent: React.FC = () => {
  const { geofences, loading, error } = useGeofences({ 
    activeOnly: true,
    zoneType: 'restricted'
  });

  if (loading) return <div>Loading geofences...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h3>Active Restricted Zones ({geofences.length})</h3>
      {geofences.map(geofence => (
        <div key={geofence.id}>
          <strong>{geofence.name}</strong> - {geofence.zone_type}
          <br />
          Coordinates: {geofence.coordinates.length} points
        </div>
      ))}
    </div>
  );
};

// Example 5: Alert monitoring
export const AlertComponent: React.FC = () => {
  const { alerts, loading, error, unacknowledgedCount } = useAlerts({
    limit: 20,
    unacknowledgedOnly: true
  });

  if (loading) return <div>Loading alerts...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      <h3>Unacknowledged Alerts ({unacknowledgedCount})</h3>
      {alerts.map(alert => (
        <div key={alert.id} className={`alert-${alert.severity.toLowerCase()}`}>
          <strong>{alert.severity}</strong>: {alert.message}
          <br />
          CO₂ Level: {alert.co2_level} PPM
          <br />
          Time: {alert.timestamp.toDate().toLocaleString()}
        </div>
      ))}
    </div>
  );
};

// Example 6: Combined dashboard component
export const DashboardExample: React.FC = () => {
  const { data: sensorData } = useSensorData({ limit: 5 });
  const { alerts, unacknowledgedCount } = useAlerts({ limit: 5 });
  const { geofences } = useGeofences({ activeOnly: true });

  return (
    <div className="dashboard">
      <div className="stats">
        <div>Latest Readings: {sensorData.length}</div>
        <div>Active Geofences: {geofences.length}</div>
        <div>Unacknowledged Alerts: {unacknowledgedCount}</div>
      </div>
      
      <div className="grid">
        <LiveDataComponent />
        <GeofenceComponent />
        <AlertComponent />
      </div>
    </div>
  );
};