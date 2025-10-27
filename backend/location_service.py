#!/usr/bin/env python3
"""
Location Service using geopy for AirSentinel
Provides geocoding, reverse geocoding, and routing services
"""

import json
import logging
from typing import Dict, List, Optional, Tuple
from dataclasses import dataclass, asdict
from datetime import datetime

from geopy.geocoders import Nominatim
from geopy.distance import geodesic
from geopy.exc import GeocoderTimedOut, GeocoderServiceError
import requests

# Configure logging
logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@dataclass
class Location:
    """Location data structure"""
    latitude: float
    longitude: float
    address: Optional[str] = None
    name: Optional[str] = None
    type: Optional[str] = None

@dataclass
class RoutePoint:
    """Route point with additional metadata"""
    latitude: float
    longitude: float
    timestamp: Optional[str] = None
    altitude: Optional[float] = None
    speed: Optional[float] = None

@dataclass
class RouteInfo:
    """Route information"""
    distance_km: float
    duration_minutes: float
    waypoints: List[RoutePoint]
    efficiency_score: float
    carbon_footprint: float

class LocationService:
    """Location service using geopy and OpenStreetMap"""
    
    def __init__(self, user_agent: str = "AirSentinel/1.0"):
        self.geolocator = Nominatim(user_agent=user_agent)
        self.iit_roorkee = Location(
            latitude=29.8660,
            longitude=77.8946,
            address="Indian Institute of Technology Roorkee, Roorkee, Uttarakhand, India",
            name="IIT Roorkee",
            type="university"
        )
        
        # Define campus landmarks
        self.campus_landmarks = {
            "main_building": Location(29.8670, 77.8950, "Main Building", "Main Building", "academic"),
            "library": Location(29.8655, 77.8940, "Central Library", "Central Library", "library"),
            "hostel_area": Location(29.8645, 77.8935, "Hostel Area", "Student Hostels", "residential"),
            "sports_complex": Location(29.8680, 77.8960, "Sports Complex", "Sports Complex", "sports"),
            "admin_block": Location(29.8665, 77.8945, "Administrative Block", "Admin Block", "administrative"),
            "canteen": Location(29.8650, 77.8942, "Student Canteen", "Main Canteen", "dining"),
            "gate_1": Location(29.8640, 77.8930, "Main Gate", "Campus Main Gate", "entrance"),
            "research_park": Location(29.8685, 77.8965, "Research Park", "Technology Park", "research")
        }
    
    def geocode_address(self, address: str) -> Optional[Location]:
        """Convert address to coordinates"""
        try:
            location = self.geolocator.geocode(address, timeout=10)
            if location:
                return Location(
                    latitude=location.latitude,
                    longitude=location.longitude,
                    address=location.address,
                    name=address
                )
            return None
        except (GeocoderTimedOut, GeocoderServiceError) as e:
            logger.error(f"Geocoding error for '{address}': {e}")
            return None
    
    def reverse_geocode(self, latitude: float, longitude: float) -> Optional[Location]:
        """Convert coordinates to address"""
        try:
            location = self.geolocator.reverse(f"{latitude}, {longitude}", timeout=10)
            if location:
                return Location(
                    latitude=latitude,
                    longitude=longitude,
                    address=location.address,
                    name=self._extract_place_name(location.address)
                )
            return None
        except (GeocoderTimedOut, GeocoderServiceError) as e:
            logger.error(f"Reverse geocoding error for ({latitude}, {longitude}): {e}")
            return None
    
    def _extract_place_name(self, address: str) -> str:
        """Extract meaningful place name from full address"""
        if not address:
            return "Unknown Location"
        
        # Split address and take the first meaningful part
        parts = address.split(',')
        for part in parts:
            part = part.strip()
            if part and not part.isdigit():
                return part
        
        return "Unknown Location"
    
    def calculate_distance(self, point1: Tuple[float, float], point2: Tuple[float, float]) -> float:
        """Calculate distance between two points in kilometers"""
        return geodesic(point1, point2).kilometers
    
    def get_campus_landmarks(self) -> Dict[str, Location]:
        """Get all campus landmarks"""
        return self.campus_landmarks
    
    def find_nearest_landmark(self, latitude: float, longitude: float) -> Tuple[str, Location, float]:
        """Find nearest campus landmark to given coordinates"""
        min_distance = float('inf')
        nearest_landmark = None
        nearest_key = None
        
        current_point = (latitude, longitude)
        
        for key, landmark in self.campus_landmarks.items():
            landmark_point = (landmark.latitude, landmark.longitude)
            distance = self.calculate_distance(current_point, landmark_point)
            
            if distance < min_distance:
                min_distance = distance
                nearest_landmark = landmark
                nearest_key = key
        
        return nearest_key, nearest_landmark, min_distance
    
    def is_within_campus(self, latitude: float, longitude: float, buffer_km: float = 0.5) -> bool:
        """Check if coordinates are within campus boundaries"""
        campus_center = (self.iit_roorkee.latitude, self.iit_roorkee.longitude)
        current_point = (latitude, longitude)
        distance = self.calculate_distance(campus_center, current_point)
        
        return distance <= buffer_km
    
    def generate_optimal_route(self, waypoints: List[Tuple[float, float]]) -> RouteInfo:
        """Generate optimal route through waypoints"""
        if len(waypoints) < 2:
            raise ValueError("At least 2 waypoints required")
        
        total_distance = 0.0
        route_points = []
        
        # Calculate distances between consecutive waypoints
        for i in range(len(waypoints) - 1):
            current = waypoints[i]
            next_point = waypoints[i + 1]
            
            distance = self.calculate_distance(current, next_point)
            total_distance += distance
            
            route_points.append(RoutePoint(
                latitude=current[0],
                longitude=current[1],
                timestamp=datetime.now().isoformat()
            ))
        
        # Add final waypoint
        route_points.append(RoutePoint(
            latitude=waypoints[-1][0],
            longitude=waypoints[-1][1],
            timestamp=datetime.now().isoformat()
        ))
        
        # Estimate duration (assuming average drone speed of 10 km/h)
        avg_speed_kmh = 10.0
        duration_hours = total_distance / avg_speed_kmh
        duration_minutes = duration_hours * 60
        
        # Calculate efficiency score (simplified)
        # Higher score for shorter, more direct routes
        direct_distance = self.calculate_distance(waypoints[0], waypoints[-1])
        efficiency_score = (direct_distance / total_distance) * 100 if total_distance > 0 else 100
        
        # Estimate carbon footprint (kg CO2 per km for electric drone)
        carbon_per_km = 0.05  # Very low for electric drones
        carbon_footprint = total_distance * carbon_per_km
        
        return RouteInfo(
            distance_km=round(total_distance, 3),
            duration_minutes=round(duration_minutes, 1),
            waypoints=route_points,
            efficiency_score=round(efficiency_score, 1),
            carbon_footprint=round(carbon_footprint, 4)
        )
    
    def get_area_info(self, latitude: float, longitude: float) -> Dict:
        """Get detailed information about an area"""
        location_info = self.reverse_geocode(latitude, longitude)
        nearest_key, nearest_landmark, distance = self.find_nearest_landmark(latitude, longitude)
        is_on_campus = self.is_within_campus(latitude, longitude)
        
        return {
            "coordinates": {"latitude": latitude, "longitude": longitude},
            "address": location_info.address if location_info else "Unknown",
            "place_name": location_info.name if location_info else "Unknown Location",
            "nearest_landmark": {
                "key": nearest_key,
                "name": nearest_landmark.name if nearest_landmark else "Unknown",
                "distance_km": round(distance, 3)
            },
            "on_campus": is_on_campus,
            "campus_distance_km": round(
                self.calculate_distance(
                    (latitude, longitude),
                    (self.iit_roorkee.latitude, self.iit_roorkee.longitude)
                ), 3
            )
        }
    
    def simulate_drone_path(self, center_lat: float, center_lng: float, 
                          radius_km: float = 0.2, num_points: int = 20) -> List[RoutePoint]:
        """Simulate a circular drone path around a center point"""
        import math
        
        points = []
        for i in range(num_points):
            angle = (2 * math.pi * i) / num_points
            
            # Convert km to degrees (approximate)
            lat_offset = (radius_km / 111.0) * math.cos(angle)
            lng_offset = (radius_km / (111.0 * math.cos(math.radians(center_lat)))) * math.sin(angle)
            
            point_lat = center_lat + lat_offset
            point_lng = center_lng + lng_offset
            
            points.append(RoutePoint(
                latitude=point_lat,
                longitude=point_lng,
                timestamp=datetime.now().isoformat(),
                altitude=50.0 + (i * 2),  # Varying altitude
                speed=8.0 + (i % 3)  # Varying speed
            ))
        
        return points

def main():
    """Test the location service"""
    service = LocationService()
    
    print("🗺️ AirSentinel Location Service Test")
    print("=" * 50)
    
    # Test geocoding
    print("\n1. Testing Geocoding:")
    location = service.geocode_address("IIT Roorkee")
    if location:
        print(f"   Address: {location.address}")
        print(f"   Coordinates: {location.latitude}, {location.longitude}")
    
    # Test reverse geocoding
    print("\n2. Testing Reverse Geocoding:")
    reverse_loc = service.reverse_geocode(29.8660, 77.8946)
    if reverse_loc:
        print(f"   Location: {reverse_loc.name}")
        print(f"   Address: {reverse_loc.address}")
    
    # Test campus landmarks
    print("\n3. Campus Landmarks:")
    landmarks = service.get_campus_landmarks()
    for key, landmark in landmarks.items():
        print(f"   {landmark.name}: ({landmark.latitude}, {landmark.longitude})")
    
    # Test area info
    print("\n4. Area Information:")
    area_info = service.get_area_info(29.8670, 77.8950)
    print(f"   Place: {area_info['place_name']}")
    print(f"   On Campus: {area_info['on_campus']}")
    print(f"   Nearest Landmark: {area_info['nearest_landmark']['name']} ({area_info['nearest_landmark']['distance_km']} km)")
    
    # Test route generation
    print("\n5. Route Generation:")
    waypoints = [
        (29.8660, 77.8946),  # IIT Roorkee center
        (29.8670, 77.8950),  # Main building
        (29.8655, 77.8940),  # Library
        (29.8645, 77.8935)   # Hostel area
    ]
    
    route = service.generate_optimal_route(waypoints)
    print(f"   Distance: {route.distance_km} km")
    print(f"   Duration: {route.duration_minutes} minutes")
    print(f"   Efficiency: {route.efficiency_score}%")
    print(f"   Carbon Footprint: {route.carbon_footprint} kg CO2")
    
    # Test drone path simulation
    print("\n6. Drone Path Simulation:")
    path = service.simulate_drone_path(29.8660, 77.8946, 0.1, 8)
    print(f"   Generated {len(path)} waypoints")
    for i, point in enumerate(path[:3]):  # Show first 3 points
        print(f"   Point {i+1}: ({point.latitude:.4f}, {point.longitude:.4f}) Alt: {point.altitude}m")

if __name__ == "__main__":
    main()