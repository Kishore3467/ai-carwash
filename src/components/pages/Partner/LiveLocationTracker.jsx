import React, { useState, useEffect, useRef, useContext } from 'react';
import { io } from 'socket.io-client';
import { AuthContext } from '../../../context/AuthContext';
import { MapContainer, TileLayer, Marker, Popup, Polyline, Circle } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Navigation,
  MapPin,
  Target,
  Wifi,
  WifiOff,
  Loader2,
  CheckCircle,
  Clock,
  AlertCircle,
  Play,
  Pause,
  StopCircle
} from 'lucide-react';

// Fix Leaflet default icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

// Custom car icon
const carIcon = new L.Icon({
  iconUrl: 'https://cdn.jsdelivr.net/npm/leaflet-car-icon@1.0.0/dist/car-icon.png',
  iconSize: [40, 40],
  iconAnchor: [20, 20],
  popupAnchor: [0, -20]
});

// Custom destination icon
const destinationIcon = new L.Icon({
  iconUrl: 'https://cdn.jsdelivr.net/npm/leaflet-car-icon@1.0.0/dist/destination-icon.png',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32]
});

const LiveLocationTracker = ({ bookingId, destinationAddress, destinationCoords, onStatusChange }) => {
  const { user } = useContext(AuthContext);
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [currentLocation, setCurrentLocation] = useState(null);
  const [route, setRoute] = useState([]);
  const [status, setStatus] = useState('en-route');
  const [isTracking, setIsTracking] = useState(false);
  const [error, setError] = useState(null);
  const [distance, setDistance] = useState(null);
  const [duration, setDuration] = useState(null);
  const watchIdRef = useRef(null);
  const mapRef = useRef(null);
  const locationHistoryRef = useRef([]);

  // Status options
  const statusOptions = [
    { value: 'en-route', label: 'En Route', icon: <Navigation size={16} />, color: '#2563EB' },
    { value: 'arrived', label: 'Arrived', icon: <MapPin size={16} />, color: '#10B981' },
    { value: 'washing', label: 'Washing', icon: <Clock size={16} />, color: '#D97706' },
    { value: 'completed', label: 'Completed', icon: <CheckCircle size={16} />, color: '#059669' }
  ];

  // Initialize Socket.IO connection
  useEffect(() => {
    if (!bookingId || !user) return;

    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
    const newSocket = io(socketUrl, {
      withCredentials: true,
      transports: ['websocket']
    });

    setSocket(newSocket);

    // Socket event handlers
    newSocket.on('connect', () => {
      console.log('✅ Connected to tracking server');
      setIsConnected(true);
      setError(null);
      
      // Join as partner
      newSocket.emit('partner-join', {
        partnerId: user.id,
        bookingId: bookingId
      });
    });

    newSocket.on('disconnect', () => {
      console.log('❌ Disconnected from tracking server');
      setIsConnected(false);
    });

    newSocket.on('connect_error', (err) => {
      console.error('Connection error:', err);
      setError('Failed to connect to tracking server');
      setIsConnected(false);
    });

    // Cleanup on unmount
    return () => {
      if (watchIdRef.current) {
        navigator.geolocation.clearWatch(watchIdRef.current);
      }
      newSocket.disconnect();
    };
  }, [bookingId, user]);

  // Start tracking location
  const startTracking = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      return;
    }

    setIsTracking(true);
    setError(null);

    // Get initial position
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const location = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          speed: pos.coords.speed || 0,
          heading: pos.coords.heading || 0,
          accuracy: pos.coords.accuracy
        };
        updateLocation(location);
      },
      (err) => {
        console.error('Geolocation error:', err);
        setError('Unable to get your location. Please enable GPS.');
        setIsTracking(false);
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );

    // Watch position continuously
    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const location = {
          lat: pos.coords.latitude,
          lng: pos.coords.longitude,
          speed: pos.coords.speed || 0,
          heading: pos.coords.heading || 0,
          accuracy: pos.coords.accuracy
        };
        updateLocation(location);
      },
      (err) => {
        console.error('Watch position error:', err);
        setError('Lost GPS signal. Please check your location settings.');
      },
      { enableHighAccuracy: true, timeout: 5000, maximumAge: 10000 }
    );
  };

  // Update location via socket
  const updateLocation = (location) => {
    setCurrentLocation(location);
    
    // Add to history
    locationHistoryRef.current.push(location);
    if (locationHistoryRef.current.length > 100) {
      locationHistoryRef.current.shift();
    }

    // Update route
    setRoute(locationHistoryRef.current.map(loc => [loc.lat, loc.lng]));

    // Calculate distance to destination if available
    if (destinationCoords) {
      const dist = calculateDistance(
        location.lat, location.lng,
        destinationCoords.lat, destinationCoords.lng
      );
      setDistance(dist);
    }

    // Send to server via socket
    if (socket && isConnected) {
      socket.emit('update-location', {
        partnerId: user.id,
        bookingId: bookingId,
        location: location
      });
    }
  };

  // Stop tracking
  const stopTracking = () => {
    if (watchIdRef.current) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
    setIsTracking(false);
  };

  // Update status
  const updateStatus = (newStatus) => {
    setStatus(newStatus);
    
    if (socket && isConnected) {
      socket.emit('update-status', {
        partnerId: user.id,
        bookingId: bookingId,
        status: newStatus
      });
    }

    // Notify parent
    if (onStatusChange) {
      onStatusChange(newStatus);
    }

    // If completed, stop tracking
    if (newStatus === 'completed') {
      stopTracking();
    }
  };

  // Calculate distance between two points (Haversine formula)
  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in km
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  // Format distance
  const formatDistance = (dist) => {
    if (!dist) return '--';
    if (dist < 1) return `${Math.round(dist * 1000)} m`;
    return `${dist.toFixed(1)} km`;
  };

  // Get status color
  const getStatusColor = (status) => {
    const option = statusOptions.find(opt => opt.value === status);
    return option?.color || '#64748B';
  };

  // Render map
  const renderMap = () => {
    const center = currentLocation 
      ? [currentLocation.lat, currentLocation.lng]
      : destinationCoords 
        ? [destinationCoords.lat, destinationCoords.lng]
        : [51.505, -0.09];

    return (
      <MapContainer
        center={center}
        zoom={14}
        style={{ height: '400px', width: '100%', borderRadius: '12px' }}
        ref={mapRef}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        {/* Current location marker */}
        {currentLocation && (
          <>
            <Marker 
              position={[currentLocation.lat, currentLocation.lng]}
              icon={carIcon}
            >
              <Popup>
                <div style={{ textAlign: 'center' }}>
                  <strong>📍 Your Location</strong>
                  <br />
                  <span style={{ fontSize: '12px', color: '#64748B' }}>
                    Lat: {currentLocation.lat.toFixed(6)}
                    <br />
                    Lng: {currentLocation.lng.toFixed(6)}
                  </span>
                  {distance !== null && (
                    <>
                      <br />
                      <span style={{ fontWeight: '600', color: '#2563EB' }}>
                        {formatDistance(distance)} from destination
                      </span>
                    </>
                  )}
                </div>
              </Popup>
            </Marker>
            
            {/* Accuracy circle */}
            {currentLocation.accuracy && (
              <Circle
                center={[currentLocation.lat, currentLocation.lng]}
                radius={currentLocation.accuracy}
                fillColor="#2563EB"
                fillOpacity={0.1}
                color="#2563EB"
                weight={1}
              />
            )}
          </>
        )}

        {/* Destination marker */}
        {destinationCoords && (
          <Marker 
            position={[destinationCoords.lat, destinationCoords.lng]}
            icon={destinationIcon}
          >
            <Popup>
              <div>
                <strong>📍 Destination</strong>
                <br />
                <span style={{ fontSize: '12px', color: '#64748B' }}>
                  {destinationAddress || 'Customer Location'}
                </span>
              </div>
            </Popup>
          </Marker>
        )}

        {/* Route polyline */}
        {route.length > 1 && (
          <Polyline
            positions={route}
            color="#2563EB"
            weight={4}
            opacity={0.7}
            dashArray="5, 10"
          />
        )}
      </MapContainer>
    );
  };

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerLeft}>
          <Navigation size={24} color="#2563EB" />
          <h3 style={styles.title}>Live Location Tracker</h3>
        </div>
        <div style={styles.statusBadge}>
          {isConnected ? (
            <span style={styles.onlineBadge}>
              <Wifi size={14} /> Connected
            </span>
          ) : (
            <span style={styles.offlineBadge}>
              <WifiOff size={14} /> Offline
            </span>
          )}
        </div>
      </div>

      {/* Map */}
      <div style={styles.mapContainer}>
        {renderMap()}
      </div>

      {/* Controls */}
      <div style={styles.controls}>
        <div style={styles.controlGroup}>
          <button
            onClick={isTracking ? stopTracking : startTracking}
            style={{
              ...styles.controlBtn,
              ...(isTracking ? styles.stopBtn : styles.startBtn)
            }}
            disabled={!isConnected}
          >
            {isTracking ? (
              <>
                <Pause size={18} /> Stop Tracking
              </>
            ) : (
              <>
                <Play size={18} /> Start Tracking
              </>
            )}
          </button>
        </div>

        <div style={styles.statusGroup}>
          <label style={styles.label}>Status:</label>
          <select
            value={status}
            onChange={(e) => updateStatus(e.target.value)}
            style={{
              ...styles.statusSelect,
              borderColor: getStatusColor(status)
            }}
            disabled={!isTracking}
          >
            {statusOptions.map(opt => (
              <option key={opt.value} value={opt.value}>
                {opt.label}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Info Panel */}
      <div style={styles.infoPanel}>
        <div style={styles.infoGrid}>
          <div style={styles.infoItem}>
            <span style={styles.infoLabel}>Status</span>
            <span style={{ ...styles.infoValue, color: getStatusColor(status) }}>
              {statusOptions.find(opt => opt.value === status)?.icon}
              {statusOptions.find(opt => opt.value === status)?.label}
            </span>
          </div>
          <div style={styles.infoItem}>
            <span style={styles.infoLabel}>Distance to Customer</span>
            <span style={styles.infoValue}>
              {formatDistance(distance)}
            </span>
          </div>
          <div style={styles.infoItem}>
            <span style={styles.infoLabel}>Location Updates</span>
            <span style={styles.infoValue}>
              {locationHistoryRef.current.length}
            </span>
          </div>
          <div style={styles.infoItem}>
            <span style={styles.infoLabel}>Accuracy</span>
            <span style={styles.infoValue}>
              {currentLocation?.accuracy ? `${Math.round(currentLocation.accuracy)}m` : '--'}
            </span>
          </div>
        </div>
      </div>

      {/* Destination Info */}
      {destinationAddress && (
        <div style={styles.destinationBox}>
          <MapPin size={16} color="#64748B" />
          <span style={styles.destinationText}>
            <strong>Destination:</strong> {destinationAddress}
          </span>
        </div>
      )}

      {error && (
        <div style={styles.errorBox}>
          <AlertCircle size={16} color="#EF4444" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    border: '1px solid #E2E8F0',
    padding: '24px',
    maxWidth: '100%'
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
    flexWrap: 'wrap',
    gap: '12px'
  },
  headerLeft: {
    display: 'flex',
    alignItems: 'center',
    gap: '12px'
  },
  title: {
    fontSize: '18px',
    fontWeight: '600',
    color: '#0F172A',
    margin: 0
  },
  statusBadge: {
    display: 'flex',
    alignItems: 'center'
  },
  onlineBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    padding: '4px 12px',
    borderRadius: '20px',
    backgroundColor: '#D1FAE5',
    color: '#065F46',
    fontSize: '12px',
    fontWeight: '500'
  },
  offlineBadge: {
    display: 'flex',
    alignItems: 'center',
    gap: '4px',
    padding: '4px 12px',
    borderRadius: '20px',
    backgroundColor: '#FEE2E2',
    color: '#991B1B',
    fontSize: '12px',
    fontWeight: '500'
  },
  mapContainer: {
    borderRadius: '12px',
    overflow: 'hidden',
    marginBottom: '16px',
    border: '1px solid #E2E8F0'
  },
  controls: {
    display: 'flex',
    gap: '16px',
    marginBottom: '16px',
    flexWrap: 'wrap',
    alignItems: 'center'
  },
  controlGroup: {
    display: 'flex',
    gap: '8px'
  },
  controlBtn: {
    padding: '10px 20px',
    borderRadius: '8px',
    border: 'none',
    fontWeight: '500',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    transition: 'all 0.2s'
  },
  startBtn: {
    backgroundColor: '#2563EB',
    color: '#ffffff'
  },
  stopBtn: {
    backgroundColor: '#EF4444',
    color: '#ffffff'
  },
  statusGroup: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px'
  },
  label: {
    fontSize: '14px',
    fontWeight: '500',
    color: '#0F172A'
  },
  statusSelect: {
    padding: '8px 16px',
    borderRadius: '8px',
    border: '2px solid #E2E8F0',
    fontSize: '14px',
    fontWeight: '500',
    backgroundColor: '#ffffff',
    cursor: 'pointer',
    outline: 'none'
  },
  infoPanel: {
    backgroundColor: '#F8FAFC',
    borderRadius: '12px',
    padding: '16px',
    marginBottom: '12px'
  },
  infoGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
    gap: '16px'
  },
  infoItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '4px'
  },
  infoLabel: {
    fontSize: '12px',
    color: '#64748B',
    fontWeight: '500'
  },
  infoValue: {
    fontSize: '16px',
    fontWeight: '600',
    color: '#0F172A',
    display: 'flex',
    alignItems: 'center',
    gap: '4px'
  },
  destinationBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 16px',
    backgroundColor: '#EFF6FF',
    borderRadius: '8px',
    border: '1px solid #DBEAFE'
  },
  destinationText: {
    fontSize: '14px',
    color: '#0F172A'
  },
  errorBox: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    padding: '12px 16px',
    backgroundColor: '#FEF2F2',
    borderRadius: '8px',
    border: '1px solid #FECACA',
    color: '#DC2626',
    fontSize: '14px',
    marginTop: '12px'
  }
};

export default LiveLocationTracker;