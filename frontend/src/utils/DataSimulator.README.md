# DataSimulator Documentation

## Overview

The DataSimulator is a comprehensive system for generating realistic drone sensor data for the AirSentinel application. It simulates circular flight paths around IIT Roorkee, generates location-based CO₂ readings, and includes battery drain simulation.

## Features

### ✅ Implemented Features (Task 6)

- **Circular Flight Path Generation**: Creates realistic flight patterns around IIT Roorkee coordinates
- **Location-Based CO₂ Calculation**: Varies CO₂ levels based on area types (roads, gardens, normal areas)
- **Configurable Parameters**: Adjustable frequency, variation, radius, and battery drain
- **Pre-configured Scenarios**: Built-in scenarios for different testing situations
- **Manual Data Injection**: Form-validated custom data input
- **Real-time Status Monitoring**: Live tracking of simulation state and metrics
- **React Integration**: Custom hooks and components for easy UI integration

## Architecture

```
DataSimulator (Core Class)
├── Configuration Management
├── Flight Path Generation
├── CO₂ Level Calculation
├── Battery Simulation
├── Scenario Management
└── Data Validation

useDataSimulator (React Hook)
├── State Management
├── Error Handling
├── Firebase Integration
└── Lifecycle Management

SimulationPanel (React Component)
├── Control Interface
├── Status Display
├── Manual Data Input
└── Scenario Selection
```

## Usage Examples

### Basic Usage

```typescript
import { DataSimulator } from '../utils/DataSimulator';

// Create simulator with default settings
const simulator = new DataSimulator();

// Start simulation
simulator.start((data) => {
  console.log('Generated data:', data);
});

// Stop simulation
simulator.stop();
```

### Custom Configuration

```typescript
const simulator = new DataSimulator({
  deviceId: 'custom-drone-001',
  frequency: 3,        // 3 seconds between updates
  variation: 20,       // 20% CO₂ variation
  radius: 300,         // 300 meter flight radius
  batteryDrainRate: 2  // 2% battery drain per minute
});
```

### React Hook Usage

```typescript
import { useDataSimulator } from '../hooks/useDataSimulator';

function MyComponent() {
  const {
    start,
    stop,
    isRunning,
    lastGeneratedData,
    status,
    error
  } = useDataSimulator();

  return (
    <div>
      <button onClick={() => start(true)}>
        Start Simulation (Auto-save)
      </button>
      <button onClick={stop}>Stop</button>
      {lastGeneratedData && (
        <div>CO₂: {lastGeneratedData.co2_level} PPM</div>
      )}
    </div>
  );
}
```

### Pre-configured Scenarios

```typescript
// Run high pollution scenario
simulator.runScenario('HIGH_POLLUTION', (data) => {
  console.log('High pollution data:', data);
});

// Available scenarios:
// - NORMAL_FLIGHT
// - HIGH_POLLUTION
// - GEOFENCE_BREACH
// - BATTERY_CRITICAL
```

### Manual Data Injection

```typescript
// Inject custom data point
const customData = simulator.injectData({
  latitude: 29.8670,
  longitude: 77.8950,
  co2_level: 850,      // High CO₂
  battery_percent: 45
});
```

## Configuration Options

| Parameter | Type | Range | Default | Description |
|-----------|------|-------|---------|-------------|
| `deviceId` | string | 3-50 chars | 'sim-drone-001' | Unique drone identifier |
| `frequency` | number | 1-60 seconds | 5 | Time between data points |
| `variation` | number | 0-50% | 10 | CO₂ level variation |
| `radius` | number | 50-1000m | 200 | Flight path radius |
| `batteryDrainRate` | number | 0-100%/min | 1 | Battery drain per minute |

## Data Generation Logic

### Flight Path Algorithm

1. **Center Point**: IIT Roorkee (29.8660°N, 77.8946°E)
2. **Circular Motion**: Uses trigonometric functions to generate circular path
3. **Radius Conversion**: Converts meters to degrees (≈111km per degree)
4. **Angle Increment**: Completes full circle in ~20 steps

### CO₂ Level Calculation

```typescript
// Location types and their CO₂ ranges
ROAD: { min: 600, max: 700 }     // Higher pollution
GARDEN: { min: 350, max: 400 }   // Lower pollution  
NORMAL: { min: 450, max: 530 }   // Campus average
```

**Algorithm**:
1. Find closest predefined area to current position
2. Generate base CO₂ level for that area type
3. Apply configured variation percentage
4. Clamp to reasonable bounds (300-1000 PPM)

### Battery Simulation

- **Linear Drain**: Battery decreases based on time elapsed
- **Configurable Rate**: Adjustable drain rate per minute
- **Minimum Bound**: Never goes below 0%
- **Real-time Updates**: Updates with each data generation cycle

## Pre-configured Scenarios

### Normal Flight
- **Frequency**: 5 seconds
- **Variation**: 10%
- **Radius**: 200m
- **Battery Drain**: 1%/min
- **Use Case**: Standard operation testing

### High Pollution
- **Frequency**: 3 seconds
- **Variation**: 20%
- **Radius**: 150m
- **Battery Drain**: 1.5%/min
- **Special**: Generates elevated CO₂ levels (700-900 PPM)

### Geofence Breach
- **Frequency**: 4 seconds
- **Variation**: 15%
- **Radius**: 400m (larger to trigger breaches)
- **Battery Drain**: 2%/min
- **Use Case**: Testing geofence alert systems

### Battery Critical
- **Frequency**: 8 seconds
- **Variation**: 5%
- **Radius**: 100m
- **Battery Drain**: 5%/min (rapid drain)
- **Duration**: 10 minutes
- **Use Case**: Low battery scenario testing

## Error Handling

### Validation Errors
- Invalid coordinates (out of range)
- Invalid CO₂ levels (negative or excessive)
- Invalid battery levels (outside 0-100%)
- Invalid device IDs (too short, invalid characters)

### Runtime Errors
- Simulation already running
- Simulation not initialized
- Configuration out of bounds
- Unknown scenario names

### Firebase Integration Errors
- Network connectivity issues
- Authentication failures
- Firestore write errors
- Data validation failures

## Testing

### Unit Tests
```bash
npm test DataSimulator.test.ts
```

### Integration Tests
```bash
npm test DataSimulator.integration.test.ts
```

### Manual Testing
```typescript
import { runAllExamples } from '../utils/DataSimulator.example';
runAllExamples(); // Runs comprehensive demo
```

## Performance Considerations

### Memory Usage
- **Data History**: Limited to last 50 generated points
- **Cleanup**: Automatic interval cleanup on stop
- **Memory Leaks**: Proper event listener removal

### CPU Usage
- **Efficient Calculations**: Optimized trigonometric operations
- **Minimal Processing**: Lightweight data generation
- **Configurable Frequency**: Adjustable to reduce load

### Network Usage
- **Optional Auto-save**: Can disable Firebase integration
- **Batch Operations**: Efficient Firestore writes
- **Error Recovery**: Retry mechanisms for failed saves

## Integration Points

### Firebase Hooks
- `useAddSensorData`: Automatic data saving
- `useSensorData`: Real-time data retrieval
- Error handling and retry logic

### React Components
- `SimulationPanel`: Full-featured control interface
- `DataSimulatorDemo`: Comprehensive demonstration
- Real-time status updates

### Validation System
- Input sanitization and validation
- Type safety with TypeScript
- Runtime error checking

## Future Enhancements

### Potential Improvements
- **Weather Integration**: CO₂ variation based on weather
- **Multiple Drones**: Simultaneous multi-drone simulation
- **Path Optimization**: More sophisticated flight patterns
- **Machine Learning**: Predictive CO₂ modeling
- **Real-time Visualization**: Live map integration

### Extensibility Points
- **Custom Scenarios**: User-defined scenario creation
- **Plugin System**: Modular behavior extensions
- **Data Sources**: Integration with real sensor APIs
- **Export Formats**: Multiple data export options

## Requirements Mapping

| Requirement | Implementation | Status |
|-------------|----------------|--------|
| 7.1 - Circular flight paths | `generateCircularPath()` method | ✅ Complete |
| 7.2 - Location-based CO₂ | `calculateCO2Level()` method | ✅ Complete |
| 7.4 - Control methods | `start()`, `stop()`, `setFrequency()`, etc. | ✅ Complete |
| 7.4 - Pre-configured scenarios | `SCENARIOS` object and `runScenario()` | ✅ Complete |
| 7.4 - Manual data injection | `injectData()` method | ✅ Complete |

## Troubleshooting

### Common Issues

**Simulation won't start**
- Check if already running: `simulator.getStatus().isRunning`
- Verify configuration: `simulator.getStatus().config`
- Check for validation errors in console

**Invalid data generated**
- Verify coordinate ranges (-90 to 90 lat, -180 to 180 lng)
- Check CO₂ bounds (300-1000 PPM typical)
- Ensure battery is 0-100%

**React hook errors**
- Ensure proper cleanup in useEffect
- Check Firebase configuration
- Verify network connectivity

**Performance issues**
- Reduce frequency (increase interval)
- Disable auto-save for testing
- Limit data history size

### Debug Mode

```typescript
// Enable detailed logging
const simulator = new DataSimulator();
simulator.start((data) => {
  console.log('Debug data:', {
    ...data,
    status: simulator.getStatus()
  });
});
```

## Contributing

When extending the DataSimulator:

1. **Maintain Compatibility**: Don't break existing APIs
2. **Add Tests**: Include unit and integration tests
3. **Update Documentation**: Keep this README current
4. **Follow Patterns**: Use existing code patterns
5. **Validate Inputs**: Always validate user inputs
6. **Handle Errors**: Implement proper error handling

## License

Part of the AirSentinel project. See main project license for details.