#!/usr/bin/env python3
"""
Startup script for AirSentinel Location API Server
"""

import os
import sys
import time
import subprocess
from pathlib import Path

def check_dependencies():
    """Check if all required packages are installed"""
    required_packages = ['flask', 'flask_cors', 'geopy', 'requests']
    missing_packages = []
    
    for package in required_packages:
        try:
            __import__(package)
        except ImportError:
            missing_packages.append(package)
    
    if missing_packages:
        print(f"❌ Missing packages: {', '.join(missing_packages)}")
        print("📦 Installing missing packages...")
        
        try:
            subprocess.check_call([sys.executable, '-m', 'pip', 'install'] + missing_packages)
            print("✅ Packages installed successfully!")
        except subprocess.CalledProcessError:
            print("❌ Failed to install packages. Please install manually:")
            print(f"   pip install {' '.join(missing_packages)}")
            return False
    
    return True

def start_server():
    """Start the location API server"""
    print("🚀 Starting AirSentinel Location API Server")
    print("=" * 60)
    
    # Check dependencies
    if not check_dependencies():
        return False
    
    # Check if location_api.py exists
    if not Path('location_api.py').exists():
        print("❌ location_api.py not found in current directory")
        return False
    
    # Check if location_service.py exists
    if not Path('location_service.py').exists():
        print("❌ location_service.py not found in current directory")
        return False
    
    print("\n📋 Server Configuration:")
    print("   🌐 Host: 0.0.0.0 (all interfaces)")
    print("   🔌 Port: 5000")
    print("   🐛 Debug: Enabled")
    print("   📍 Base URL: http://localhost:5000/api")
    
    print("\n📡 Available Endpoints:")
    endpoints = [
        "GET  /api/health - Health check",
        "GET  /api/geocode?address=<address> - Geocode address",
        "GET  /api/reverse-geocode?lat=<lat>&lng=<lng> - Reverse geocode",
        "GET  /api/campus/landmarks - Get campus landmarks",
        "GET  /api/campus/info - Get campus information",
        "GET  /api/area-info?lat=<lat>&lng=<lng> - Get area information",
        "POST /api/route/optimal - Generate optimal route",
        "GET  /api/route/distance - Calculate distance between points",
        "POST /api/drone/simulate-path - Simulate drone path",
        "GET  /api/campus/check-bounds - Check campus bounds",
        "GET  /api/landmarks/nearest - Find nearest landmark"
    ]
    
    for endpoint in endpoints:
        print(f"   {endpoint}")
    
    print("\n🔧 Usage Instructions:")
    print("   1. Keep this terminal open while the server is running")
    print("   2. Test the API using: python test_api.py (in another terminal)")
    print("   3. Access health check: http://localhost:5000/api/health")
    print("   4. Press Ctrl+C to stop the server")
    
    print("\n" + "=" * 60)
    print("🌟 Server starting in 3 seconds...")
    
    for i in range(3, 0, -1):
        print(f"   {i}...")
        time.sleep(1)
    
    print("\n🚀 Starting Flask server...")
    
    try:
        # Import and run the Flask app
        from location_api import app
        app.run(debug=True, host='0.0.0.0', port=5000)
    except KeyboardInterrupt:
        print("\n\n🛑 Server stopped by user")
        return True
    except Exception as e:
        print(f"\n❌ Server error: {e}")
        return False

if __name__ == "__main__":
    success = start_server()
    if success:
        print("👋 Goodbye!")
    else:
        print("❌ Server failed to start properly")
        sys.exit(1)