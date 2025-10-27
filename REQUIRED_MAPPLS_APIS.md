# Required MapMyIndia APIs for AirSentinel

## 🎯 Essential APIs for Each Feature

### 1. **Live Tracking Tab (Task 9)**
| API Name | Method | Purpose | Priority |
|----------|--------|---------|----------|
| Web Maps SDK | JS SDK | Core map rendering | ⭐⭐⭐ Essential |
| Vector Tiles SDK | GLI | Real-time map updates | ⭐⭐⭐ Essential |
| Custom Markers | JS | Drone position display | ⭐⭐⭐ Essential |
| Popup/InfoWindow | JS | Sensor data popups | ⭐⭐ Important |
| Map Events | JS | Click/hover interactions | ⭐⭐ Important |

### 2. **Geofencing Tab (Task 10)**
| API Name | Method | Purpose | Priority |
|----------|--------|---------|----------|
| Web Maps SDK | JS SDK | Map rendering | ⭐⭐⭐ Essential |
| Polygon Drawing | JS | Geofence creation | ⭐⭐⭐ Essential |
| Point-in-Polygon | JS | Breach detection | ⭐⭐⭐ Essential |
| Vector Tiles SDK | GLI | Zone visualization | ⭐⭐ Important |

### 3. **Route Analysis Tab (Task 11)**
| API Name | Method | Purpose | Priority |
|----------|--------|---------|----------|
| Navigation SDK | JS SDK | Route optimization | ⭐⭐⭐ Essential |
| Distance Matrix API | GET | Route comparison | ⭐⭐⭐ Essential |
| Route ETA API Traffic | GET | Timing analysis | ⭐⭐ Important |
| addLine API | GET | Route visualization | ⭐⭐ Important |
| POI Along Route API | POST | Waypoint analysis | ⭐ Optional |

## 🔑 API Keys Required

### Primary Keys (Must Have)
```env
VITE_MAPPLS_API_KEY=your_web_maps_sdk_key
VITE_MAPPLS_REST_API_KEY=your_rest_api_key
```

### Additional Keys (If Available)
```env
VITE_MAPPLS_CLIENT_ID=your_client_id
VITE_MAPPLS_CLIENT_SECRET=your_client_secret
```

## 📊 Usage Estimates (Monthly)

### Development Phase
- **Map Loads**: ~5,000/month (testing and development)
- **API Calls**: ~10,000/month (route calculations, geocoding)
- **Routing Requests**: ~500/month (route analysis testing)

### Production Phase (Estimated)
- **Map Loads**: ~15,000/month (daily usage by users)
- **API Calls**: ~20,000/month (real-time updates, analysis)
- **Routing Requests**: ~2,000/month (route optimization)

## 🎯 Implementation Priority

### Phase 1 (Immediate - Task 9)
1. ✅ **Web Maps SDK** - Get basic map working
2. ✅ **Vector Tiles SDK** - Real-time updates
3. ✅ **Custom Markers** - Drone visualization

### Phase 2 (Task 10)
4. ✅ **Polygon Drawing Tools** - Geofence creation
5. ✅ **Point-in-Polygon** - Breach detection

### Phase 3 (Task 11)
6. ✅ **Navigation SDK** - Route optimization
7. ✅ **Distance Matrix API** - Route analysis

## 🔧 Configuration Steps

### Step 1: Enable Required APIs
In your MapMyIndia console, enable:
- [x] Maps API (Web SDK)
- [x] Routing API
- [x] Distance Matrix API
- [x] Geocoding API (if needed)
- [x] Places API (optional)

### Step 2: Set Domain Restrictions
Add these domains to your API key:
- `localhost:3000` (development)
- `127.0.0.1:3000` (development)
- Your production domain

### Step 3: Monitor Usage
- Set up usage alerts at 80% of free tier limits
- Monitor API calls in MapMyIndia console
- Implement caching for repeated requests

## 💡 Cost Optimization Tips

### Free Tier Management
- **Cache map tiles** locally when possible
- **Batch API requests** instead of individual calls
- **Use appropriate zoom levels** to reduce tile requests
- **Implement request debouncing** for real-time features

### Production Optimization
- **CDN integration** for faster map loading
- **Lazy loading** for map components
- **Request pooling** for multiple simultaneous requests
- **Fallback maps** (OpenStreetMap) for API limit exceeded scenarios

## 🚨 Fallback Strategy

If MapMyIndia limits are exceeded:
1. **Switch to OpenStreetMap** with Leaflet.js
2. **Cache previous route calculations**
3. **Reduce real-time update frequency**
4. **Show cached heatmap data**

## 📞 Support Contacts

- **Technical Support**: apisupport@mappls.com
- **Sales/Limits**: sales@mappls.com
- **Documentation**: https://about.mappls.com/api/