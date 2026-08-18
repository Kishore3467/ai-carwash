import React, { useState, useEffect, useContext } from 'react';
import { io } from 'socket.io-client';
import { AuthContext } from '../../context/AuthContext';
import { MapContainer, TileLayer, Marker, Popup, Polyline } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  Navigation,
  MapPin,
  Wifi,
  WifiOff,
  Loader2,
  Clock,
  CheckCircle,
  AlertCircle
} from 'lucide-react';

// Fix Leaflet icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const carIcon = new L.Icon({
  iconUrl: 'https://cdn.jsdelivr.net/npm/leaflet-car-icon@1.0.0/dist/car-icon.png',
  iconSize: [40, 40],
  iconAnchor: [20, 20],
  popupAnchor: [0, -20]
});

const destinationIcon = new L.Icon({
  iconUrl: 'https://cdn.jsdelivr.net/npm/leaflet-car-icon@1.0.0/dist/destination-icon.png',
  iconSize: [32, 32],
  iconAnchor: [16, 32],
  popupAnchor: [0, -32]
});

const TrackPartner = ({ bookingId, partnerName, destinationAddress, destinationCoords }) => {
  const { user } = useContext(AuthContext);
  const [socket, setSocket] = useState(null);
  const [isConnected, setIsConnected] = useState(false);
  const [partnerLocation, setPartnerLocation] = useState(null);
  const [partnerStatus, setPartnerStatus] = useState('en-route');
  const [error, setError] = useState(null);
  const [distance, setDistance] = useState(null);
  const [estimatedArrival, setEstimatedArrival] = useState(null);

  useEffect(() => {
    if (!bookingId || !user) return;

    const socketUrl = import.meta.env.VITE_SOCKET_URL || 'http://localhost:5000';
    const newSocket = io(socketUrl, {
      withCredentials: true,
      transports: ['websocket']
    });

    setSocket(newSocket);

    newSocket.on('connect', () => {
      console.log('✅ Connected to tracking server');
      setIsConnected(true);
      
      // Join as customer
      newSocket.emit('customer-track', {
        bookingId: bookingId,
        customerId: user.id
      });
    });

    newSocket.on('disconnect', () => {
      setIsConnected(false);
    });

    // Receive partner location updates
    newSocket.on('partner-location-update', (data) => {
      console.log('📍 Partner location update:', data);
      setPartnerLocation(data.location);
      setPartnerStatus(data.status || 'en-route');
      
      // Calculate distance
      if (destinationCoords && data.location) {
        const dist = calculateDistance(
          data.location.lat, data.location.lng,
          destinationCoords.lat, destinationCoords.lng
        );
        setDistance(dist);
        
        // Estimate arrival time (assuming average speed of 30 km/h)
        if (dist < 5) {
          const minutes = Math.round((dist / 30) * 60);
          setEstimatedArrival(minutes > 0 ? `${minutes} min` : 'Arriving soon');
        } else {
          setEstimatedArrival('On the way');
        }
      }
    });

    newSocket.on('partner-status-update', (data) => {
      setPartnerStatus(data.status);
    });

    newSocket.on('partner-offline', () => {
      setError('Partner is currently offline');
    });

    newSocket.on('connect_error', () => {
      setError('Connection error. Please refresh.');
    });

    return () => {
      newSocket.disconnect();
    };
  }, [bookingId, user, destinationCoords]);

  const calculateDistance = (lat1, lon1, lat2, lon2) => {
    const R = 6371;
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    return R * c;
  };

  const getStatusMessage = () => {
    switch(partnerStatus) {
      case 'en-route': return '🟢 Partner is on the way';
      case 'arrived': return '📍 Partner has arrived';
      case 'washing': return '🧽 Partner is washing your car';
      case 'completed': return '✅ Service completed';
      default: return 'Status unknown';
    }
  };

  const getStatusColor = () => {
    switch(partnerStatus) {
      case 'en-route': return '#2563EB';
      case 'arrived': return '#10B981';
      case 'washing': return '#D97706';
      case 'completed': return '#059669';
      default: return '#64748B';
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <h3 style={styles.title}>📍 Live Tracking</h3>
        <div style={styles.statusBadge}>
          {isConnected ? (
            <span style={styles.onlineBadge}>
              <Wifi size={14} /> Live
            </span>
          ) : (
            <span style={styles.offlineBadge}>
              <WifiOff size={14} /> Offline
            </span>
          )}
        </div>
      </div>

      <div style={styles.mapContainer}>
        <MapContainer
          center={destinationCoords || [51.505, -0.09]}
          zoom={14}
          style={{ height: '400px', width: '100%', borderRadius: '12px' }}
        >
          <TileLayer
            url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
            attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>'
          />
          
          {partnerLocation && (
            <Marker 
              position={[partnerLocation.lat, partnerLocation.lng]}
              icon={carIcon}
            >
              <Popup>
                <div>
                  <strong>{partnerName || 'Partner'}</strong>
                  <br />
                  <span style={{ fontSize: '12px', color: '#64748B' }}>
                    Status: {partnerStatus}
                    <br />
                    {distance !== null && `${formatDistance(distance)} away`}
                  </span>
                </div>
              </Popup>
            </Marker>
          )}

          {destinationCoords && (
            <Marker 
              position={[destinationCoords.lat, destinationCoords.lng]}
              icon={destinationIcon}
            >
              <Popup>{destinationAddress || 'Your Location'}</Popup>
            </Marker>
          )}
        </MapContainer>
      </div>

      <div style={styles.infoPanel}>
        <div style={styles.statusInfo}>
          <span style={{ ...styles.statusDot, backgroundColor: getStatusColor() }}></span>
          <span style={styles.statusText}>{getStatusMessage()}</span>
        </div>
        
        <div style={styles.infoGrid}>
          <div style={styles.infoItem}>
            <span style={styles.infoLabel}>Partner</span>
            <span style={styles.infoValue}>{partnerName || 'Loading...'}</span>
          </div>
          <div style={styles.infoItem}>
            <span style={styles.infoLabel}>Distance</span>
            <span style={styles.infoValue}>
              {distance !== null ? formatDistance(distance) : '--'}
            </span>
          </div>
          <div style={styles.infoItem}>
            <span style={styles.infoLabel}>ETA</span>
            <span style={styles.infoValue}>
              {estimatedArrival || 'Calculating...'}
            </span>
          </div>
        </div>
      </div>

      {error && (
        <div style={styles.errorBox}>
          <AlertCircle size={16} color="#EF4444" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
};

const formatDistance = (dist) => {
  if (!dist) return '--';
  if (dist < 1) return `${Math.round(dist * 1000)} m`;
  return `${dist.toFixed(1)} km`;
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
    marginBottom: '16px'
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
  infoPanel: {
    backgroundColor: '#F8FAFC',
    borderRadius: '12px',
    padding: '16px'
  },
  statusInfo: {
    display: 'flex',
    alignItems: 'center',
    gap: '8px',
    marginBottom: '12px',
    padding: '8px 12px',
    backgroundColor: '#ffffff',
    borderRadius: '8px',
    border: '1px solid #E2E8F0'
  },
  statusDot: {
    width: '10px',
    height: '10px',
    borderRadius: '50%',
    display: 'inline-block',
    animation: 'pulse 1.5s ease-in-out infinite'
  },
  statusText: {
    fontSize: '14px',
    fontWeight: '500',
    color: '#0F172A'
  },
  infoGrid: {
    display: 'grid',
    gridTemplateColumns: 'repeat(3, 1fr)',
    gap: '12px'
  },
  infoItem: {
    display: 'flex',
    flexDirection: 'column',
    gap: '2px'
  },
  infoLabel: {
    fontSize: '11px',
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: '0.5px',
    fontWeight: '600'
  },
  infoValue: {
    fontSize: '15px',
    fontWeight: '600',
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

export default TrackPartner;