#!/usr/bin/env python3
"""
Flask API for AirSentinel Location Services
Provides REST endpoints for location and routing services
"""

from flask import Flask, jsonify, request
from flask_cors import CORS
import json
import logging
from typing import Dict, List
from dataclasses import asdict

from location_service import LocationService, Location, RouteInfo, RoutePoint

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

# Initialize Flask app
app = Flask(__name__)
CORS(app)  # Enable CORS for frontend integration

# Initialize location service
location_service = LocationService()

@app.route('/api/health', methods=['GET'])
def health_check():
    """Health check endpoint"""
    return jsonify({
        "status": "healthy",
        "service": "AirSentinel Location API",
        "version": "1.0.0"
    })

@app.route('/api/geocode', methods=['GET'])
def geocode():
    """Geocode an address to coordinates"""
    address = request.args.get('address')
    if not address:
        return jsonify({"error": "Address parameter is required"}), 400
    
    try:
        location = location_service.geocode_address(address)
        if location:
            return jsonify({
                "success": True,
                "location": asdict(location)
            })
        else:
            return jsonify({
                "success": False,
                "error": "Address not found"
            }), 404
    except Exception as e:
        logger.error(f"Geocoding error: {e}")
        return jsonify({"error": "Geocoding service error"}), 500

@app.route('/api/reverse-geocode', methods=['GET'])
def reverse_geocode():
    """Reverse geocode coordinates to address"""
    try:
        lat = float(request.args.get('lat', 0))
        lng = float(request.args.get('lng', 0))
    except (TypeError, ValueError):
        return jsonify({"error": "Valid lat and lng parameters are required"}), 400
    
    try:
        location = location_service.reverse_geocode(lat, lng)
        if location:
            return jsonify({
                "success": True,
                "location": asdict(location)
            })
        else:
            return jsonify({
                "success": False,
                "error": "Location not found"
            }), 404
    except Exception as e:
        logger.error(f"Reverse geocoding error: {e}")
        return jsonify({"error": "Reverse geocoding service error"}), 500

@app.route('/api/campus/landmarks', methods=['GET'])
def get_campus_landmarks():
    """Get all campus landmarks"""
    try:
        landmarks = location_service.get_campus_landmarks()
        landmarks_dict = {key: asdict(landmark) for key, landmark in landmarks.items()}
        
        return jsonify({
            "success": True,
            "landmarks": landmarks_dict,
            "count": len(landmarks_dict)
        })
    except Exception as e:
        logger.error(f"Error getting landmarks: {e}")
        return jsonify({"error": "Failed to get landmarks"}), 500

@app.route('/api/campus/info', methods=['GET'])
def get_campus_info():
    """Get IIT Roorkee campus information"""
    try:
        campus = location_service.iit_roorkee
        return jsonify({
            "success": True,
            "campus": asdict(campus),
            "landmarks_count": len(location_service.get_campus_landmarks())
        })
    except Exception as e:
        logger.error(f"Error getting campus info: {e}")
        return jsonify({"error": "Failed to get campus info"}), 500

@app.route('/api/area-info', methods=['GET'])
def get_area_info():
    """Get detailed information about a specific area"""
    try:
        lat = float(request.args.get('lat', 0))
        lng = float(request.args.get('lng', 0))
    except (TypeError, ValueError):
        return jsonify({"error": "Valid lat and lng parameters are required"}), 400
    
    try:
        area_info = location_service.get_area_info(lat, lng)
        return jsonify({
            "success": True,
            "area_info": area_info
        })
    except Exception as e:
        logger.error(f"Error getting area info: {e}")
        return jsonify({"error": "Failed to get area information"}), 500

@app.route('/api/route/optimal', methods=['POST'])
def generate_optimal_route():
    """Generate optimal route through waypoints"""
    try:
        data = request.get_json()
        if not data or 'waypoints' not in data:
            return jsonify({"error": "Waypoints are required"}), 400
        
        waypoints = data['waypoints']
        if len(waypoints) < 2:
            return jsonify({"error": "At least 2 waypoints are required"}), 400
        
        # Convert waypoints to tuples
        waypoint_tuples = []
        for wp in waypoints:
            if 'lat' not in wp or 'lng' not in wp:
                return jsonify({"error": "Each waypoint must have lat and lng"}), 400
            waypoint_tuples.append((float(wp['lat']), float(wp['lng'])))
        
        route_info = location_service.generate_optimal_route(waypoint_tuples)
        
        return jsonify({
            "success": True,
            "route": {
                "distance_km": route_info.distance_km,
                "duration_minutes": route_info.duration_minutes,
                "efficiency_score": route_info.efficiency_score,
                "carbon_footprint": route_info.carbon_footprint,
                "waypoints": [asdict(wp) for wp in route_info.waypoints]
            }
        })
    except Exception as e:
        logger.error(f"Error generating route: {e}")
        return jsonify({"error": "Failed to generate route"}), 500

@app.route('/api/route/distance', methods=['GET'])
def calculate_distance():
    """Calculate distance between two points"""
    try:
        lat1 = float(request.args.get('lat1', 0))
        lng1 = float(request.args.get('lng1', 0))
        lat2 = float(request.args.get('lat2', 0))
        lng2 = float(request.args.get('lng2', 0))
    except (TypeError, ValueError):
        return jsonify({"error": "Valid lat1, lng1, lat2, lng2 parameters are required"}), 400
    
    try:
        distance = location_service.calculate_distance((lat1, lng1), (lat2, lng2))
        return jsonify({
            "success": True,
            "distance_km": round(distance, 3),
            "distance_m": round(distance * 1000, 1)
        })
    except Exception as e:
        logger.error(f"Error calculating distance: {e}")
        return jsonify({"error": "Failed to calculate distance"}), 500

@app.route('/api/drone/simulate-path', methods=['POST'])
def simulate_drone_path():
    """Simulate a drone flight path"""
    try:
        data = request.get_json()
        if not data:
            return jsonify({"error": "Request body is required"}), 400
        
        center_lat = float(data.get('center_lat', 29.8660))
        center_lng = float(data.get('center_lng', 77.8946))
        radius_km = float(data.get('radius_km', 0.2))
        num_points = int(data.get('num_points', 20))
        
        if num_points > 100:
            return jsonify({"error": "Maximum 100 points allowed"}), 400
        
        path = location_service.simulate_drone_path(center_lat, center_lng, radius_km, num_points)
        
        return jsonify({
            "success": True,
            "path": {
                "center": {"lat": center_lat, "lng": center_lng},
                "radius_km": radius_km,
                "points": [asdict(point) for point in path],
                "total_points": len(path)
            }
        })
    except Exception as e:
        logger.error(f"Error simulating drone path: {e}")
        return jsonify({"error": "Failed to simulate drone path"}), 500

@app.route('/api/campus/check-bounds', methods=['GET'])
def check_campus_bounds():
    """Check if coordinates are within campus bounds"""
    try:
        lat = float(request.args.get('lat', 0))
        lng = float(request.args.get('lng', 0))
        buffer_km = float(request.args.get('buffer_km', 0.5))
    except (TypeError, ValueError):
        return jsonify({"error": "Valid lat and lng parameters are required"}), 400
    
    try:
        is_within = location_service.is_within_campus(lat, lng, buffer_km)
        campus_distance = location_service.calculate_distance(
            (lat, lng),
            (location_service.iit_roorkee.latitude, location_service.iit_roorkee.longitude)
        )
        
        return jsonify({
            "success": True,
            "within_campus": is_within,
            "campus_distance_km": round(campus_distance, 3),
            "buffer_km": buffer_km
        })
    except Exception as e:
        logger.error(f"Error checking campus bounds: {e}")
        return jsonify({"error": "Failed to check campus bounds"}), 500

@app.route('/api/landmarks/nearest', methods=['GET'])
def find_nearest_landmark():
    """Find nearest campus landmark to given coordinates"""
    try:
        lat = float(request.args.get('lat', 0))
        lng = float(request.args.get('lng', 0))
    except (TypeError, ValueError):
        return jsonify({"error": "Valid lat and lng parameters are required"}), 400
    
    try:
        key, landmark, distance = location_service.find_nearest_landmark(lat, lng)
        
        return jsonify({
            "success": True,
            "nearest_landmark": {
                "key": key,
                "landmark": asdict(landmark) if landmark else None,
                "distance_km": round(distance, 3)
            }
        })
    except Exception as e:
        logger.error(f"Error finding nearest landmark: {e}")
        return jsonify({"error": "Failed to find nearest landmark"}), 500

@app.errorhandler(404)
def not_found(error):
    """Handle 404 errors"""
    return jsonify({"error": "Endpoint not found"}), 404

@app.errorhandler(500)
def internal_error(error):
    """Handle 500 errors"""
    return jsonify({"error": "Internal server error"}), 500

if __name__ == '__main__':
    print("🚀 Starting AirSentinel Location API Server")
    print("📍 Available endpoints:")
    print("   GET  /api/health - Health check")
    print("   GET  /api/geocode?address=<address> - Geocode address")
    print("   GET  /api/reverse-geocode?lat=<lat>&lng=<lng> - Reverse geocode")
    print("   GET  /api/campus/landmarks - Get campus landmarks")
    print("   GET  /api/campus/info - Get campus information")
    print("   GET  /api/area-info?lat=<lat>&lng=<lng> - Get area information")
    print("   POST /api/route/optimal - Generate optimal route")
    print("   GET  /api/route/distance - Calculate distance between points")
    print("   POST /api/drone/simulate-path - Simulate drone path")
    print("   GET  /api/campus/check-bounds - Check campus bounds")
    print("   GET  /api/landmarks/nearest - Find nearest landmark")
    print("\n🌐 Server running on http://localhost:5000")
    
    app.run(debug=True, host='0.0.0.0', port=5000)