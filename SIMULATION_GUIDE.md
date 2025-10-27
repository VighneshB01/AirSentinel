# AirSentinel Simulation Guide

## 10-Second Location Updates Feature

The AirSentinel simulation system now provides real-time location and battery updates every 10 seconds when you press "Start Simulation".

### How to Use

1. **Navigate to Simulation Tab**
   - Open the AirSentinel dashboard
   - Click on the "🎮 Simulation Control" tab

2. **Start the Simulation**
   - Click the "▶️ Start Simulation" button
   - The system will begin generating location updates every 10 seconds

3. **Monitor Real-time Updates**
   - **Location Changes**: Watch the latitude and longitude coordinates change every 10 seconds
   - **Battery Updates**: Monitor battery percentage as it gradually decreases
   - **CO₂ Levels**: Observe CO₂ readings that vary based on simulated location zones
   - **Next Update Countdown**: See a countdown timer showing when the next update will occur

### What You'll See

#### Live Location Updates
- **Current Position**: Real-time GPS coordinates (latitude/longitude)
- **Update Frequency**: Every 10 seconds (configurable from 5-30 seconds)
- **Flight Path**: Circular flight pattern around IIT Roorkee campus
- **Location History**: Last 5 position updates with timestamps

#### Battery Monitoring
- **Real-time Battery**: Percentage decreases over time
- **Battery Status**: Color-coded indicators (Green > 50%, Yellow 20-50%, Red < 20%)
- **Drain Rate**: Configurable battery consumption rate

#### Additional Features
- **CO₂ Tracking**: Environmental readings based on simulated location zones
- **Pre-configured Scenarios**: Normal flight, high pollution, emergency scenarios
- **Manual Data Injection**: Ability to inject custom sensor data
- **Auto-save to Firebase**: Optional automatic data persistence

### Configuration Options

#### Update Frequency
- **5 seconds**: Fast updates for detailed monitoring
- **10 seconds**: Default recommended setting
- **30 seconds**: Slower updates for extended monitoring

#### Flight Parameters
- **Radius**: 50-1000 meters flight radius
- **CO₂ Variation**: 0-50% variation in readings
- **Battery Drain**: 0-100% per minute consumption rate

### Console Output

When simulation is running, you'll see detailed console logs:
```
🚁 [sim-drone-001] Location Update:
   📍 Coordinates: 29.866123, 77.894567
   🔋 Battery: 87%
   🌬️ CO₂ Level: 456 PPM
   ⏰ Timestamp: 2:30:45 PM
   📊 Flight Angle: 45.2°
──────────────────────────────────────────────────
```

### Troubleshooting

1. **Simulation Not Starting**
   - Check browser console for errors
   - Ensure all dependencies are loaded
   - Try refreshing the page

2. **Updates Not Appearing**
   - Verify the simulation is running (green status indicator)
   - Check the countdown timer is active
   - Look for console log messages

3. **Location Not Changing**
   - Ensure flight radius is set appropriately
   - Check that the simulation hasn't completed a full circle
   - Verify the update frequency setting

### Technical Details

- **Base Location**: IIT Roorkee (29.8660°N, 77.8946°E)
- **Flight Pattern**: Circular with realistic variations
- **Data Generation**: Physics-based simulation with location-aware CO₂ modeling
- **Update Mechanism**: JavaScript intervals with React state management
- **Data Persistence**: Optional Firebase integration

### Next Steps

After starting the simulation, you can:
- Switch to the "Live Tracking" tab to see drone positions on the map
- Monitor alerts and warnings in real-time
- Use emergency controls if needed
- Export or analyze the generated data

---

**Note**: This simulation is designed for testing and demonstration purposes. All location data is simulated around the IIT Roorkee campus area.