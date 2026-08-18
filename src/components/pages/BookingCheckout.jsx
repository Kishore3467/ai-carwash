import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import api from "../../services/api";
import {
  Loader2,
  AlertCircle,
  Calendar,
  MapPin,
  Car,
  User,
  Phone,
  Mail,
  CreditCard,
  CheckCircle,
  ClockIcon,
  ArrowLeft,
  ShieldCheck,
} from 'lucide-react';
import PaymentButton from '../Payment/PaymentButton';

const BookingCheckout = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [booking, setBooking] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (bookingId) {
      fetchBookingDetails();
    }
  }, [bookingId]);

  const fetchBookingDetails = async () => {
    try {
      const token = sessionStorage.getItem('authToken');

      const response = await api.get(`/api/bookings/${bookingId}`, {
        headers: {
          Authorization: token ? `Bearer ${token}` : undefined,
        },
        withCredentials: true,
      });

      if (response.data.success) {
        setBooking(response.data.data);
      } else {
        setError(response.data.message || 'Failed to load booking');
      }
    } catch (error) {
      console.error('Error fetching booking:', error);
      setError(error.response?.data?.message || 'Failed to load booking');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-GB', {
      weekday: 'long',
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    });
  };

  const styles = {
    page: {
      background: '#F7F8FA',
      minHeight: '100vh',
      fontFamily: "'DM Sans', sans-serif",
      textAlign: 'left',
    },
    container: {
      maxWidth: '760px',
      margin: '0 auto',
      padding: '36px 24px 64px',
      marginTop: '60px',
    },
    header: {
      marginBottom: '24px',
      display: 'flex',
      flexDirection: 'column',
      gap: '5px',
    },
    backLink: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      color: '#667085',
      textDecoration: 'none',
      fontSize: '13.5px',
      fontWeight: '600',
      marginBottom: '6px',
      transition: 'color 0.15s ease',
    },
    title: {
      fontSize: '26px',
      fontWeight: '800',
      color: '#0F172A',
      margin: 0,
      letterSpacing: '-0.01em',
    },
    subtitle: {
      fontSize: '13.5px',
      color: '#667085',
      margin: 0,
    },
    card: {
      backgroundColor: '#ffffff',
      borderRadius: '16px',
      border: '1px solid #EEF1F5',
      padding: '22px',
      marginBottom: '16px',
      boxShadow: '0 1px 2px rgba(16,24,40,0.04)',
      transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
    },
    cardTitle: {
      fontSize: '14.5px',
      fontWeight: '700',
      color: '#0F172A',
      marginBottom: '16px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      textTransform: 'uppercase',
      letterSpacing: '0.03em',
    },
    detailGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
      gap: '16px',
    },
    detailItem: {
      display: 'flex',
      flexDirection: 'column',
      gap: '4px',
    },
    detailLabel: {
      fontSize: '11px',
      fontWeight: '600',
      color: '#98A2B3',
      textTransform: 'uppercase',
      letterSpacing: '0.04em',
    },
    detailValue: {
      fontSize: '14px',
      color: '#101828',
      fontWeight: '600',
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      wordBreak: 'break-word',
    },
    divider: {
      height: '1px',
      backgroundColor: '#F1F4F8',
      margin: '18px 0',
    },
    priceBox: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      paddingTop: '16px',
      marginTop: '4px',
      borderTop: '1px solid #F1F4F8',
    },
    priceLabel: {
      fontSize: '13.5px',
      fontWeight: '600',
      color: '#667085',
    },
    priceValue: {
      fontSize: '22px',
      fontWeight: '800',
      color: '#2563EB',
    },
    loadingContainer: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '80px 20px',
      gap: '14px',
    },
    errorContainer: {
      textAlign: 'center',
      padding: '56px 20px',
      backgroundColor: '#ffffff',
      borderRadius: '18px',
      border: '1.5px dashed #FCA5A5',
      maxWidth: '480px',
      margin: '60px auto',
    },
    paymentNote: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontSize: '13px',
      color: '#667085',
      marginBottom: '16px',
    },
    alreadyPaid: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      padding: '14px 16px',
      backgroundColor: '#D1FAE5',
      borderRadius: '12px',
      color: '#065F46',
      fontSize: '13.5px',
      fontWeight: '600',
    },
    statusBadge: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      padding: '4px 12px',
      borderRadius: '50px',
      fontSize: '11.5px',
      fontWeight: '700',
      width: 'fit-content',
    },
  };

  // Loading State
  if (loading) {
    return (
      <div style={styles.page}>
        <div style={styles.container}>
          <div style={styles.loadingContainer}>
            <Loader2 size={36} className="spinner" color="#2563EB" />
            <p style={{ color: '#667085', fontSize: '13.5px', fontFamily: "'DM Sans', sans-serif" }}>
              Loading booking details...
            </p>
          </div>
        </div>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } } .spinner { animation: spin 1s linear infinite; }`}</style>
      </div>
    );
  }

  // Error State
  if (error || !booking) {
    return (
      <div style={styles.page}>
        <div style={styles.container}>
          <div style={styles.errorContainer}>
            <AlertCircle size={40} color="#DC2626" />
            <h3 style={{ color: '#0F172A', marginTop: '14px', fontSize: '17px', fontWeight: '800' }}>
              Something went wrong
            </h3>
            <p style={{ color: '#667085', fontSize: '13.5px', marginTop: '6px' }}>
              {error || 'Booking not found'}
            </p>
            <Link
              to="/dashboard"
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                marginTop: '20px',
                padding: '10px 24px',
                backgroundColor: '#2563EB',
                color: '#ffffff',
                borderRadius: '12px',
                textDecoration: 'none',
                fontWeight: '700',
                fontSize: '13.5px',
              }}
            >
              Go to dashboard
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const isPaid = booking.paymentStatus === 'paid';

  return (
    <div style={styles.page}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        .spinner { animation: spin 1s linear infinite; }
        .bc-card:hover { border-color: #D6E4FF !important; box-shadow: 0 8px 20px rgba(37,99,235,0.08) !important; }
      `}</style>
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <Link
            to="/bookings"
            style={styles.backLink}
            onMouseEnter={(e) => (e.currentTarget.style.color = '#2563EB')}
            onMouseLeave={(e) => (e.currentTarget.style.color = '#667085')}
          >
            <ArrowLeft size={15} />
            Back to bookings
          </Link>
          <h1 style={styles.title}>Complete your booking</h1>
          <p style={styles.subtitle}>Review your booking details and proceed to payment</p>
        </div>

        {/* Booking Details */}
        <div className="bc-card" style={styles.card}>
          <h3 style={styles.cardTitle}>
            <Car size={16} color="#2563EB" />
            Booking summary
          </h3>
          <div style={styles.detailGrid}>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Booking ID</span>
              <span style={{ ...styles.detailValue, fontFamily: 'monospace' }}>
                #{booking._id?.slice(-8).toUpperCase()}
              </span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Status</span>
              <span
                style={{
                  ...styles.statusBadge,
                  ...(isPaid
                    ? { backgroundColor: '#D1FAE5', color: '#059669' }
                    : { backgroundColor: '#FEF3C7', color: '#D97706' }),
                }}
              >
                {isPaid ? <CheckCircle size={13} /> : <ClockIcon size={13} />}
                {isPaid ? 'Confirmed' : 'Pending payment'}
              </span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Vehicle</span>
              <span style={styles.detailValue}>
                {booking.vehicleMake} {booking.vehicleModel}
              </span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Registration</span>
              <span style={styles.detailValue}>{booking.vehicleRegistration}</span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Date</span>
              <span style={styles.detailValue}>
                <Calendar size={14} color="#667085" />
                {formatDate(booking.bookingDate)}
              </span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Time</span>
              <span style={styles.detailValue}>{booking.bookingTime || 'N/A'}</span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Partner</span>
              <span style={styles.detailValue}>{booking.partnerId?.businessName || 'N/A'}</span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Address</span>
              <span style={styles.detailValue}>
                <MapPin size={14} color="#667085" />
                {booking.address || booking.address_line1 || 'N/A'}
              </span>
            </div>
          </div>

          <div style={styles.divider} />

          <div style={styles.detailGrid}>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Customer</span>
              <span style={styles.detailValue}>
                <User size={14} color="#667085" />
                {booking.userId?.firstName} {booking.userId?.lastName}
              </span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Phone</span>
              <span style={styles.detailValue}>
                <Phone size={14} color="#667085" />
                {booking.phone || booking.userId?.phone || 'N/A'}
              </span>
            </div>
          </div>

          <div style={styles.priceBox}>
            <span style={styles.priceLabel}>Total amount</span>
            <span style={styles.priceValue}>£{booking.totalAmount?.toFixed(2) || '0.00'}</span>
          </div>
        </div>

        {/* Payment Section */}
        <div className="bc-card" style={styles.card}>
          <h3 style={styles.cardTitle}>
            <CreditCard size={16} color="#2563EB" />
            Payment
          </h3>

          {isPaid ? (
            <div style={styles.alreadyPaid}>
              <CheckCircle size={18} />
              <span>This booking has been paid for and confirmed.</span>
            </div>
          ) : (
            <>
              <div style={styles.paymentNote}>
                <ShieldCheck size={15} color="#98A2B3" />
                Secure payment via Stripe. Your card details are encrypted and secure.
              </div>
              <PaymentButton
                bookingId={booking._id}
                amount={booking.totalAmount}
                bookingData={booking}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
};

export default BookingCheckout;