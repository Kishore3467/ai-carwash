import React, { useState, useRef, useEffect } from 'react';
import api from "../services/api";
import { MapPin, Loader2, Search, X } from 'lucide-react';

const AddressSearchWithMap = ({ 
  value, 
  onChange, 
  onSelect, 
  placeholder = 'Enter UK postcode or address...',
  showMap = true,
  mapHeight = '200px'
}) => {
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [coordinates, setCoordinates] = useState(null);
  const [error, setError] = useState(null);
  const inputRef = useRef(null);
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const debounceTimer = useRef(null);

  const styles = {
    container: {
      position: 'relative',
      width: '100%'
    },
    inputWrapper: {
      position: 'relative',
      display: 'flex',
      alignItems: 'center'
    },
    input: {
      width: '100%',
      padding: '12px 14px 12px 44px',
      fontSize: '14px',
      border: '2px solid #e5e7eb',
      borderRadius: '8px',
      outline: 'none',
      transition: 'all 0.2s',
      backgroundColor: '#ffffff',
      color: '#1f2937',
      boxSizing: 'border-box'
    },
    inputFocus: {
      borderColor: '#2563eb',
      boxShadow: '0 0 0 3px rgba(37, 99, 235, 0.1)'
    },
    inputError: {
      borderColor: '#ef4444',
      boxShadow: '0 0 0 3px rgba(239, 68, 68, 0.1)'
    },
    searchIcon: {
      position: 'absolute',
      left: '14px',
      top: '50%',
      transform: 'translateY(-50%)',
      color: '#9ca3af',
      pointerEvents: 'none'
    },
    clearButton: {
      position: 'absolute',
      right: '12px',
      top: '50%',
      transform: 'translateY(-50%)',
      background: 'none',
      border: 'none',
      cursor: 'pointer',
      color: '#9ca3af',
      padding: '4px',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center'
    },
    suggestionsList: {
      position: 'absolute',
      top: 'calc(100% + 4px)',
      left: '0',
      right: '0',
      backgroundColor: '#ffffff',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      maxHeight: '250px',
      overflowY: 'auto',
      zIndex: '1000',
      padding: '0',
      margin: '0',
      listStyle: 'none'
    },
    suggestionItem: {
      padding: '10px 14px',
      cursor: 'pointer',
      transition: 'all 0.15s',
      fontSize: '14px',
      color: '#1f2937',
      borderBottom: '1px solid #f3f4f6',
      display: 'flex',
      alignItems: 'flex-start',
      gap: '10px'
    },
    suggestionItemLast: {
      borderBottom: 'none'
    },
    suggestionIcon: {
      marginTop: '2px',
      color: '#6b7280',
      flexShrink: 0
    },
    suggestionMainText: {
      fontWeight: '500',
      fontSize: '14px'
    },
    suggestionSecondaryText: {
      fontSize: '12px',
      color: '#6b7280',
      marginTop: '2px'
    },
    mapContainer: {
      marginTop: '12px',
      borderRadius: '8px',
      overflow: 'hidden',
      border: '1px solid #e5e7eb',
      height: mapHeight,
      position: 'relative',
      backgroundColor: '#f3f4f6'
    },
    mapPlaceholder: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      color: '#6b7280',
      gap: '8px'
    },
    selectedAddressInfo: {
      marginTop: '8px',
      padding: '10px 14px',
      backgroundColor: '#f0fdf4',
      border: '1px solid #bbf7d0',
      borderRadius: '8px',
      fontSize: '13px',
      color: '#166534',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    errorMessage: {
      marginTop: '4px',
      fontSize: '12px',
      color: '#ef4444',
      display: 'flex',
      alignItems: 'center',
      gap: '4px'
    },
    loading: {
      padding: '10px 14px',
      color: '#6b7280',
      fontSize: '14px',
      textAlign: 'center',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px'
    },
    noResults: {
      padding: '10px 14px',
      color: '#6b7280',
      fontSize: '14px',
      textAlign: 'center'
    },
    postcodeBadge: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
      padding: '2px 10px',
      backgroundColor: '#dbeafe',
      color: '#1e40af',
      borderRadius: '12px',
      fontSize: '12px',
      fontWeight: '500'
    }
  };

  useEffect(() => {
    if (showMap && coordinates && mapContainerRef.current) {
      loadMap();
    }
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [coordinates, showMap]);

  const loadMap = () => {
    if (typeof window.L !== 'undefined') {
      initMap();
      return;
    }

    const link = document.createElement('link');
    link.rel = 'stylesheet';
    link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
    link.integrity = 'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';
    link.crossOrigin = '';
    document.head.appendChild(link);

    const script = document.createElement('script');
    script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
    script.integrity = 'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';
    script.crossOrigin = '';
    script.onload = initMap;
    document.head.appendChild(script);
  };

  const initMap = () => {
    if (!mapContainerRef.current || !coordinates) return;

    mapContainerRef.current.innerHTML = '';

    const { lat, lng } = coordinates;
    const L = window.L;

    const map = L.map(mapContainerRef.current, {
      center: [lat, lng],
      zoom: 15,
      zoomControl: true
    });

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '© OpenStreetMap contributors'
    }).addTo(map);

    const marker = L.marker([lat, lng], {
      draggable: true
    }).addTo(map);

    marker.on('dragend', function(e) {
      const position = marker.getLatLng();
      const newCoords = {
        lat: position.lat,
        lng: position.lng
      };
      setCoordinates(newCoords);
      if (onSelect) {
        onSelect({
          ...selectedAddress,
          coordinates: newCoords,
          latitude: newCoords.lat,
          longitude: newCoords.lng
        });
      }
    });

    L.circle([lat, lng], {
      radius: 100,
      color: '#2563eb',
      fillColor: '#3b82f6',
      fillOpacity: 0.1
    }).addTo(map);

    mapInstanceRef.current = map;

    setTimeout(() => {
      map.invalidateSize();
    }, 200);
  };

  const handleInputChange = (e) => {
    const newValue = e.target.value;
    onChange(newValue);
    setShowSuggestions(true);
    setError(null);

    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    if (newValue.length >= 2) {
      debounceTimer.current = setTimeout(() => {
        fetchSuggestions(newValue);
      }, 500);
    } else {
      setSuggestions([]);
    }
  };

  const fetchSuggestions = async (input) => {
    setIsLoading(true);
    setError(null);
    try {
      console.log('🔍 Fetching suggestions for:', input);
      
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await api.get(`${API_URL}/api/address/autocomplete`, {
        params: {
          text: input,
          limit: 10
        }
      });

      console.log('📡 API Response:', response.data);

      if (response.data.success) {
        const results = response.data.data || [];
        if (results.length === 0) {
          setError('No addresses found. Try a different search term or postcode.');
          setSuggestions([]);
        } else {
          const formattedResults = results.map(item => ({
            id: item.id || item.place_id || `addr_${Date.now()}`,
            formatted: item.formatted || item.address_line1 || '',
            address_line1: item.address_line1 || item.street || '',
            address_line2: item.address_line2 || '',
            street: item.street || item.address_line1 || '',
            housenumber: item.housenumber || '',
            postcode: item.postcode || '',
            city: item.city || item.town || '',
            state: item.state || '',
            country: item.country || 'United Kingdom',
            lat: item.lat || 0,
            lon: item.lon || 0,
            main_text: item.address_line1 || item.street || item.formatted || '',
            secondary_text: item.city ? `${item.city}${item.postcode ? `, ${item.postcode}` : ''}` : '',
            description: item.formatted || item.address_line1 || ''
          }));
          setSuggestions(formattedResults);
        }
      } else {
        setSuggestions([]);
        setError(response.data.message || 'Failed to fetch addresses');
      }
    } catch (error) {
      console.error('❌ Error fetching suggestions:', error);
      setSuggestions([]);
      setError('Failed to fetch addresses. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    const fullAddress = suggestion.formatted || suggestion.address_line1 || suggestion.main_text || suggestion.description;
    onChange(fullAddress);
    setShowSuggestions(false);
    setSuggestions([]);

    const coords = {
      lat: suggestion.lat || 51.5074,
      lng: suggestion.lon || -0.1278
    };
    
    setCoordinates(coords);
    setSelectedAddress({
      ...suggestion,
      coordinates: coords
    });

    // ✅ Pass ALL address data to parent
    if (onSelect) {
      onSelect({
        line1: suggestion.address_line1 || suggestion.street || fullAddress,
        line2: suggestion.address_line2 || '',
        street: suggestion.street || suggestion.address_line1 || '',
        town: suggestion.city || '',
        city: suggestion.city || '',
        postcode: suggestion.postcode || '',
        country: suggestion.country || 'United Kingdom',
        latitude: suggestion.lat || coords.lat,
        longitude: suggestion.lon || coords.lng,
        formatted: suggestion.formatted || fullAddress,
        coordinates: coords,
        // ✅ Additional fields for partner registration
        address_line1: suggestion.address_line1 || suggestion.street || fullAddress,
        address_line2: suggestion.address_line2 || '',
        city: suggestion.city || '',
      });
    }
  };

  const handleClear = () => {
    onChange('');
    setSuggestions([]);
    setShowSuggestions(false);
    setSelectedAddress(null);
    setCoordinates(null);
    setError(null);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
    }
    if (mapContainerRef.current) {
      mapContainerRef.current.innerHTML = '';
    }
    if (inputRef.current) {
      inputRef.current.focus();
    }
  };

  const handleBlur = () => {
    setTimeout(() => {
      setShowSuggestions(false);
    }, 200);
  };

  const handleFocus = () => {
    if (value.length >= 2 && suggestions.length > 0) {
      setShowSuggestions(true);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      setShowSuggestions(false);
      if (suggestions.length > 0) {
        handleSuggestionClick(suggestions[0]);
      }
    }
    if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  const inputStyles = {
    width: '100%',
    padding: '12px 14px 12px 44px',
    fontSize: '14px',
    border: '2px solid',
    borderColor: error ? '#ef4444' : (document.activeElement === inputRef.current ? '#2563eb' : '#e5e7eb'),
    borderRadius: '8px',
    outline: 'none',
    transition: 'all 0.2s',
    backgroundColor: '#ffffff',
    color: '#1f2937',
    boxSizing: 'border-box',
    ...(document.activeElement === inputRef.current && {
      boxShadow: '0 0 0 3px rgba(37, 99, 235, 0.1)'
    }),
    ...(error && {
      boxShadow: '0 0 0 3px rgba(239, 68, 68, 0.1)'
    })
  };

  const isPostcode = value && /^[A-Z]{1,2}[0-9][A-Z0-9]? ?[0-9][A-Z]{2}$/i.test(value.trim());

  return (
    <div style={styles.container}>
      <div style={styles.inputWrapper}>
        <MapPin size={18} style={styles.searchIcon} />
        <input
          ref={inputRef}
          type="text"
          value={value}
          onChange={handleInputChange}
          onFocus={handleFocus}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          placeholder={placeholder}
          style={inputStyles}
          aria-label="Search address"
          autoComplete="off"
        />
        {value && (
          <button
            type="button"
            onClick={handleClear}
            style={styles.clearButton}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f3f4f6'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
          >
            <X size={16} />
          </button>
        )}
      </div>

      {isPostcode && (
        <div style={{ marginTop: '4px' }}>
          <span style={styles.postcodeBadge}>
            <Search size={12} /> UK Postcode detected
          </span>
        </div>
      )}

      {error && (
        <div style={styles.errorMessage}>
          <span>⚠️</span> {error}
        </div>
      )}

      {showSuggestions && (
        <ul style={styles.suggestionsList}>
          {isLoading ? (
            <li style={styles.loading}>
              <Loader2 size={16} style={{ animation: 'spin 1s linear infinite' }} />
              Loading suggestions...
            </li>
          ) : suggestions.length === 0 && value.length >= 2 ? (
            <li style={styles.noResults}>No addresses found</li>
          ) : (
            suggestions.map((suggestion, index) => (
              <li
                key={suggestion.id || index}
                style={{
                  ...styles.suggestionItem,
                  ...(index === suggestions.length - 1 ? styles.suggestionItemLast : {})
                }}
                onClick={() => handleSuggestionClick(suggestion)}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = '#eff6ff';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = '#ffffff';
                }}
              >
                <MapPin size={16} style={styles.suggestionIcon} />
                <div>
                  <div style={styles.suggestionMainText}>
                    {suggestion.main_text || suggestion.formatted || suggestion.address_line1}
                  </div>
                  {suggestion.secondary_text && (
                    <div style={styles.suggestionSecondaryText}>
                      {suggestion.secondary_text}
                    </div>
                  )}
                </div>
              </li>
            ))
          )}
        </ul>
      )}

      {showMap && coordinates && (
        <div style={styles.mapContainer} ref={mapContainerRef}>
          {/* Map rendered by Leaflet */}
        </div>
      )}

      {showMap && !coordinates && selectedAddress && (
        <div style={styles.mapPlaceholder}>
          <MapPin size={32} />
          <span>Address selected - map will appear</span>
        </div>
      )}

      {selectedAddress && (
        <div style={styles.selectedAddressInfo}>
          <MapPin size={16} />
          <span>
            <strong>Selected:</strong> {selectedAddress.formatted || selectedAddress.address_line1}
            {selectedAddress.postcode && ` (${selectedAddress.postcode})`}
          </span>
        </div>
      )}

      <style>
        {`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
};

export default AddressSearchWithMap;