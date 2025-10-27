#!/usr/bin/env python3
"""
Simple server runner for AirSentinel Location API
"""

if __name__ == "__main__":
    print("🚀 Starting AirSentinel Location API Server")
    print("🌐 Server will be available at: http://localhost:5000")
    print("📍 API endpoints at: http://localhost:5000/api/")
    print("🛑 Press Ctrl+C to stop the server")
    print("-" * 50)
    
    try:
        from location_api import app
        app.run(debug=True, host='0.0.0.0', port=5000)
    except KeyboardInterrupt:
        print("\n🛑 Server stopped")
    except Exception as e:
        print(f"❌ Error: {e}")