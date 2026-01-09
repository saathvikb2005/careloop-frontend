import { useState, useEffect } from "react";
import { Phone, MapPin, Navigation, Hospital } from "lucide-react";
import "./Ambulance.css";

const GEOAPIFY_API_KEY = "8833789e68a84699b7b7a211095a2d19";

export default function AmbulanceHelp() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [suggestions, setSuggestions] = useState([]);
  const [hospitals, setHospitals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [gettingLocation, setGettingLocation] = useState(false);

  // 📍 Get current device location
  const getCurrentLocation = () => {
    setGettingLocation(true);
    setLocationError(null);

    if (!navigator.geolocation) {
      setLocationError("Geolocation is not supported by this browser.");
      setGettingLocation(false);
      return;
    }

    const options = {
      enableHighAccuracy: true,
      timeout: 10000,
      maximumAge: 60000 // Cache location for 1 minute
    };

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const location = {
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        };
        setCurrentLocation(location);
        setGettingLocation(false);
        
        // Automatically fetch hospitals near current location
        fetchHospitals(location.latitude, location.longitude);
        
        // Get address for current location
        reverseGeocode(location.latitude, location.longitude);
      },
      (error) => {
        let errorMessage;
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = "Location access denied by user. Please enable location in your browser settings.";
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = "Location information is unavailable. Please check your GPS settings.";
            break;
          case error.TIMEOUT:
            errorMessage = "Location request timed out. Please try again.";
            break;
          default:
            errorMessage = "An unknown error occurred while retrieving location.";
            break;
        }
        setLocationError(errorMessage);
        setGettingLocation(false);
      },
      options
    );
  };

  // 🗺️ Reverse geocode to get address from coordinates
  const reverseGeocode = async (lat, lon) => {
    try {
      const response = await fetch(
        `https://api.geoapify.com/v1/geocode/reverse?lat=${lat}&lon=${lon}&apiKey=${GEOAPIFY_API_KEY}`
      );
      const data = await response.json();
      
      if (data.features && data.features.length > 0) {
        const address = data.features[0].properties.formatted;
        setQuery(address);
      }
    } catch (error) {
      console.error("Reverse geocoding failed:", error);
    }
  };

  // 🔍 Fetch autocomplete suggestions
  const fetchSuggestions = async (text) => {
    setQuery(text);
    if (text.length < 3) {
      setSuggestions([]);
      return;
    }
    
    try {
      const res = await fetch(
        `https://api.geoapify.com/v1/geocode/autocomplete?text=${encodeURIComponent(
          text
        )}&limit=5&filter=countrycode:in&apiKey=${GEOAPIFY_API_KEY}`
      );
      const data = await res.json();
      setSuggestions(data.features || []);
    } catch (err) {
      console.error("Autocomplete failed:", err);
      setSuggestions([]);
    }
  };

  // 🏥 Fetch hospitals near location
  const fetchHospitals = async (lat, lon) => {
    setLoading(true);
    setHospitals([]);
    setSuggestions([]);

    // Search in a wider radius for hospitals
    const bbox = `${lat - 0.05},${lon - 0.05},${lat + 0.05},${lon + 0.05}`;
    const queryStr = `
      [out:json][timeout:25];
      (
        node["amenity"="hospital"](${lat - 0.05},${lon - 0.05},${lat + 0.05},${lon + 0.05});
        way["amenity"="hospital"](${lat - 0.05},${lon - 0.05},${lat + 0.05},${lon + 0.05});
        relation["amenity"="hospital"](${lat - 0.05},${lon - 0.05},${lat + 0.05},${lon + 0.05});
        node["healthcare"="hospital"](${lat - 0.05},${lon - 0.05},${lat + 0.05},${lon + 0.05});
      );
      out center tags;
    `;

    try {
      const res = await fetch("https://overpass-api.de/api/interpreter", {
        method: "POST",
        headers: {
          'Content-Type': 'text/plain'
        },
        body: queryStr,
      });
      
      if (!res.ok) {
        throw new Error(`HTTP error! status: ${res.status}`);
      }
      
      const data = await res.json();

      const hospitalList = [];
      
      // Process hospitals from OpenStreetMap data
      data.elements?.forEach(element => {
        const tags = element.tags || {};
        const name = tags.name || tags['name:en'] || 'Unnamed Hospital';
        
        // Skip if no name
        if (!name || name === 'Unnamed Hospital') return;
        
        // Try to get phone number from various fields
        let rawPhone = tags.phone || 
                      tags['contact:phone'] || 
                      tags['phone:mobile'] ||
                      tags['contact:mobile'] ||
                      tags.telephone;
        
        // Get coordinates
        let hospitalLat, hospitalLon;
        if (element.lat && element.lon) {
          hospitalLat = element.lat;
          hospitalLon = element.lon;
        } else if (element.center) {
          hospitalLat = element.center.lat;
          hospitalLon = element.center.lon;
        } else {
          return; // Skip if no coordinates
        }
        
        // Calculate distance
        const distance = calculateDistance(lat, lon, hospitalLat, hospitalLon);
        
        // Format phone number
        let formattedPhone = formatIndianPhoneNumber(rawPhone);
        
        // If no phone number found, provide emergency numbers
        if (!formattedPhone) {
          formattedPhone = "108"; // Indian ambulance emergency number
        }
        
        const hospital = {
          name: name,
          phone: formattedPhone,
          rawPhone: rawPhone,
          distance: distance.toFixed(1),
          address: tags.addr || tags['addr:full'] || 'Address not available',
          latitude: hospitalLat,
          longitude: hospitalLon,
          emergency: tags.emergency === 'yes',
          hasPhone: !!rawPhone
        };
        
        hospitalList.push(hospital);
      });

      // Sort by distance and prioritize hospitals with phone numbers
      const sortedHospitals = hospitalList
        .sort((a, b) => {
          // First sort by having phone numbers
          if (a.hasPhone && !b.hasPhone) return -1;
          if (!a.hasPhone && b.hasPhone) return 1;
          // Then by distance
          return parseFloat(a.distance) - parseFloat(b.distance);
        })
        .slice(0, 10); // Limit to 10 closest hospitals

      // Add some default emergency hospitals if no hospitals found
      if (sortedHospitals.length === 0) {
        sortedHospitals.push(
          {
            name: "Emergency Services - Ambulance",
            phone: "108",
            distance: "0.0",
            address: "National Emergency Number",
            emergency: true,
            hasPhone: true,
            isEmergencyService: true
          },
          {
            name: "Emergency Services - Police",
            phone: "100",
            distance: "0.0",
            address: "National Emergency Number",
            emergency: true,
            hasPhone: true,
            isEmergencyService: true
          },
          {
            name: "Emergency Services - Fire",
            phone: "101",
            distance: "0.0",
            address: "National Emergency Number",
            emergency: true,
            hasPhone: true,
            isEmergencyService: true
          }
        );
      }

      setHospitals(sortedHospitals);
    } catch (err) {
      console.error("Hospital fetch failed:", err);
      // Provide emergency fallback numbers
      setHospitals([
        {
          name: "Emergency Ambulance",
          phone: "108",
          distance: "0.0",
          address: "National Emergency Ambulance Service",
          emergency: true,
          hasPhone: true,
          isEmergencyService: true
        },
        {
          name: "Medical Emergency Helpline",
          phone: "102",
          distance: "0.0",
          address: "National Health Helpline",
          emergency: true,
          hasPhone: true,
          isEmergencyService: true
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // 📱 Format Indian phone numbers
  const formatIndianPhoneNumber = (rawPhone) => {
    if (!rawPhone) return null;
    
    // Clean the phone number
    let phone = rawPhone.toString().replace(/[^\d+]/g, '');
    
    // Handle multiple phone numbers separated by common delimiters
    phone = phone.split(/[,;/|]/)[0].trim();
    
    if (!phone) return null;
    
    // Remove leading + or 0
    if (phone.startsWith('+')) {
      phone = phone.substring(1);
    }
    if (phone.startsWith('91') && phone.length > 10) {
      phone = phone.substring(2);
    }
    if (phone.startsWith('0')) {
      phone = phone.substring(1);
    }
    
    // Validate Indian mobile number (should be 10 digits)
    if (phone.length === 10 && /^[6-9]\d{9}$/.test(phone)) {
      return `+91 ${phone}`;
    }
    
    // If it's a landline or other format, just add +91
    if (phone.length >= 7 && phone.length <= 11) {
      return `+91 ${phone}`;
    }
    
    return null;
  };

  // 📏 Calculate distance between two points
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Radius of the Earth in kilometers
    const dLat = deg2rad(lat2 - lat1);
    const dLon = deg2rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(deg2rad(lat1)) * Math.cos(deg2rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    return R * c; // Distance in kilometers
  };

  const deg2rad = (deg) => {
    return deg * (Math.PI / 180);
  };

  // 📞 Make phone call with validation
  const makePhoneCall = (phoneNumber, hospitalName) => {
    if (!phoneNumber) {
      alert("Phone number not available for this hospital.");
      return;
    }

    // Confirm before making call
    const confirmation = confirm(
      `Do you want to call ${hospitalName}?\nPhone: ${phoneNumber}\n\nThis will open your phone's dialer.`
    );
    
    if (confirmation) {
      // Clean phone number for tel: link
      const cleanPhone = phoneNumber.replace(/[^\d+]/g, '');
      window.location.href = `tel:${cleanPhone}`;
    }
  };

  // Auto-get location when component opens
  useEffect(() => {
    if (isOpen && !currentLocation) {
      getCurrentLocation();
    }
  }, [isOpen]);

  return (
    <>
      {/* 🚑 Floating Button */}
      <button 
        className="ambulance-fab" 
        onClick={() => setIsOpen(true)}
        title="Emergency Ambulance Help"
      >
        🚑
      </button>

      {/* Overlay + Widget */}
      {isOpen && (
        <div className="ambulance-overlay">
          <div className="ambulance-widget">
            <div className="ambulance-header">
              <h2>🚑 Emergency Ambulance</h2>
              <button 
                className="close-btn" 
                onClick={() => setIsOpen(false)}
                title="Close"
              >
                ✖
              </button>
            </div>

            {/* Location Controls */}
            <div className="location-controls">
              <button 
                className={`location-btn ${gettingLocation ? 'loading' : ''}`}
                onClick={getCurrentLocation}
                disabled={gettingLocation}
                title="Get my current location"
              >
                {gettingLocation ? (
                  <>⏳ Getting Location...</>
                ) : (
                  <>📍 Use My Location</>
                )}
              </button>
              
              {currentLocation && (
                <p className="current-location">
                  📍 Location found (±{currentLocation.accuracy?.toFixed(0)}m accuracy)
                </p>
              )}
              
              {locationError && (
                <p className="location-error">
                  ⚠️ {locationError}
                </p>
              )}
            </div>

            {/* Search Bar */}
            <div className="search-container">
              <input
                type="text"
                value={query}
                onChange={(e) => fetchSuggestions(e.target.value)}
                placeholder="Enter your location or use current location"
                className="search-bar"
              />
              <MapPin className="search-icon" size={20} />
            </div>

            {/* Suggestions Dropdown */}
            {suggestions.length > 0 && (
              <ul className="dropdown">
                {suggestions.map((s, i) => (
                  <li
                    key={i}
                    onClick={() => {
                      setQuery(s.properties.formatted);
                      fetchHospitals(s.properties.lat, s.properties.lon);
                    }}
                    className="suggestion-item"
                  >
                    <MapPin size={16} />
                    <span>{s.properties.formatted}</span>
                  </li>
                ))}
              </ul>
            )}

            {/* Loading State */}
            {loading && (
              <div className="loading-container">
                <p className="loading">🔍 Searching for nearby hospitals...</p>
              </div>
            )}

            {/* Hospitals List */}
            {hospitals.length > 0 && (
              <div className="hospitals-container">
                <h3 className="hospitals-title">
                  <Hospital size={20} />
                  Nearby Hospitals & Emergency Services
                </h3>
                <ul className="hospital-list">
                  {hospitals.map((h, i) => (
                    <li key={i} className={`hospital-card ${h.emergency ? 'emergency' : ''} ${h.isEmergencyService ? 'emergency-service' : ''}`}>
                      <div className="hospital-info">
                        <p className="hospital-name">
                          {h.isEmergencyService && '🚨 '}
                          {h.emergency && !h.isEmergencyService && '⚡ '}
                          <strong>{h.name}</strong>
                        </p>
                        <p className="hospital-phone">
                          📞 {h.phone}
                          {!h.hasPhone && ' (Emergency Helpline)'}
                        </p>
                        <p className="hospital-distance">
                          📏 {h.distance} km away
                        </p>
                        {h.address && h.address !== 'Address not available' && (
                          <p className="hospital-address">
                            📍 {h.address}
                          </p>
                        )}
                      </div>
                      <button
                        onClick={() => makePhoneCall(h.phone, h.name)}
                        className={`call-btn ${h.emergency ? 'emergency-call' : ''}`}
                        title={`Call ${h.name}`}
                      >
                        <Phone size={16} />
                        Call
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* No Results */}
            {!loading && hospitals.length === 0 && query.length >= 3 && (
              <div className="no-results">
                <p>❌ No hospitals found nearby.</p>
                <p>📞 For immediate emergency:</p>
                <div className="emergency-numbers">
                  <button 
                    onClick={() => makePhoneCall("108", "Ambulance Emergency")}
                    className="emergency-btn"
                  >
                    🚑 Call Ambulance (108)
                  </button>
                  <button 
                    onClick={() => makePhoneCall("102", "Medical Helpline")}
                    className="emergency-btn"
                  >
                    🏥 Medical Helpline (102)
                  </button>
                </div>
              </div>
            )}

            {/* Instructions */}
            <div className="instructions">
              <p className="instruction-text">
                💡 <strong>Tip:</strong> Use "My Location" for fastest results, or type your area name manually.
              </p>
            </div>
          </div>
        </div>
      )}
    </>
  );
}