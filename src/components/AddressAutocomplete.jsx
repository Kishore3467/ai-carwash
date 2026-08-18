import React, { useState, useEffect, useRef } from 'react';
import {
  MapPin,
  X,
  Loader2,
  AlertCircle,
  CheckCircle,
  Layers,
  Building2,
  Pencil,
  ChevronRight,
} from 'lucide-react';

/*
|--------------------------------------------------------------------------
| Ideal Postcodes Configuration
|--------------------------------------------------------------------------
| .env:
| VITE_IDEAL_POSTCODES_API_KEY=ak_xxxxxxxxxxxxx
|
| Restart Vite after changing .env
|--------------------------------------------------------------------------
*/

const IDEAL_POSTCODES_API_KEY =
  import.meta.env.VITE_IDEAL_POSTCODES_API_KEY;

const IDEAL_FIND_URL =
  'https://api.ideal-postcodes.co.uk/v1/autocomplete/addresses';

const IDEAL_RESOLVE_URL =
  'https://api.ideal-postcodes.co.uk/v1/autocomplete/addresses';

const AddressAutocomplete = ({
  value,
  onChange,
  onAddressSelect,
  placeholder = 'Enter your address or postcode',
  required = false,
  showMap = true,
  mapHeight = '300px',
  latitude,
  longitude,
}) => {
  const [inputValue, setInputValue] = useState(value || '');
  const [suggestions, setSuggestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [selectedAddress, setSelectedAddress] = useState(null);
  const [error, setError] = useState(null);

  // ✅ Flat / apartment / house number — kept separate from the Ideal Postcodes
  // result so the person can add it without re-triggering a new search.
  const [unitNumber, setUnitNumber] = useState('');
  const [unitFocused, setUnitFocused] = useState(false);

  const [mapCoordinates, setMapCoordinates] = useState(
    latitude && longitude
      ? {
          lat: Number(latitude),
          lng: Number(longitude),
        }
      : null
  );

  const [mapType, setMapType] = useState('street');

  const wrapperRef = useRef(null);
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markerRef = useRef(null);
  const debounceTimer = useRef(null);
  const isMapInitialized = useRef(false);

  /*
  |--------------------------------------------------------------------------
  | Sync parent value
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    if (value !== undefined && value !== inputValue) {
      setInputValue(value || '');
    }
  }, [value]);

  /*
  |--------------------------------------------------------------------------
  | Sync external coordinates
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    if (latitude && longitude) {
      setMapCoordinates({
        lat: Number(latitude),
        lng: Number(longitude),
      });
    }
  }, [latitude, longitude]);

  /*
  |--------------------------------------------------------------------------
  | UK postcode pattern
  |--------------------------------------------------------------------------
  */

  const postcodePattern =
    /^[A-Z]{1,2}[0-9][A-Z0-9]? ?[0-9][A-Z]{2}$/i;

  /*
  |--------------------------------------------------------------------------
  | Check Ideal Postcodes API key
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    if (!IDEAL_POSTCODES_API_KEY) {
      console.error(
        '❌ VITE_IDEAL_POSTCODES_API_KEY is missing from .env'
      );
    }
  }, []);

  /*
  |--------------------------------------------------------------------------
  | Ideal Postcodes Find API
  |--------------------------------------------------------------------------
  */

  const idealFind = async (query) => {
    if (!IDEAL_POSTCODES_API_KEY) {
      throw new Error(
        'Ideal Postcodes API key is missing. Check VITE_IDEAL_POSTCODES_API_KEY.'
      );
    }

    const params = new URLSearchParams({
      api_key: IDEAL_POSTCODES_API_KEY,
      query: query || '',
      context: 'gbr',
      limit: '10',
    });

    const response = await fetch(`${IDEAL_FIND_URL}?${params.toString()}`, {
      headers: { Accept: 'application/json' },
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok || (data.code && data.code >= 4000)) {
      console.error('❌ Ideal Postcodes Find response:', data);
      throw new Error(
        data?.message ||
          `Ideal Postcodes search failed with status ${response.status}`
      );
    }

    return data?.result?.hits || [];
  };

  /*
  |--------------------------------------------------------------------------
  | Ideal Postcodes Resolve API
  |--------------------------------------------------------------------------
  */

  const idealResolve = async (id) => {
    if (!IDEAL_POSTCODES_API_KEY) {
      throw new Error(
        'Ideal Postcodes API key is missing. Check VITE_IDEAL_POSTCODES_API_KEY.'
      );
    }

    if (!id) {
      throw new Error('Ideal Postcodes address ID is missing.');
    }

    const params = new URLSearchParams({
      api_key: IDEAL_POSTCODES_API_KEY,
    });

    const response = await fetch(
      `${IDEAL_RESOLVE_URL}/${encodeURIComponent(id)}/gbr?${params.toString()}`,
      { headers: { Accept: 'application/json' } }
    );
    const data = await response.json().catch(() => ({}));

    if (!response.ok || (data.code && data.code >= 4000)) {
      console.error('❌ Ideal Postcodes Resolve response:', data);
      throw new Error(
        data?.message ||
          `Ideal Postcodes address resolve failed with status ${response.status}`
      );
    }

    return data?.result || null;
  };

  /*
  |--------------------------------------------------------------------------
  | Load Leaflet
  |--------------------------------------------------------------------------
  */

  useEffect(() => {
    if (
      showMap &&
      mapCoordinates &&
      mapContainerRef.current
    ) {
      if (!isMapInitialized.current) {
        loadMap();
      } else {
        updateMarkerPosition();
      }
    }

    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        isMapInitialized.current = false;
      }
    };
  }, [mapCoordinates, showMap, mapType]);

  const loadMap = () => {
    if (typeof window.L !== 'undefined') {
      initMap();
      return;
    }

    if (!document.querySelector('link[data-leaflet-css]')) {
      const link = document.createElement('link');

      link.rel = 'stylesheet';
      link.href =
        'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';

      link.integrity =
        'sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=';

      link.crossOrigin = '';
      link.setAttribute('data-leaflet-css', 'true');

      document.head.appendChild(link);
    }

    if (document.querySelector('script[data-leaflet-js]')) {
      return;
    }

    const script = document.createElement('script');

    script.src =
      'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';

    script.integrity =
      'sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=';

    script.crossOrigin = '';
    script.setAttribute('data-leaflet-js', 'true');

    script.onload = () => {
      initMap();
    };

    document.head.appendChild(script);
  };

  const initMap = () => {
    if (
      !mapContainerRef.current ||
      !mapCoordinates ||
      typeof window.L === 'undefined'
    ) {
      return;
    }

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
      isMapInitialized.current = false;
    }

    mapContainerRef.current.innerHTML = '';

    const { lat, lng } = mapCoordinates;
    const L = window.L;

    const map = L.map(mapContainerRef.current, {
      center: [lat, lng],
      zoom: 15,
      zoomControl: true,
    });

    const tileLayers = {
      street: L.tileLayer(
        'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png',
        {
          attribution: '© OpenStreetMap contributors',
          maxZoom: 19,
        }
      ),

      satellite: L.tileLayer(
        'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',
        {
          attribution: '© Esri',
          maxZoom: 19,
        }
      ),

      hybrid: L.tileLayer(
        'https://{s}.google.com/vt/lyrs=s,h&x={x}&y={y}&z={z}',
        {
          subdomains: ['mt0', 'mt1', 'mt2', 'mt3'],
          attribution: '© Google',
          maxZoom: 20,
        }
      ),
    };

    const currentLayer =
      mapType === 'satellite'
        ? tileLayers.satellite
        : mapType === 'hybrid'
        ? tileLayers.hybrid
        : tileLayers.street;

    currentLayer.addTo(map);

    const markerIcon = L.divIcon({
      className: 'custom-marker',

      html: `
        <div style="
          background: #2563EB;
          width: 32px;
          height: 32px;
          border-radius: 50% 50% 50% 0;
          transform: rotate(-45deg);
          border: 3px solid white;
          box-shadow: 0 4px 12px rgba(37, 99, 235, 0.4);
          display: flex;
          align-items: center;
          justify-content: center;
        ">
          <span style="
            transform: rotate(45deg);
            color: white;
            font-size: 14px;
          ">📍</span>
        </div>
      `,

      iconSize: [32, 32],
      iconAnchor: [16, 32],
      popupAnchor: [0, -32],
    });

    const marker = L.marker([lat, lng], {
      draggable: true,
      icon: markerIcon,
    }).addTo(map);

    markerRef.current = marker;

    L.circle([lat, lng], {
      radius: 50,
      color: '#2563eb',
      fillColor: '#3b82f6',
      fillOpacity: 0.1,
      weight: 2,
      dashArray: '5, 5',
    }).addTo(map);

    marker.on('dragend', function () {
      const position = marker.getLatLng();

      const newCoords = {
        lat: position.lat,
        lng: position.lng,
      };

      setMapCoordinates(newCoords);

      setSelectedAddress((previous) => {
        if (!previous) {
          return previous;
        }

        const updated = {
          ...previous,
          lat: position.lat,
          lon: position.lng,
        };

        if (onAddressSelect) {
          onAddressSelect(updated);
        }

        return updated;
      });
    });

    mapInstanceRef.current = map;
    isMapInitialized.current = true;

    setTimeout(() => {
      map.invalidateSize();
    }, 200);
  };

  const updateMarkerPosition = () => {
    if (
      !mapInstanceRef.current ||
      !markerRef.current ||
      !mapCoordinates
    ) {
      return;
    }

    const { lat, lng } = mapCoordinates;

    markerRef.current.setLatLng([lat, lng]);

    mapInstanceRef.current.panTo([lat, lng]);
  };

  /*
  |--------------------------------------------------------------------------
  | Fetch Ideal Postcodes address suggestions
  |--------------------------------------------------------------------------
  */

  const fetchAddressSuggestions = async (query) => {
    if (!query || query.trim().length < 2) {
      setSuggestions([]);
      setError(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let results = [];
      const trimmedQuery = query.trim();

      // For an exact postcode, use the dedicated postcode endpoint. It returns
      // the complete premises list, including multiple-residence / flat-level
      // addresses, with coordinates on each address record.
      if (postcodePattern.test(trimmedQuery)) {
        const params = new URLSearchParams({
          api_key: IDEAL_POSTCODES_API_KEY,
        });

        const response = await fetch(
          `https://api.ideal-postcodes.co.uk/v1/postcodes/${encodeURIComponent(
            trimmedQuery
          )}?${params.toString()}`,
          { headers: { Accept: 'application/json' } }
        );
        const data = await response.json().catch(() => ({}));

        if (!response.ok) {
          if (data?.suggestions?.length) {
            throw new Error(
              `Postcode not found. Did you mean ${data.suggestions.join(', ')}?`
            );
          }
          throw new Error(
            data?.message ||
              `Postcode lookup failed with status ${response.status}`
          );
        }

        results = (data?.result || []).map((item, index) => ({
          id: item.id || `postcode-${item.udprn || item.uprn || index}`,
          suggestion: [
            item.sub_building_name &&
            item.line_1 &&
            !item.line_1.toLowerCase().includes(
              item.sub_building_name.toLowerCase()
            )
              ? item.sub_building_name
              : '',
            item.line_1,
            item.line_2,
            item.line_3,
            item.post_town,
            item.postcode,
          ].filter(Boolean).join(', '),
          udprn: item.udprn,
          dataset: item.dataset,
          __resolved: true,
          __address: item,
        }));
      } else {
        results = await idealFind(trimmedQuery);
      }

      if (results.length > 0) {
        const formattedSuggestions = results.map((item, index) => ({
          id: item.id || `ideal-${index}`,
          type: 'Address',
          text: item.suggestion || '',
          description: '',
          highlight: item.suggestion || '',
          formatted: item.suggestion || '',
          address_line1: item.suggestion || '',
          address_line2: '',
          street: '',
          housenumber: '',
          postcode: '',
          city: '',
          state: '',
          country: 'United Kingdom',
          country_code: 'GB',
          lat: 0,
          lon: 0,
          confidence: 1,
          udprn: item.udprn || '',
          dataset: item.dataset || '',
          __resolved: Boolean(item.__resolved),
          __address: item.__address || null,
        }));

        setSuggestions(formattedSuggestions);
        setShowDropdown(true);
        setError(null);
      } else {
        setSuggestions([]);
        setError('No addresses found. Try another postcode or address.');
      }
    } catch (error) {
      console.error('❌ Ideal Postcodes Find error:', error);
      setSuggestions([]);
      setError(
        error.message || 'Unable to fetch addresses. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    const newValue = e.target.value;

    setInputValue(newValue);

    setShowDropdown(true);
    setError(null);

    if (selectedAddress) {
      setSelectedAddress(null);
      setUnitNumber('');
    }

    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    debounceTimer.current = setTimeout(() => {
      if (newValue.trim().length >= 2) {
        fetchAddressSuggestions(newValue.trim());
      } else {
        setSuggestions([]);
      }
    }, 400);

    if (onChange) {
      onChange(newValue);
    }
  };

  /*
  |--------------------------------------------------------------------------
  | Compose the final formatted string (unit number + address)
  |--------------------------------------------------------------------------
  */

  const composeFormatted = (addr, unit) => {
    if (!addr) return '';

    const line1 = unit && unit.trim()
      ? `${unit.trim()}, ${addr.address_line1 || ''}`
      : addr.address_line1 || '';

    return [line1, addr.city, addr.postcode]
      .filter(Boolean)
      .join(', ');
  };

  /*
  |--------------------------------------------------------------------------
  | Handle apartment / flat / house number change
  |--------------------------------------------------------------------------
  */

  const handleUnitNumberChange = (e) => {
    const newUnit = e.target.value;
    setUnitNumber(newUnit);

    if (!selectedAddress) return;

    // Keep the API's original address line separate from the optional
    // unit field so "Flat 2" never becomes "Flat 2, Flat 1, ...".
    const baseLine = (selectedAddress.address_line1 || '')
      .replace(/^\s*flat\s+[^,]+,?\s*/i, '')
      .replace(/^\s*apt\.?\s*[^,]+,?\s*/i, '')
      .replace(/^\s*apartment\s+[^,]+,?\s*/i, '')
      .trim();

    const updated = {
      ...selectedAddress,
      address_line1: baseLine,
      address_line2: newUnit,
      formatted: [
        newUnit.trim() ? newUnit.trim() : '',
        baseLine,
        selectedAddress.city,
        selectedAddress.postcode,
      ]
        .filter(Boolean)
        .join(', '),
    };

    setSelectedAddress(updated);

    if (onAddressSelect) {
      onAddressSelect(updated);
    }

    if (onChange) {
      onChange(updated.formatted);
    }
  };

  const handleSelectAddress = async (address) => {
    if (!address?.id) return;

    setError(null);
    setLoading(true);

    try {
      const details = address.__resolved && address.__address
        ? address.__address
        : await idealResolve(address.id);

      if (!details) {
        throw new Error(
          'No address details were returned from Ideal Postcodes.'
        );
      }

      const lat = Number(details.latitude);
      const lon = Number(details.longitude);
      const validLat = Number.isFinite(lat) ? lat : null;
      const validLon = Number.isFinite(lon) ? lon : null;

      const addressLines = [
        details.line_1,
        details.line_2,
        details.line_3,
      ].filter(Boolean);

      const city = details.post_town || '';
      const postcode = details.postcode || '';
      const county = details.county || '';
      const subBuilding = details.sub_building_name || '';
      const buildingNumber = details.building_number || '';
      const buildingName = details.building_name || '';
      const street = details.thoroughfare || '';

      let fullAddress = addressLines.join(', ');

      if (!fullAddress) {
        fullAddress = [
          subBuilding,
          buildingNumber,
          buildingName,
          street,
          city,
          county,
          postcode,
        ]
          .filter(Boolean)
          .join(', ');
      }

      const addressWithCoords = {
        id: details.id || address.id,
        formatted: fullAddress,
        address_line1: details.line_1 ||
          [subBuilding, buildingNumber, buildingName, street]
            .filter(Boolean)
            .join(' '),
        address_line2: details.line_2 || '',
        address_line3: details.line_3 || '',
        street,
        housenumber: buildingNumber,
        buildingName,
        subBuilding,
        city,
        state: county || details.district || '',
        postcode,
        country: details.country || 'United Kingdom',
        country_code: details.country_iso_2 || 'GB',
        lat: validLat,
        lon: validLon,
        latitude: validLat,
        longitude: validLon,
        confidence: 1,
        idealPostcodesId: details.id || address.id,
        dataset: details.dataset || '',
        uprn: details.uprn || '',
        udprn: details.udprn || '',
      };

      setInputValue(fullAddress);
      setUnitNumber(subBuilding || '');
      setSelectedAddress(addressWithCoords);
      setSuggestions([]);
      setShowDropdown(false);
      setError(null);

      if (validLat !== null && validLon !== null) {
        setMapCoordinates({ lat: validLat, lng: validLon });
      } else {
        setMapCoordinates(null);
      }

      if (onAddressSelect) onAddressSelect(addressWithCoords);
      if (onChange) onChange(fullAddress);
    } catch (error) {
      console.error(
        '❌ Ideal Postcodes address selection error:',
        error
      );
      setError(
        error.message ||
          'Unable to retrieve this address. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  };

  const clearInput = () => {
    setInputValue('');
    setSuggestions([]);
    setSelectedAddress(null);
    setUnitNumber('');
    setShowDropdown(false);
    setError(null);
    setMapCoordinates(null);

    if (mapInstanceRef.current) {
      mapInstanceRef.current.remove();
      mapInstanceRef.current = null;
      isMapInitialized.current = false;
    }

    if (mapContainerRef.current) {
      mapContainerRef.current.innerHTML = '';
    }

    if (onChange) {
      onChange('');
    }

    if (onAddressSelect) {
      onAddressSelect(null);
    }
  };

  const toggleMapType = () => {
    const types = ['street', 'satellite', 'hybrid'];
    const currentIndex = types.indexOf(mapType);
    const nextIndex = (currentIndex + 1) % types.length;
    setMapType(types[nextIndex]);
  };

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (
        wrapperRef.current &&
        !wrapperRef.current.contains(event.target)
      ) {
        setShowDropdown(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);

    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (debounceTimer.current) {
        clearTimeout(debounceTimer.current);
      }

      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        isMapInitialized.current = false;
      }
    };
  }, []);

  const getMapTypeLabel = () => {
    switch (mapType) {
      case 'street':
        return 'Street View';
      case 'satellite':
        return 'Satellite View';
      case 'hybrid':
        return 'Hybrid View';
      default:
        return 'Street View';
    }
  };

  /*
  |--------------------------------------------------------------------------
  | Styles
  |--------------------------------------------------------------------------
  */

  const styles = {
    wrapper: {
      position: 'relative',
      width: '100%',
      textAlign: 'left',
    },
    inputWrapper: {
      position: 'relative',
      display: 'flex',
      alignItems: 'center',
    },
    input: {
      width: '100%',
      padding: '14px 44px 14px 44px',
      border: '2px solid #E2E8F0',
      borderRadius: '12px',
      fontSize: '16px',
      transition: 'all 0.2s',
      backgroundColor: '#F8FAFC',
      color: '#0F172A',
      outline: 'none',
    },
    inputFocus: {
      border: '2px solid #2563EB',
      boxShadow: '0 0 0 3px rgba(37, 99, 235, 0.1)',
      backgroundColor: '#ffffff',
    },
    icon: {
      position: 'absolute',
      left: '14px',
      color: '#94A3B8',
      pointerEvents: 'none',
      zIndex: 2,
    },
    clearBtn: {
      position: 'absolute',
      right: '14px',
      background: 'none',
      border: 'none',
      color: '#94A3B8',
      cursor: 'pointer',
      padding: '4px',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      transition: 'background-color 0.2s',
      zIndex: 2,
    },
    loadingSpinner: {
      position: 'absolute',
      right: '14px',
      color: '#94A3B8',
      animation: 'spin 1s linear infinite',
      zIndex: 3,
    },
    dropdown: {
      position: 'absolute',
      top: 'calc(100% + 8px)',
      left: 0,
      right: 0,
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      boxShadow: '0 10px 25px rgba(0,0,0,0.15)',
      border: '1px solid #E2E8F0',
      maxHeight: '440px',
      overflowY: 'auto',
      zIndex: 10000,
      display:
        showDropdown && (suggestions.length > 0 || error)
          ? 'block'
          : 'none',
    },
    mapContainer: {
      marginTop: '12px',
      borderRadius: '12px',
      overflow: 'hidden',
      border: '2px solid #E2E8F0',
      height: mapHeight,
      position: 'relative',
      backgroundColor: '#F1F5F9',
    },
    mapControls: {
      position: 'absolute',
      top: '12px',
      right: '12px',
      zIndex: 1000,
      display: 'flex',
      flexDirection: 'column',
      gap: '8px',
    },
    mapControlBtn: {
      padding: '8px 12px',
      backgroundColor: 'rgba(255,255,255,0.95)',
      border: '1px solid #E2E8F0',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '12px',
      fontWeight: '500',
      color: '#0F172A',
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      transition: 'all 0.2s',
    },
    mapPlaceholder: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      color: '#64748B',
      gap: '8px',
    },
    errorBox: {
      padding: '14px 16px',
      display: 'flex',
      alignItems: 'flex-start',
      gap: '10px',
      color: '#DC2626',
      fontSize: '13px',
      backgroundColor: '#FEF2F2',
      borderRadius: '8px',
      margin: '8px 12px',
      lineHeight: 1.4,
    },
    noResults: {
      padding: '20px',
      textAlign: 'center',
      color: '#64748B',
      fontSize: '14px',
    },
    dragHint: {
      position: 'absolute',
      bottom: '12px',
      left: '50%',
      transform: 'translateX(-50%)',
      backgroundColor: 'rgba(255,255,255,0.9)',
      padding: '6px 14px',
      borderRadius: '20px',
      fontSize: '12px',
      color: '#475569',
      boxShadow: '0 2px 8px rgba(0,0,0,0.1)',
      zIndex: 1000,
      pointerEvents: 'none',
      whiteSpace: 'nowrap',
    },
    dragHintIcon: {
      marginRight: '4px',
    },
  };

  const getInputStyle = () => {
    const baseStyle = styles.input;

    if (showDropdown) {
      return {
        ...baseStyle,
        ...styles.inputFocus,
      };
    }

    return baseStyle;
  };

  /*
  |--------------------------------------------------------------------------
  | Render
  |--------------------------------------------------------------------------
  */

  return (
    <div ref={wrapperRef} style={styles.wrapper}>
      {/* Input */}
      <div style={styles.inputWrapper}>
        <MapPin size={20} style={styles.icon} />

        <input
          type="text"
          value={inputValue}
          onChange={handleInputChange}
          onFocus={() => {
            setShowDropdown(true);

            if (
              inputValue.trim().length >= 2 &&
              suggestions.length === 0
            ) {
              fetchAddressSuggestions(inputValue.trim());
            }
          }}
          placeholder={placeholder}
          required={required}
          autoComplete="off"
          style={getInputStyle()}
        />

        {loading && (
          <Loader2 size={20} style={styles.loadingSpinner} />
        )}

        {inputValue && !loading && (
          <button
            type="button"
            style={styles.clearBtn}
            onClick={clearInput}
            aria-label="Clear address"
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#F1F5F9';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = 'transparent';
            }}
          >
            <X size={16} />
          </button>
        )}
      </div>

      {/* Suggestions Dropdown */}
      <div style={styles.dropdown} className="gwmc-dropdown">
        {error && (
          <div style={styles.errorBox}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {!error &&
          suggestions.map((address, index) => {
            const isFinalAddress = address.type === 'Address';
            const lead =
              address.text || address.address_line1 || address.formatted;

            return (
              <div
                key={address.id || index}
                className="gwmc-suggestion-item"
                onMouseDown={(e) => e.preventDefault()}
                onClick={() => handleSelectAddress(address)}
                role="option"
                aria-selected="false"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectAddress(address);
                  }
                }}
              >
                <span className="gwmc-suggestion-line" title={address.formatted}>
                  <span className="gwmc-suggestion-lead">{lead}</span>
                  {address.description && (
                    <span className="gwmc-suggestion-desc">
                      {address.description}
                    </span>
                  )}
                </span>

                <span className="gwmc-suggestion-chevron">
                  {!isFinalAddress && <span className="gwmc-suggestion-view">View</span>}
                  <ChevronRight size={14} />
                </span>
              </div>
            );
          })}

        {!error &&
          !loading &&
          suggestions.length === 0 &&
          inputValue.trim().length >= 2 && (
            <div style={styles.noResults}>
              <MapPin size={24} color="#94A3B8" />

              <p style={{ marginTop: '8px', marginBottom: 0 }}>
                No addresses found.
              </p>

              <p
                style={{
                  fontSize: '12px',
                  color: '#94A3B8',
                  marginTop: '4px',
                  marginBottom: 0,
                }}
              >
                Try entering a full UK postcode or address.
              </p>
            </div>
          )}
      </div>

      {/* Map */}
      {showMap && mapCoordinates && (
        <div style={styles.mapContainer} ref={mapContainerRef}>
          <div style={styles.mapControls}>
            <button
              type="button"
              onClick={toggleMapType}
              style={styles.mapControlBtn}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#ffffff';
                e.currentTarget.style.boxShadow =
                  '0 4px 12px rgba(0,0,0,0.15)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor =
                  'rgba(255,255,255,0.95)';
                e.currentTarget.style.boxShadow =
                  '0 2px 8px rgba(0,0,0,0.1)';
              }}
            >
              <Layers size={16} />
              {getMapTypeLabel()}
            </button>
          </div>

          <div style={styles.dragHint}>
            <span style={styles.dragHintIcon}>📍</span>
            Drag the marker to adjust location
          </div>
        </div>
      )}

      {/* Map placeholder after selection */}
      {showMap && !mapCoordinates && selectedAddress && (
        <div style={styles.mapContainer}>
          <div style={styles.mapPlaceholder}>
            <MapPin size={32} color="#94A3B8" />
            <span>Address selected - map will appear</span>
          </div>
        </div>
      )}

      {/* Initial map placeholder */}
      {showMap && !selectedAddress && !mapCoordinates && (
        <div style={styles.mapContainer}>
          <div style={styles.mapPlaceholder}>
            <MapPin size={32} color="#94A3B8" />
            <span>Search for an address to see it on the map</span>
            <span style={{ fontSize: '12px', color: '#94A3B8' }}>
              Type your address above
            </span>
          </div>
        </div>
      )}

      {/* ✅ Selected address — redesigned into a proper confirmation card
         with a dedicated, clearly-labelled apartment/flat number field */}
      {selectedAddress && (
        <div className="gwmc-addr-card fade-in-addr">
          <div className="gwmc-addr-card-head">
            <div className="gwmc-addr-card-icon">
              <CheckCircle size={16} />
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div className="gwmc-addr-card-label">Address confirmed</div>
              <div className="gwmc-addr-card-line">
                {selectedAddress.address_line1 || selectedAddress.formatted}
              </div>
              {(selectedAddress.city || selectedAddress.postcode) && (
                <div className="gwmc-addr-card-sub">
                  {[selectedAddress.city, selectedAddress.postcode]
                    .filter(Boolean)
                    .join(' · ')}
                </div>
              )}
            </div>
            <button
              type="button"
              className="gwmc-addr-card-change"
              onClick={clearInput}
            >
              <Pencil size={12} />
              Change
            </button>
          </div>

          <div className="gwmc-unit-field">
            <label className="gwmc-unit-label" htmlFor="gwmc-unit-input">
              <Building2 size={13} />
              Flat / house number
              <span className="gwmc-unit-optional">optional</span>
            </label>
            <input
              id="gwmc-unit-input"
              type="text"
              value={unitNumber}
              onChange={handleUnitNumberChange}
              onFocus={() => setUnitFocused(true)}
              onBlur={() => setUnitFocused(false)}
              placeholder="e.g. Flat 4, Apt 12B, Unit 3"
              className={`gwmc-unit-input ${unitFocused ? 'is-focused' : ''}`}
            />
            <p className="gwmc-unit-hint">
              Helps our car wash partner find your door faster.
            </p>
          </div>
        </div>
      )}

      {/* Component CSS */}
      <style>
        {`
          @keyframes spin {
            0% { transform: rotate(0deg); }
            100% { transform: rotate(360deg); }
          }

          @keyframes gwmcAddrCardIn {
            from { opacity: 0; transform: translateY(6px); }
            to { opacity: 1; transform: translateY(0); }
          }

          .custom-marker { background: transparent; border: none; }
          .leaflet-control-layers { display: none !important; }

          .fade-in-addr { animation: gwmcAddrCardIn 0.35s ease-out; }

          /* ---------- Suggestion dropdown ---------- */

          .gwmc-dropdown {
            padding: 6px 2px 6px 14px;
            scrollbar-width: thin;
            scrollbar-color: #CBD5E1 transparent;
          }

          .gwmc-dropdown::-webkit-scrollbar {
            width: 11px;
          }
          .gwmc-dropdown::-webkit-scrollbar-track {
            background: transparent;
            margin: 6px 0;
          }
          .gwmc-dropdown::-webkit-scrollbar-thumb {
            background-color: #CBD5E1;
            border-radius: 20px;
            border: 3px solid #ffffff;
          }
          .gwmc-dropdown::-webkit-scrollbar-thumb:hover {
            background-color: #94A3B8;
          }

          .gwmc-suggestion-item {
            display: flex;
            align-items: center;
            justify-content: space-between;
            gap: 14px;
            padding: 13px 10px 13px 2px;
            margin-right: 10px;
            cursor: pointer;
            border-bottom: 1px solid #EEF2F7;
            transition: background-color 0.15s ease;
          }
          .gwmc-suggestion-item:last-child {
            border-bottom: none;
          }
          .gwmc-suggestion-item:hover,
          .gwmc-suggestion-item:focus-visible {
            background-color: #F5F9FF;
          }

          .gwmc-suggestion-line {
            flex: 1;
            min-width: 0;
            font-size: 14.5px;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }

          .gwmc-suggestion-lead {
            font-weight: 700;
            color: #101828;
          }

          .gwmc-suggestion-desc {
            color: #667085;
            font-weight: 400;
            margin-left: 4px;
          }

          .gwmc-suggestion-chevron {
            flex-shrink: 0;
            display: flex;
            align-items: center;
            gap: 4px;
            color: #98A2B3;
            font-size: 12.5px;
            font-weight: 600;
          }

          .gwmc-suggestion-view {
            color: #2563EB;
          }

          .gwmc-addr-card {
            margin-top: 10px;
            border: 1px solid #DCEAFB;
            background: linear-gradient(180deg, #F5F9FF 0%, #FFFFFF 100%);
            border-radius: 14px;
            padding: 14px 16px;
          }

          .gwmc-addr-card-head {
            display: flex;
            align-items: flex-start;
            gap: 10px;
          }

          .gwmc-addr-card-icon {
            flex-shrink: 0;
            width: 26px;
            height: 26px;
            border-radius: 50%;
            background: #2563EB;
            color: #ffffff;
            display: flex;
            align-items: center;
            justify-content: center;
            margin-top: 1px;
          }

          .gwmc-addr-card-label {
            font-size: 11px;
            font-weight: 700;
            letter-spacing: 0.03em;
            text-transform: uppercase;
            color: #2563EB;
            margin-bottom: 2px;
          }

          .gwmc-addr-card-line {
            font-size: 14px;
            font-weight: 700;
            color: #101828;
            line-height: 1.35;
            overflow-wrap: anywhere;
          }

          .gwmc-addr-card-sub {
            font-size: 12px;
            color: #667085;
            margin-top: 2px;
          }

          .gwmc-addr-card-change {
            flex-shrink: 0;
            display: flex;
            align-items: center;
            gap: 4px;
            background: #FFFFFF;
            border: 1px solid #E2E8F0;
            color: #2563EB;
            font-size: 11.5px;
            font-weight: 600;
            padding: 6px 10px;
            border-radius: 8px;
            cursor: pointer;
            transition: background-color 0.15s ease, border-color 0.15s ease;
          }

          .gwmc-addr-card-change:hover {
            background: #EFF6FF;
            border-color: #BFDBFE;
          }

          .gwmc-unit-field {
            margin-top: 12px;
            padding-top: 12px;
            border-top: 1px dashed #DCEAFB;
          }

          .gwmc-unit-label {
            display: flex;
            align-items: center;
            gap: 6px;
            font-size: 12px;
            font-weight: 700;
            color: #344054;
            margin-bottom: 6px;
          }

          .gwmc-unit-optional {
            font-size: 10.5px;
            font-weight: 600;
            color: #98A2B3;
            background: #F2F4F7;
            padding: 1px 7px;
            border-radius: 20px;
            text-transform: none;
            letter-spacing: 0;
          }

          .gwmc-unit-input {
            width: 100%;
            padding: 10px 12px;
            border: 1.5px solid #E2E8F0;
            border-radius: 9px;
            font-size: 13.5px;
            background-color: #FAFBFC;
            color: #0F172A;
            outline: none;
            transition: border-color 0.15s ease, background-color 0.15s ease, box-shadow 0.15s ease;
          }

          .gwmc-unit-input.is-focused,
          .gwmc-unit-input:focus {
            border-color: #2563EB;
            background-color: #ffffff;
            box-shadow: 0 0 0 3px rgba(37,99,235,0.1);
          }

          .gwmc-unit-hint {
            font-size: 11px;
            color: #98A2B3;
            margin: 6px 0 0;
          }
        `}
      </style>
    </div>
  );
};

export default AddressAutocomplete;