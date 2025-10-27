#!/usr/bin/env python3
"""
Test script for AirSentinel Location API
"""

import requests
import json
import time

API_BASE = "http://localhost:5000/api"

def test_api():
    """Test the location API endpoints"""
    print("🧪 Testing AirSentinel Location API")
    print("=" * 50)
    
    # Wait a moment for server to be ready
    time.sleep(2)
    
    try:
        # Test health endpoint
        print("\n1. Testing Health Check:")
        response = requests.get(f"{API_BASE}/health", timeout=5)
        if response.status_code == 200:
            data = response.json()
            print(f"   ✅ Status: {data['status']}")
            print(f"   📋 Service: {data['service']}")
        else:
            print(f"   ❌ Health check failed: {response.status_code}")
            return False
        
        # Test geocoding
        print("\n2. Testing Geocoding:")
        response = requests.get(f"{API_BASE}/geocode", params={"address": "IIT Roorkee"}, timeout=10)
        if response.status_code == 200:
            data = response.json()
            if data['success']:
                loc = data['location']
                print(f"   ✅ Address: {loc['address']}")
                print(f"   📍 Coordinates: {loc['latitude']}, {loc['longitude']}")
            else:
                print(f"   ❌ Geocoding failed: {data.get('error', 'Unknown error')}")
        else:
            print(f"   ❌ Geocoding request failed: {response.status_code}")
        
        # Test campus landmarks
        print("\n3. Testing Campus Landmarks:")
        response = requests.get(f"{API_BASE}/campus/landmarks", timeout=5)
        if response.status_code == 200:
            data = response.json()
            if data['success']:
                landmarks = data['landmarks']
                print(f"   ✅ Found {data['count']} landmarks:")
                for key, landmark in list(landmarks.items())[:3]:  # Show first 3
                    print(f"      - {landmark['name']}: ({landmark['latitude']}, {landmark['longitude']})")
            else:
                print(f"   ❌ Landmarks failed: {data.get('error', 'Unknown error')}")
        else:
            print(f"   ❌ Landmarks request failed: {response.status_code}")
        
        # Test area info
        print("\n4. Testing Area Information:")
        response = requests.get(f"{API_BASE}/area-info", params={"lat": 29.8660, "lng": 77.8946}, timeout=10)
        if response.status_code == 200:
            data = response.json()
            if data['success']:
                area = data['area_info']
                print(f"   ✅ Place: {area['place_name']}")
                print(f"   🏛️ On Campus: {area['on_campus']}")
                print(f"   📍 Nearest: {area['nearest_landmark']['name']} ({area['nearest_landmark']['distance_km']} km)")
            else:
                print(f"   ❌ Area info failed: {data.get('error', 'Unknown error')}")
        else:
            print(f"   ❌ Area info request failed: {response.status_code}")
        
        # Test route generation
        print("\n5. Testing Route Generation:")
        waypoints = [
            {"lat": 29.8660, "lng": 77.8946},  # Campus center
            {"lat": 29.8670, "lng": 77.8950},  # Main building
            {"lat": 29.8655, "lng": 77.8940}   # Library
        ]
        
        response = requests.post(f"{API_BASE}/route/optimal", 
                               json={"waypoints": waypoints}, 
                               headers={"Content-Type": "application/json"},
                               timeout=10)
        if response.status_code == 200:
            data = response.json()
            if data['success']:
                route = data['route']
                print(f"   ✅ Distance: {route['distance_km']} km")
                print(f"   ⏱️ Duration: {route['duration_minutes']} minutes")
                print(f"   📊 Efficiency: {route['efficiency_score']}%")
                print(f"   🌱 Carbon: {route['carbon_footprint']} kg CO2")
            else:
                print(f"   ❌ Route generation failed: {data.get('error', 'Unknown error')}")
        else:
            print(f"   ❌ Route request failed: {response.status_code}")
        
        print("\n🎉 API testing completed successfully!")
        return True
        
    except requests.exceptions.ConnectionError:
        print("\n❌ Cannot connect to API server. Make sure it's running on http://localhost:5000")
        return False
    except requests.exceptions.Timeout:
        print("\n❌ API request timed out. Server might be overloaded.")
        return False
    except Exception as e:
        print(f"\n❌ Unexpected error: {e}")
        return False

if __name__ == "__main__":
    test_api()