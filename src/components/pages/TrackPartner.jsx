import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from "../../services/api";
import { AuthContext } from '../../context/AuthContext';
import TrackPartner from '../../components/Customer/TrackPartner';
import { 
  ArrowLeft, 
  Loader2, 
  AlertCircle,
  MapPin,
  Navigation
} from 'lucide-react';

const TrackPartnerPage = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const { user, isAuthenticated } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState(null);
  const [isPartner, setIsPartner] = useState(false);

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }

    fetchBookingDetails();
  }, [bookingId, isAuthenticated]);

  const fetchBookingDetails = async () => {
    try {
      setLoading(true);
      const token = sessionStorage.getItem('authToken');
      const response = await api.get(`/api/bookings/${bookingId}`, {
        headers: {
          'Authorization': token ? `Bearer ${token}` : undefined
        },
        withCredentials: true
      });

      if (response.data.success) {
        setBooking(response.data.data);
        // Check if user is the partner for this booking
        const userRole = user?.role;
        const isPartnerForBooking = response.data.data.partnerId?.userId?._id === user?.id;
        setIsPartner(isPartnerForBooking || userRole === 'partner');
      }
    } catch (error) {
      console.error('Error fetching booking:', error);
      setError(error.response?.data?.message || 'Failed to load booking details');
    } finally {
      setLoading(false);
    }
  };

  const getDestinationCoords = (booking) => {
    if (booking.lat && booking.lon) {
      return { lat: booking.lat, lng: booking.lon };
    }
    return null;
  };

  const styles = {
    container: {
      minHeight: '100vh',
      backgroundColor: '#F8FAFC',
      padding: '24px',
      marginTop: '80px'
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      marginBottom: '24px'
    },
    backLink: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      color: '#64748B',
      textDecoration: 'none',
      fontSize: '14px',
      fontWeight: '500',
      padding: '8px 16px',
      backgroundColor: '#ffffff',
      borderRadius: '8px',
      border: '1px solid #E2E8F0'
    },
    title: {
      fontSize: '24px',
      fontWeight: '700',
      color: '#0F172A',
      margin: 0
    },
    subtitle: {
      fontSize: '14px',
      color: '#64748B',
      marginTop: '4px'
    },
    loadingContainer: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '400px',
      color: '#64748B'
    },
    errorMessage: {
      padding: '12px 16px',
      backgroundColor: '#FEF2F2',
      border: '1px solid #FECACA',
      borderRadius: '8px',
      color: '#DC2626',
      fontSize: '14px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    infoCard: {
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      border: '1px solid #E2E8F0',
      padding: '16px 20px',
      marginBottom: '24px',
      display: 'flex',
      flexWrap: 'wrap',
      gap: '16px',
      alignItems: 'center'
    },
    infoItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontSize: '14px',
      color: '#0F172A'
    },
    infoLabel: {
      color: '#64748B',
      fontWeight: '500'
    }
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <Loader2 size={40} style={{ animation: 'spin 1s linear infinite', color: '#2563EB' }} />
        <span style={{ marginLeft: '12px' }}>Loading tracking...</span>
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
  }

  if (error) {
    return (
      <div style={styles.container}>
        <div style={styles.errorMessage}>
          <AlertCircle size={18} />
          <span>{error}</span>
        </div>
        <Link to="/bookings" style={styles.backLink} style={{ marginTop: '16px' }}>
          <ArrowLeft size={16} /> Back to Bookings
        </Link>
      </div>
    );
  }

  if (!booking) {
    return (
      <div style={styles.container}>
        <div style={styles.errorMessage}>
          <AlertCircle size={18} />
          <span>Booking not found</span>
        </div>
        <Link to="/bookings" style={styles.backLink} style={{ marginTop: '16px' }}>
          <ArrowLeft size={16} /> Back to Bookings
        </Link>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      {/* Header */}
      <div style={styles.header}>
        <Link to={isPartner ? "/partner/dashboard" : "/bookings"} style={styles.backLink}>
          <ArrowLeft size={16} /> {isPartner ? 'Back to Dashboard' : 'Back to Bookings'}
        </Link>
        <div>
          <h1 style={styles.title}>
            <Navigation size={24} color="#8B5CF6" style={{ display: 'inline', marginRight: '8px' }} />
            {isPartner ? 'Share Your Live Location' : 'Track Your Car Wash Partner'}
          </h1>
          <p style={styles.subtitle}>
            {isPartner 
              ? 'Share your real-time location with the customer' 
              : `Booking #${booking._id?.slice(-6)} - ${booking.vehicleMake} ${booking.vehicleModel}`}
          </p>
        </div>
      </div>

      {/* Booking Info */}
      <div style={styles.infoCard}>
        <div style={styles.infoItem}>
          <span style={styles.infoLabel}>Customer:</span>
          <span>{booking.userId?.firstName} {booking.userId?.lastName}</span>
        </div>
        <div style={styles.infoItem}>
          <span style={styles.infoLabel}>Vehicle:</span>
          <span>{booking.vehicleMake} {booking.vehicleModel} ({booking.vehicleRegistration})</span>
        </div>
        <div style={styles.infoItem}>
          <span style={styles.infoLabel}>Status:</span>
          <span style={{
            padding: '2px 12px',
            borderRadius: '12px',
            fontSize: '12px',
            fontWeight: '500',
            backgroundColor: booking.status === 'confirmed' ? '#DBEAFE' : '#FEF3C7',
            color: booking.status === 'confirmed' ? '#1E40AF' : '#92400E'
          }}>
            {booking.status}
          </span>
        </div>
        <div style={styles.infoItem}>
          <MapPin size={16} color="#64748B" />
          <span>{booking.address_line1 || booking.address || 'Address not specified'}</span>
        </div>
      </div>

      {/* Track Component */}
      <TrackPartner
        bookingId={booking._id}
partnerName={
  booking.partnerId?.businessName ||
  booking.partner?.businessName ||
  booking.partnerName ||
  'Partner'
}
        destinationAddress={booking.address_line1 || booking.address || 'Customer Location'}
        destinationCoords={getDestinationCoords(booking)}
      />
    </div>
  );
};

export default TrackPartnerPage;