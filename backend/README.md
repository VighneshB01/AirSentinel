# AirSentinel Backend - Location Services

This backend provides location and mapping services for the AirSentinel drone monitoring system using OpenStreetMap and geopy.

## 🚀 Quick Start

### Option 1: Using the startup script (Recommended)
```bash
python start_server.py
```

### Option 2: Using the batch file (Windows)
```bash
start_server.bat
```

### Option 3: Manual startup
```bash
pip install -r requirements.txt
python location_api.py
```

## 🧪 Testing the API

After starting the server, test it with:
```bash
python test_api.py
```

Or visit: http://localhost:5000/api/health

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health` | Health check |
| GET | `/api/geocode?address=<address>` | Convert address to coordinates |
| GET | `/api/reverse-geocode?lat=<lat>&lng=<lng>` | Convert coordinates to address |
| GET | `/api/campus/landmarks` | Get IIT Roorkee campus landmarks |
| GET | `/api/campus/info` | Get campus information |
| GET | `/api/area-info?lat=<lat>&lng=<lng>` | Get detailed area information |
| POST | `/api/route/optimal` | Generate optimal drone routes |
| GET | `/api/route/distance` | Calculate distance between points |
| POST | `/api/drone/simulate-path` | Simulate drone flight paths |
| GET | `/api/campus/check-bounds` | Check if coordinates are within campus |
| GET | `/api/landmarks/nearest` | Find nearest campus landmark |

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
- Boundary detection (within 0.5km radius)
- Landmark proximity detection
- Area classification
- Distance calculations from campus center

## 📋 Requirements

- Python 3.8+
- Flask >= 2.3.0
- Flask-CORS >= 4.0.0
- geopy >= 2.4.0
- requests >= 2.31.0

## 🔧 Configuration

The server runs on:
- **Host**: 0.0.0.0 (all interfaces)
- **Port**: 5000
- **Debug**: Enabled (development mode)

## 🌐 Integration with Frontend

The frontend React components can connect to this backend using:
```javascript
const API_BASE_URL = 'http://localhost:5000/api';
```

Use the `useLocationService` hook for easy integration.

## 🐛 Troubleshooting

### Common Issues

1. **Port 5000 already in use**
   - Change the port in `location_api.py`: `app.run(port=5001)`

2. **Module not found errors**
   - Run: `pip install -r requirements.txt`

3. **Geopy timeout errors**
   - Check internet connection
   - Increase timeout in `location_service.py`

4. **CORS errors from frontend**
   - Ensure Flask-CORS is installed and configured

### Debug Mode

The server runs in debug mode by default, which provides:
- Automatic reloading on code changes
- Detailed error messages
- Interactive debugger

## 📊 Example Usage

### Geocoding
```bash
curl "http://localhost:5000/api/geocode?address=IIT%20Roorkee"
```

### Route Planning
```bash
curl -X POST http://localhost:5000/api/route/optimal \
  -H "Content-Type: application/json" \
  -d '{
    "waypoints": [
      {"lat": 29.8660, "lng": 77.8946},
      {"lat": 29.8670, "lng": 77.8950}
    ]
  }'
```

### Campus Information
```bash
curl "http://localhost:5000/api/area-info?lat=29.8660&lng=77.8946"
```

## 🔒 Security Notes

- This is a development server - use a production WSGI server for deployment
- CORS is enabled for all origins - restrict in production
- No authentication implemented - add as needed
- Rate limiting not implemented - consider adding for production

## 📈 Performance

- Geopy requests are cached automatically
- Campus landmarks are pre-defined for fast lookup
- Route calculations use efficient algorithms
- Memory usage is minimal for typical workloads