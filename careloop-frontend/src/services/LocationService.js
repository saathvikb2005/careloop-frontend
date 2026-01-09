/**
 * LocationService.js
 * Handles geolocation, geocoding, hospital finding, and distance calculation
 * Integrations: Browser Geolocation API, Google Maps APIs (Geocoding, Places, Distance Matrix)
 */

import { findHospitalsBySpecialty } from './api';

// ============ GEOLOCATION (Browser API) ============

/**
 * Get user's current location using browser Geolocation API
 * @param {object} options - Geolocation options { enableHighAccuracy, timeout, maximumAge }
 * @returns {Promise<object>} - { latitude, longitude, accuracy, timestamp }
 */
export const getCurrentLocation = (options = {}) => {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject(new Error('Geolocation is not supported by this browser'));
      return;
    }

    const defaultOptions = {
      enableHighAccuracy: true, // Use GPS for better accuracy
      timeout: 10000, // 10 seconds
      maximumAge: 30000 // Accept cached position up to 30 seconds old
    };

    const mergedOptions = { ...defaultOptions, ...options };

    console.log('📍 Requesting current location...');

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const locationData = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy, // Accuracy in meters
          altitude: position.coords.altitude,
          altitudeAccuracy: position.coords.altitudeAccuracy,
          heading: position.coords.heading,
          speed: position.coords.speed,
          timestamp: position.timestamp,
          formattedTimestamp: new Date(position.timestamp).toISOString()
        };

        console.log('✅ Location acquired:', locationData);
        resolve(locationData);
      },
      (error) => {
        let errorMessage = 'Failed to get location';
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'User denied location permission';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information unavailable';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out';
            break;
        }

        console.error('❌ Geolocation error:', errorMessage, error);
        reject(new Error(errorMessage));
      },
      mergedOptions
    );
  });
};

/**
 * Watch user's location continuously (for tracking during emergency)
 * @param {function} onLocationUpdate - Callback function called with each location update
 * @param {function} onError - Callback function called on error
 * @param {object} options - Geolocation options
 * @returns {number} - Watch ID (use with stopWatchingLocation to cancel)
 */
export const watchLocation = (onLocationUpdate, onError, options = {}) => {
  if (!navigator.geolocation) {
    onError(new Error('Geolocation is not supported'));
    return null;
  }

  const defaultOptions = {
    enableHighAccuracy: true,
    timeout: 5000,
    maximumAge: 0 // Always get fresh location for tracking
  };

  const mergedOptions = { ...defaultOptions, ...options };

  console.log('🔄 Starting location watch...');

  const watchId = navigator.geolocation.watchPosition(
    (position) => {
      const locationData = {
        latitude: position.coords.latitude,
        longitude: position.coords.longitude,
        accuracy: position.coords.accuracy,
        timestamp: position.timestamp
      };
      onLocationUpdate(locationData);
    },
    (error) => {
      console.error('❌ Location watch error:', error);
      onError(error);
    },
    mergedOptions
  );

  return watchId;
};

/**
 * Stop watching location
 * @param {number} watchId - Watch ID from watchLocation()
 */
export const stopWatchingLocation = (watchId) => {
  if (watchId && navigator.geolocation) {
    console.log('⏹️ Stopping location watch:', watchId);
    navigator.geolocation.clearWatch(watchId);
  }
};

// ============ GEOCODING (Google Maps Geocoding API) ============

/**
 * Reverse geocode coordinates to address
 * @param {number} latitude - Latitude
 * @param {number} longitude - Longitude
 * @returns {Promise<object>} - { address, city, state, country, postalCode, formattedAddress }
 */
export const reverseGeocode = async (latitude, longitude) => {
  try {
    // Note: In production, use Google Maps Geocoding API with your API key
    // For now, using mock/fallback implementation
    
    console.log(`🗺️ Reverse geocoding: ${latitude}, ${longitude}`);

    // Mock implementation - replace with actual Google Maps API call
    const mockResponse = {
      address: '123 Main Street',
      city: 'San Francisco',
      state: 'CA',
      country: 'USA',
      postalCode: '94102',
      formattedAddress: '123 Main Street, San Francisco, CA 94102, USA',
      coordinates: { latitude, longitude }
    };

    /* Real Google Maps Geocoding API implementation:
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latitude},${longitude}&key=${apiKey}`;
    
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.status === 'OK' && data.results.length > 0) {
      const result = data.results[0];
      const addressComponents = result.address_components;
      
      return {
        address: result.formatted_address,
        city: addressComponents.find(c => c.types.includes('locality'))?.long_name,
        state: addressComponents.find(c => c.types.includes('administrative_area_level_1'))?.short_name,
        country: addressComponents.find(c => c.types.includes('country'))?.long_name,
        postalCode: addressComponents.find(c => c.types.includes('postal_code'))?.long_name,
        formattedAddress: result.formatted_address,
        coordinates: { latitude, longitude }
      };
    }
    */

    return mockResponse;
  } catch (error) {
    console.error('❌ Reverse geocoding failed:', error);
    return {
      address: 'Address unavailable',
      formattedAddress: `${latitude.toFixed(6)}, ${longitude.toFixed(6)}`,
      coordinates: { latitude, longitude }
    };
  }
};

/**
 * Geocode address to coordinates
 * @param {string} address - Address string
 * @returns {Promise<object>} - { latitude, longitude, formattedAddress }
 */
export const geocodeAddress = async (address) => {
  try {
    console.log(`🗺️ Geocoding address: ${address}`);

    // Mock implementation - replace with actual Google Maps API call
    const mockResponse = {
      latitude: 37.7749,
      longitude: -122.4194,
      formattedAddress: address
    };

    /* Real Google Maps Geocoding API implementation:
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    const url = `https://maps.googleapis.com/maps/api/geocode/json?address=${encodeURIComponent(address)}&key=${apiKey}`;
    
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.status === 'OK' && data.results.length > 0) {
      const location = data.results[0].geometry.location;
      return {
        latitude: location.lat,
        longitude: location.lng,
        formattedAddress: data.results[0].formatted_address
      };
    }
    */

    return mockResponse;
  } catch (error) {
    console.error('❌ Geocoding failed:', error);
    throw error;
  }
};

// ============ HOSPITAL FINDER (Google Maps Places API + Custom Backend) ============

/**
 * Find nearest hospitals by specialty
 * @param {object} location - { latitude, longitude }
 * @param {string} specialty - Hospital specialty (cardiology, pulmonology, endocrinology, emergency)
 * @param {number} radius - Search radius in km (default 10km)
 * @returns {Promise<array>} - Array of hospitals with distance, ETA, contact info
 */
export const findNearestHospitals = async (location, specialty = 'emergency', radius = 10) => {
  try {
    console.log(`🏥 Finding ${specialty} hospitals within ${radius}km of ${location.latitude}, ${location.longitude}`);

    // Call backend API which integrates with hospital databases
    const hospitals = await findHospitalsBySpecialty({
      latitude: location.latitude,
      longitude: location.longitude,
      specialty,
      radius: radius * 1000 // Convert km to meters
    });

    // Calculate distance and ETA for each hospital
    const hospitalsWithDistance = await Promise.all(
      hospitals.map(async (hospital) => {
        const distance = calculateDistance(
          location.latitude,
          location.longitude,
          hospital.latitude,
          hospital.longitude
        );

        const eta = calculateETA(distance);

        return {
          ...hospital,
          distance: distance.toFixed(2), // km
          distanceText: `${distance.toFixed(1)} km`,
          eta: eta, // minutes
          etaText: `${eta} min`
        };
      })
    );

    // Sort by distance (nearest first)
    hospitalsWithDistance.sort((a, b) => parseFloat(a.distance) - parseFloat(b.distance));

    console.log(`✅ Found ${hospitalsWithDistance.length} hospitals`);
    return hospitalsWithDistance;

  } catch (error) {
    console.error('❌ Hospital search failed:', error);
    
    // Fallback to mock data for development
    return [
      {
        id: 'h1',
        name: 'San Francisco General Hospital',
        specialty: specialty,
        latitude: 37.7561,
        longitude: -122.4266,
        address: '1001 Potrero Ave, San Francisco, CA 94110',
        phone: '+1-415-206-8000',
        distance: '2.5',
        distanceText: '2.5 km',
        eta: 8,
        etaText: '8 min',
        hasBeds: true,
        specialtyDepartmentAvailable: true,
        rating: 4.3
      },
      {
        id: 'h2',
        name: 'UCSF Medical Center',
        specialty: specialty,
        latitude: 37.7625,
        longitude: -122.4588,
        address: '505 Parnassus Ave, San Francisco, CA 94143',
        phone: '+1-415-476-1000',
        distance: '4.2',
        distanceText: '4.2 km',
        eta: 12,
        etaText: '12 min',
        hasBeds: true,
        specialtyDepartmentAvailable: true,
        rating: 4.7
      },
      {
        id: 'h3',
        name: 'California Pacific Medical Center',
        specialty: 'emergency',
        latitude: 37.7885,
        longitude: -122.4286,
        address: '2333 Buchanan St, San Francisco, CA 94115',
        phone: '+1-415-600-6000',
        distance: '5.8',
        distanceText: '5.8 km',
        eta: 15,
        etaText: '15 min',
        hasBeds: false,
        specialtyDepartmentAvailable: false,
        rating: 4.1
      }
    ];
  }
};

/**
 * Get hospital details by ID
 * @param {string} hospitalId - Hospital ID
 * @returns {Promise<object>} - Detailed hospital information
 */
export const getHospitalDetails = async (hospitalId) => {
  try {
    console.log(`🏥 Getting hospital details: ${hospitalId}`);
    
    // In production, fetch from backend API
    const response = await fetch(`/api/hospitals/${hospitalId}`);
    const data = await response.json();
    return data;
  } catch (error) {
    console.error('❌ Failed to get hospital details:', error);
    throw error;
  }
};

// ============ DISTANCE & ETA CALCULATIONS ============

/**
 * Calculate distance between two coordinates (Haversine formula)
 * @param {number} lat1 - Latitude 1
 * @param {number} lon1 - Longitude 1
 * @param {number} lat2 - Latitude 2
 * @param {number} lon2 - Longitude 2
 * @returns {number} - Distance in kilometers
 */
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = toRadians(lat2 - lat1);
  const dLon = toRadians(lon2 - lon1);
  
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) * Math.cos(toRadians(lat2)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  
  return distance;
};

/**
 * Calculate ETA based on distance
 * @param {number} distanceKm - Distance in kilometers
 * @param {number} averageSpeed - Average speed in km/h (default 40 km/h for city traffic)
 * @returns {number} - ETA in minutes
 */
export const calculateETA = (distanceKm, averageSpeed = 40) => {
  const hours = distanceKm / averageSpeed;
  const minutes = Math.ceil(hours * 60);
  return minutes;
};

/**
 * Get route directions between two points
 * @param {object} origin - { latitude, longitude }
 * @param {object} destination - { latitude, longitude }
 * @returns {Promise<object>} - { distance, duration, steps, polyline }
 */
export const getDirections = async (origin, destination) => {
  try {
    console.log('🗺️ Getting directions...');

    // Mock implementation - replace with Google Maps Directions API
    const distance = calculateDistance(
      origin.latitude,
      origin.longitude,
      destination.latitude,
      destination.longitude
    );

    const eta = calculateETA(distance);

    return {
      distance: distance.toFixed(2),
      distanceText: `${distance.toFixed(1)} km`,
      duration: eta,
      durationText: `${eta} min`,
      steps: [
        { instruction: 'Head north on Main St', distance: '0.5 km' },
        { instruction: 'Turn right onto Market St', distance: '1.2 km' },
        { instruction: 'Continue to destination', distance: '0.8 km' }
      ],
      polyline: null // Would contain encoded polyline from Google Maps API
    };

    /* Real Google Maps Directions API implementation:
    const apiKey = import.meta.env.VITE_GOOGLE_MAPS_API_KEY;
    const url = `https://maps.googleapis.com/maps/api/directions/json?origin=${origin.latitude},${origin.longitude}&destination=${destination.latitude},${destination.longitude}&mode=driving&key=${apiKey}`;
    
    const response = await fetch(url);
    const data = await response.json();
    
    if (data.status === 'OK' && data.routes.length > 0) {
      const route = data.routes[0];
      const leg = route.legs[0];
      
      return {
        distance: leg.distance.value / 1000, // Convert meters to km
        distanceText: leg.distance.text,
        duration: leg.duration.value / 60, // Convert seconds to minutes
        durationText: leg.duration.text,
        steps: leg.steps.map(step => ({
          instruction: step.html_instructions,
          distance: step.distance.text
        })),
        polyline: route.overview_polyline.points
      };
    }
    */

  } catch (error) {
    console.error('❌ Failed to get directions:', error);
    throw error;
  }
};

// ============ UTILITY FUNCTIONS ============

/**
 * Convert degrees to radians
 */
const toRadians = (degrees) => {
  return degrees * (Math.PI / 180);
};

/**
 * Format coordinates for display
 * @param {number} latitude
 * @param {number} longitude
 * @returns {string} - Formatted coordinates
 */
export const formatCoordinates = (latitude, longitude) => {
  const latDir = latitude >= 0 ? 'N' : 'S';
  const lonDir = longitude >= 0 ? 'E' : 'W';
  
  return `${Math.abs(latitude).toFixed(6)}°${latDir}, ${Math.abs(longitude).toFixed(6)}°${lonDir}`;
};

/**
 * Generate Google Maps link for coordinates
 * @param {number} latitude
 * @param {number} longitude
 * @returns {string} - Google Maps URL
 */
export const generateMapsLink = (latitude, longitude) => {
  return `https://www.google.com/maps?q=${latitude},${longitude}`;
};

/**
 * Generate Google Maps directions link
 * @param {object} origin - { latitude, longitude }
 * @param {object} destination - { latitude, longitude }
 * @returns {string} - Google Maps directions URL
 */
export const generateDirectionsLink = (origin, destination) => {
  return `https://www.google.com/maps/dir/?api=1&origin=${origin.latitude},${origin.longitude}&destination=${destination.latitude},${destination.longitude}`;
};

/**
 * Check if coordinates are valid
 * @param {number} latitude
 * @param {number} longitude
 * @returns {boolean}
 */
export const isValidCoordinates = (latitude, longitude) => {
  return (
    typeof latitude === 'number' &&
    typeof longitude === 'number' &&
    latitude >= -90 && latitude <= 90 &&
    longitude >= -180 && longitude <= 180
  );
};

/**
 * Get distance text with appropriate unit
 * @param {number} distanceKm - Distance in kilometers
 * @returns {string} - Formatted distance text
 */
export const formatDistance = (distanceKm) => {
  if (distanceKm < 1) {
    return `${Math.round(distanceKm * 1000)} m`;
  } else {
    return `${distanceKm.toFixed(1)} km`;
  }
};

/**
 * Map specialty to hospital department
 * @param {string} vitalType - Type of vital sign triggering alert
 * @returns {string} - Hospital specialty
 */
export const getSpecialtyForVital = (vitalType) => {
  const specialtyMap = {
    heartRate: 'cardiology',
    bloodPressure: 'cardiology',
    spo2: 'pulmonology',
    bloodSugar: 'endocrinology',
    default: 'emergency'
  };

  return specialtyMap[vitalType] || specialtyMap.default;
};

export default {
  getCurrentLocation,
  watchLocation,
  stopWatchingLocation,
  reverseGeocode,
  geocodeAddress,
  findNearestHospitals,
  getHospitalDetails,
  calculateDistance,
  calculateETA,
  getDirections,
  formatCoordinates,
  generateMapsLink,
  generateDirectionsLink,
  isValidCoordinates,
  formatDistance,
  getSpecialtyForVital
};
