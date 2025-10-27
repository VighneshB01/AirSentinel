# MapMyIndia (Mappls) Integration Guide for AirSentinel

## 📋 Overview
This guide provides step-by-step instructions for integrating MapMyIndia (now called Mappls) into the AirSentinel drone monitoring project. MapMyIndia will be used for real-time drone tracking, geofencing, route analysis, and CO₂ heatmap visualization.

## 🔑 Step 1: Get MapMyIndia API Keys

### 1.1 Create Account
1. Visit [Mappls APIs Portal](https://apis.mappls.com/)
2. Click **"Sign Up"** to create a new account
3. Fill in your details:
   - Name: Your full name
   - Email: Valid email address
   - Phone: Your phone number
   - Organization: "IIT Roorkee" or your institution
   - Use Case: "Educational Project - Environmental Monitoring"
4. Verify your email address

### 1.2 Get API Keys
1. **Login** to your Mappls dashboard
2. Navigate to **"Console"** → **"API Keys"**
3. Click **"Create New Key"**
4. Configure your key:
   - **Key Name**: "AirSentinel-Project"
   - **Key Type**: "Web Application"
   - **Allowed Domains**: 
     - `localhost:3000` (for development)
     - `127.0.0.1:3000` (for development)
     - Your production domain (when deploying)

### 1.3 Required API Keys
You'll receive these keys (save them securely):

```
Map API Key: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
REST API Key: xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx
Client ID: your_client_id
Client Secret: your_client_secret
```

### 1.4 Enable Required Services
In your API key settings, enable:
- ✅ **Maps API** (for map rendering)
- ✅ **Routing API** (for route optimization)
- ✅ **Geocoding API** (for address lookup)
- ✅ **Places API** (for location search)
- ✅ **Distance Matrix API** (for route analysis)

## 🔧 Step 2: Configure Environment Variables

### 2.1 Update .env File
Open `airsentinel/frontend/.env` and replace the MapMyIndia section:

```env
# MapmyIndia Configuration
VITE_MAPPLS_API_KEY=your_actual_map_api_key_here
VITE_MAPPLS_REST_API_KEY=your_actual_rest_api_key_here
VITE_MAPPLS_CLIENT_ID=your_actual_client_id_here
VITE_MAPPLS_CLIENT_SECRET=your_actual_client_secret_here
```

### 2.2 Verify Configuration
The system will automatically validate your keys when the map loads. Check the browser console for any configuration errors.

## 📦 Step 3: Dependencies (Already Installed)

The required MapMyIndia package has been installed:
```bash
npm install mappls-web-maps
```

## 🗺️ Step 4: Map Integration Components

### 4.1 Map Configuration (`src/utils/mapConfig.ts`)
This file contains all MapMyIndia configuration:
- API endpoints
- Default map settings
- CO₂ color mapping
- Campus boundary definitions
- Utility functions

### 4.2 Map Hook (`src/hooks/useMapplsMap.ts`)
Custom React hook providing:
- Map initialization
- Marker management
- Polyline/Polygon drawing
- Event handling
- Error management

## 🚀 Step 5: Implementation in Dashboard Tabs

### 5.1 Live Tracking Tab (Task 9)
**Features to implement:**
- Real-time drone marker with pulsating animation
- CO₂ heatmap overlay with color gradients
- Popup showing sensor data on marker click
- Auto-refresh every 5 seconds
- Mini statistics cards

**Key MapMyIndia APIs used:**
- Map rendering with custom markers
- Real-time marker position updates
- Custom popup content
- Map center/zoom controls

### 5.2 Geofencing Tab (Task 10)
**Features to implement:**
- Interactive polygon drawing tools
- Geofence creation and management
- Real-time breach detection
- Alert notifications

**Key MapMyIndia APIs used:**
- Polygon drawing and editing
- Point-in-polygon calculations
- Custom polygon styling
- Event listeners for map interactions

### 5.3 Route Analysis Tab (Task 11)
**Features to implement:**
- Split-screen route comparison
- Optimal vs actual path visualization
- Efficiency scoring
- Route optimization suggestions

**Key MapMyIndia APIs used:**
- Routing API for optimal paths
- Polyline rendering for routes
- Distance calculations
- Route waypoint management

## 🔍 Step 6: Testing Your Integration

### 6.1 Basic Map Test
1. Start your development server: `npm run dev`
2. Navigate to `/dashboard?tab=live-tracking`
3. Check if the map loads correctly
4. Verify no console errors related to MapMyIndia

### 6.2 API Key Validation
The system automatically validates your API keys. Look for these console messages:
- ✅ "MapMyIndia configuration valid"
- ❌ "Missing MapMyIndia configuration keys: [...]"

### 6.3 Map Functionality Test
- Map should center on IIT Roorkee (29.8660°N, 77.8946°E)
- Zoom level should be 15
- Map should be interactive (pan, zoom)
- No error messages in browser console

## 🛠️ Step 7: Common Issues and Solutions

### 7.1 "Invalid API Key" Error
**Problem:** Map doesn't load, console shows API key error
**Solution:** 
- Verify your API key is correct in `.env`
- Check if domain is whitelisted in Mappls console
- Ensure you're using the Map API Key (not REST API Key) for map rendering

### 7.2 "Domain Not Allowed" Error
**Problem:** API calls are blocked
**Solution:**
- Add `localhost:3000` and `127.0.0.1:3000` to allowed domains
- For production, add your actual domain

### 7.3 Map Not Loading
**Problem:** White screen or loading forever
**Solution:**
- Check browser console for JavaScript errors
- Verify internet connection
- Clear browser cache and reload

### 7.4 CORS Errors
**Problem:** Cross-origin request blocked
**Solution:**
- Ensure you're using the correct API endpoints
- Check if REST API key is properly configured
- Verify domain whitelist includes your current domain

## 📊 Step 8: Usage Limits and Pricing

### 8.1 Free Tier Limits
MapMyIndia provides free tier with:
- **Map Loads:** 25,000 per month
- **API Calls:** 25,000 per month
- **Routing Requests:** 1,000 per month

### 8.2 Monitoring Usage
- Check usage in Mappls console under "Analytics"
- Set up alerts for approaching limits
- Consider caching strategies for production

## 🔐 Step 9: Security Best Practices

### 9.1 API Key Security
- ✅ Never commit API keys to version control
- ✅ Use environment variables for all keys
- ✅ Restrict API keys to specific domains
- ✅ Regularly rotate API keys

### 9.2 Domain Restrictions
- Set up proper domain restrictions in Mappls console
- Use different keys for development and production
- Monitor API usage for unusual activity

## 📈 Step 10: Performance Optimization

### 10.1 Map Loading Optimization
- Lazy load map components
- Use map clustering for multiple markers
- Implement proper cleanup in useEffect

### 10.2 API Call Optimization
- Cache routing results
- Batch geocoding requests
- Use appropriate zoom levels for data density

## 🧪 Step 11: Testing Checklist

Before proceeding to implement the Live Tracking tab:

- [ ] MapMyIndia account created and verified
- [ ] API keys obtained and configured in `.env`
- [ ] Domain restrictions properly set up
- [ ] Map loads successfully on dashboard
- [ ] No console errors related to MapMyIndia
- [ ] Map is centered on IIT Roorkee coordinates
- [ ] Map is interactive (pan, zoom work)
- [ ] Browser developer tools show successful API calls

## 📞 Step 12: Support and Resources

### 12.1 Official Documentation
- [Mappls Web SDK Documentation](https://about.mappls.com/api/web-sdk/)
- [API Reference](https://about.mappls.com/api/)
- [Code Examples](https://github.com/mappls-api/mappls-web-maps)

### 12.2 Community Support
- [Mappls Developer Forum](https://community.mappls.com/)
- [Stack Overflow](https://stackoverflow.com/questions/tagged/mappls)

### 12.3 Contact Support
- Email: apisupport@mappls.com
- Phone: +91-11-4600-9900

## 🎯 Next Steps

Once MapMyIndia is properly configured:

1. **Implement Live Tracking Tab** (Task 9)
   - Add real-time drone markers
   - Create CO₂ heatmap overlay
   - Build interactive popups

2. **Implement Geofencing Tab** (Task 10)
   - Add polygon drawing tools
   - Create geofence management system
   - Implement breach detection

3. **Implement Route Analysis Tab** (Task 11)
   - Add route comparison features
   - Integrate routing API
   - Build efficiency calculations

## ⚠️ Important Notes

1. **Free Tier Limitations:** Monitor your API usage to stay within free limits
2. **Domain Restrictions:** Always configure proper domain restrictions for security
3. **Error Handling:** Implement proper error handling for all MapMyIndia API calls
4. **Performance:** Use appropriate zoom levels and clustering for optimal performance
5. **Backup Plan:** Consider implementing a fallback map solution (like OpenStreetMap) in case of API issues

---

**Ready to proceed?** Once you have your MapMyIndia API keys configured, you can start implementing the Live Tracking tab with real-time drone monitoring and CO₂ heatmap visualization!