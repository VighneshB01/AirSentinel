# Firebase Configuration for AirSentinel

This directory contains the Firebase configuration and utilities for the AirSentinel project. The setup uses **free Firebase services only** to avoid any costs.

## Services Used

### ✅ Free Firebase Services
- **Firestore Database** - NoSQL document database for storing sensor data, alerts, and geofences
- **Authentication** - User authentication (ready for future use)
- **Hosting** - Static website hosting
- **Analytics** - Google Analytics integration

### ❌ Paid Services (Not Used)
- **Cloud Functions** - Replaced with client-side processing to avoid costs

## Files Overview

### Core Configuration
- `config.ts` - Main Firebase initialization and configuration
- `config.js` - JavaScript version of the configuration
- `index.ts` - Main exports for easy importing

### Utilities
- `utils.ts` - Common Firestore operations and validation functions
- `client-api.ts` - Client-side business logic (replaces Cloud Functions)
- `connection-test.ts` - Firebase connection testing utilities
- `usage-example.ts` - Example usage patterns and React hooks

## Environment Variables

Create a `.env` file in the frontend directory with your Firebase credentials:

```env
# Firebase Configuration
VITE_FIREBASE_API_KEY=your_api_key
VITE_FIREBASE_AUTH_DOMAIN=your_project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your_project_id
VITE_FIREBASE_STORAGE_BUCKET=your_project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=your_sender_id
VITE_FIREBASE_APP_ID=your_app_id
VITE_FIREBASE_MEASUREMENT_ID=your_measurement_id

# Optional: Use Firebase emulators for local development
VITE_USE_FIREBASE_EMULATOR=false
```

## Client-Side Processing

Since we're not using Firebase Functions, all business logic is handled client-side:

### Automatic Alert Processing
When sensor data is added via `processSensorData()`, the system automatically:
- Checks CO2 levels against thresholds
- Monitors battery levels
- Validates geofence violations
- Creates alerts as needed

### Analytics Generation
The `getAnalyticsData()` function processes stored data to generate:
- Average, min, max CO2 levels
- Alert counts by severity
- Active device counts
- Time-based analytics

### Thresholds Configuration
Alert thresholds are configured via environment variables:
```env
VITE_CO2_THRESHOLD_WARNING=600
VITE_CO2_THRESHOLD_DANGER=800
VITE_BATTERY_THRESHOLD_LOW=20
VITE_BATTERY_THRESHOLD_CRITICAL=10
```

## Usage Examples

### Basic Sensor Data Processing
```typescript
import { processSensorData } from './firebase';

const result = await processSensorData({
  device_id: 'drone-001',
  co2_level: 650,
  battery_level: 85,
  location: { latitude: 29.8660, longitude: 77.8946 },
  status: 'active'
});

console.log(`Data saved, ${result.alertsCreated} alerts created`);
```

### Get Analytics
```typescript
import { getAnalyticsData } from './firebase';

const analytics = await getAnalyticsData('day');
console.log(`Average CO2: ${analytics.averageCO2}ppm`);
```

### React Hook Example
```typescript
import { useSensorData } from './firebase/usage-example';

const Dashboard = () => {
  const { data, analytics, loading, addData } = useSensorData('drone-001');
  
  if (loading) return <div>Loading...</div>;
  
  return (
    <div>
      <h2>Sensor Data ({data.length} readings)</h2>
      <p>Average CO2: {analytics?.dailyData.averageCO2}ppm</p>
      {/* Render data */}
    </div>
  );
};
```

## Firestore Collections

The database uses these collections:
- `sensor_data` - Raw sensor readings from drones
- `alerts` - Generated alerts based on thresholds
- `geofences` - Defined geographical boundaries
- `blockchain_transactions` - Blockchain transaction records
- `routes` - Planned and executed drone routes

## Security Rules

Firestore security rules are configured for development (open access). For production, implement proper authentication-based rules.

## Offline Support

The configuration includes:
- Automatic offline persistence
- Network status monitoring
- Graceful online/offline transitions
- Connection status utilities

## Testing

Run the connection test to verify Firebase setup:
```typescript
import { logConnectionStatus } from './firebase/connection-test';
await logConnectionStatus();
```

The test will verify:
- Firestore read/write operations
- Authentication service availability
- Overall connection status

## Cost Optimization

This setup is designed to stay within Firebase's free tier:
- No Cloud Functions (avoids compute costs)
- Efficient Firestore queries with proper indexing
- Client-side processing reduces server costs
- Analytics provides insights without additional cost

## Migration Path

If you later need server-side processing:
1. Enable Firebase Functions
2. Move logic from `client-api.ts` to cloud functions
3. Update client code to call HTTP endpoints
4. Implement proper authentication and security rules