# AirSentinel OpenStreetMap Integration Setup

This guide will help you set up the OpenStreetMap integration with geopy for your AirSentinel drone monitoring system.

## 🚀 Quick Start

### 1. Backend Setup (Python)

First, set up the Python backend with geopy:

```bash
# Navigate to backend directory
cd airsentinel/backend

# Create virtual environment
python -m venv venv

# Activate virtual environment
# On Windows:
venv\Scripts\activate
# On macOS/Linux:
source venv/bin/activate

# Install dependencies
pip install -r requirements.txt

# Start the location API server
python location_api.py
```

The backend server will start on `http://localhost:5000` with the following endpoints:

- `GET /api/health` - Health check
- `GET /api/geocode?address=<address>` - Convert address to coordinates
- `GET /api/reverse-geocode?lat=<lat>&lng=<lng>` - Convert coordinates to address
- `GET /api/campus/landmarks` - Get IIT Roorkee campus landmarks
- `GET /api/area-info?lat=<lat>&lng=<lng>` - Get detailed area information
- `POST /api/route/optimal` - Generate optimal drone routes
- `POST /api/drone/simulate-path` - Simulate drone flight paths

### 2. Frontend Integration

Update your Dashboard component to use the new OpenStreetMap tab:

```typescript
// In your Dashboard.tsx, import the new component
import LiveTrackingTabOSM from './tabs/LiveTrackingTabOSM';

// Replace the existing LiveTrackingTab with:
case 'live-tracking':
  return <LiveTrackingTabOSM />;
```

### 3. Test the Integration

1. **Start the backend server:**
   ```bash
   cd airsentinel/backend
   python location_api.py
   ```

2. **Start your React frontend:**
   ```bash
   cd airsentinel/frontend
   npm run dev
   ```

3. **Open your browser** and navigate to the Live Tracking tab

## 🗺️ Features

### OpenStreetMap Integration
- **Real-time drone tracking** with custom markers
- **Route visualization** showing drone flight paths
- **Campus landmarks** for IIT Roorkee
- **Interactive popups** with detailed drone information
- **Dark/light mode support**

### Geopy Location Services
- **Geocoding**: Convert addresses to coordinates
- **Reverse geocoding**: Convert coordinates to addresses
- **Distance calculations** between points
- **Campus boundary detection**
- **Nearest landmark finding**

### Drone Simulation
- **Generate realistic flight paths** around campus
- **Circular patrol routes** with varying altitude
- **Customizable radius and point density**
- **Integration with real sensor data**

## 🏛️ Campus Features

The system includes detailed IIT Roorkee campus integration:

### Predefined Landmarks
- Main Building
- Central Library
- Student Hostels
- Sports Complex
- Administrative Block
- Main Canteen
- Campus Gates
- Research Park

### Campus Services
- **Boundary checking**: Detect if drones are within campus limits
- **Landmark proximity**: Find nearest campus buildings
- **Area classification**: Identify different campus zones
- **Distance calculations**: Measure distances from campus center

## 🔧 Configuration

### Environment Variables

Create a `.env` file in the backend directory:

```env
# Flask configuration
FLASK_ENV=development
FLASK_DEBUG=True

# Geopy configuration
GEOPY_USER_AGENT=AirSentinel/1.0
GEOPY_TIMEOUT=10

# Campus configuration
CAMPUS_CENTER_LAT=29.8660
CAMPUS_CENTER_LNG=77.8946
CAMPUS_RADIUS_KM=0.5
```

### Frontend Configuration

Update your frontend environment variables:

```env
# Add to your .env file
VITE_LOCATION_API_URL=http://localhost:5000/api
```

## 📊 API Usage Examples

### Geocoding Example
```javascript
// Get coordinates for an address
const response = await fetch('http://localhost:5000/api/geocode?address=IIT Roorkee');
const data = await response.json();
console.log(data.location); // { latitude: 29.8660, longitude: 77.8946, ... }
```

### Route Planning Example
```javascript
// Generate optimal route
const waypoints = [
  { lat: 29.8660, lng: 77.8946 }, // Campus center
  { lat: 29.8670, lng: 77.8950 }, // Main building
  { lat: 29.8655, lng: 77.8940 }  // Library
];

const response = await fetch('http://localhost:5000/api/route/optimal', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ waypoints })
});

const route = await response.json();
console.log(route.route); // { distance_km: 0.5, duration_minutes: 3, ... }
```

### Drone Simulation Example
```javascript
// Simulate drone path
const response = await fetch('http://localhost:5000/api/drone/simulate-path', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({
    center_lat: 29.8660,
    center_lng: 77.8946,
    radius_km: 0.2,
    num_points: 16
  })
});

const simulation = await response.json();
console.log(simulation.path.points); // Array of simulated waypoints
```

## 🎨 Customization

### Map Styling
The OpenStreetMap component supports:
- **Light/dark themes** that match your app
- **Custom marker icons** for different drone types
- **Route styling** with colors and animations
- **Popup customization** with rich content

### Campus Customization
To adapt for other locations:

1. **Update campus coordinates** in `location_service.py`
2. **Modify landmark definitions** in the `campus_landmarks` dictionary
3. **Adjust campus boundaries** in the `is_within_campus` method
4. **Update place names** and addresses as needed

## 🐛 Troubleshooting

### Common Issues

1. **Backend not starting:**
   - Check Python version (3.8+ required)
   - Ensure all dependencies are installed
   - Verify port 5000 is available

2. **Map not loading:**
   - Check browser console for errors
   - Verify Leaflet CSS/JS are loading
   - Ensure CORS is enabled on backend

3. **Location services not working:**
   - Check internet connection
   - Verify geopy can access Nominatim
   - Check for rate limiting

### Debug Mode

Enable debug logging in the backend:

```python
# In location_api.py
import logging
logging.basicConfig(level=logging.DEBUG)
```

## 📈 Performance Tips

1. **Limit data points**: Use pagination for large datasets
2. **Cache landmarks**: Store campus data locally
3. **Optimize routes**: Use efficient algorithms for path planning
4. **Batch requests**: Group multiple API calls when possible

## 🔒 Security Considerations

1. **Rate limiting**: Implement API rate limits
2. **Input validation**: Sanitize all user inputs
3. **CORS configuration**: Restrict origins in production
4. **API keys**: Use environment variables for sensitive data

## 📚 Additional Resources

- [Geopy Documentation](https://geopy.readthedocs.io/)
- [Leaflet Documentation](https://leafletjs.com/)
- [OpenStreetMap](https://www.openstreetmap.org/)
- [Flask Documentation](https://flask.palletsprojects.com/)

## 🤝 Contributing

To contribute to the OpenStreetMap integration:

1. Fork the repository
2. Create a feature branch
3. Add tests for new functionality
4. Submit a pull request

## 📄 License

This integration is part of the AirSentinel project and follows the same license terms.