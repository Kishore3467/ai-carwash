import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { CheckCircle, Loader2, AlertCircle, ArrowRight, Calendar, MapPin, Car, CreditCard } from 'lucide-react';
import { getPaymentStatus } from '../../services/paymentService';

const PaymentSuccess = () => {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const sessionId = searchParams.get('session_id');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [bookingDetails, setBookingDetails] = useState(null);
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    if (sessionId) {
      fetchPaymentStatus();
    } else {
      setError('No session ID found');
      setLoading(false);
    }
  }, [sessionId]);

  useEffect(() => {
    if (bookingDetails) {
      const timer = setInterval(() => {
        setCountdown((prev) => {
          if (prev <= 1) {
            clearInterval(timer);
            navigate('/dashboard');
            return 0;
          }
          return prev - 1;
        });
      }, 1000);

      return () => clearInterval(timer);
    }
  }, [bookingDetails, navigate]);

  const fetchPaymentStatus = async () => {
    try {
      // Extract booking ID from URL or use session
      const response = await getPaymentStatus(sessionId);
      
      if (response.success) {
        setBookingDetails(response.data);
        setError(null);
      } else {
        setError(response.message || 'Failed to verify payment');
      }
    } catch (error) {
      console.error('Error fetching payment status:', error);
      setError(error.message || 'Failed to verify payment status');
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    container: {
      maxWidth: '600px',
      margin: '0 auto',
      padding: '40px 24px',
      marginTop: '60px',
    },
    card: {
      backgroundColor: '#ffffff',
      borderRadius: '16px',
      border: '1px solid #E2E8F0',
      padding: '40px',
      textAlign: 'center',
      boxShadow: '0 4px 20px rgba(0,0,0,0.08)',
    },
    iconWrapper: {
      width: '80px',
      height: '80px',
      borderRadius: '50%',
      backgroundColor: '#D1FAE5',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      margin: '0 auto 20px',
    },
    title: {
      fontSize: '28px',
      fontWeight: '700',
      color: '#065F46',
      marginBottom: '8px',
    },
    subtitle: {
      fontSize: '16px',
      color: '#64748B',
      marginBottom: '24px',
    },
    divider: {
      height: '1px',
      backgroundColor: '#E2E8F0',
      margin: '24px 0',
    },
    detailsRow: {
      display: 'flex',
      justifyContent: 'space-between',
      padding: '8px 0',
      fontSize: '14px',
      borderBottom: '1px solid #F1F5F9',
    },
    detailsLabel: {
      color: '#64748B',
    },
    detailsValue: {
      fontWeight: '500',
      color: '#0F172A',
    },
    totalRow: {
      display: 'flex',
      justifyContent: 'space-between',
      padding: '12px 0',
      fontSize: '18px',
      fontWeight: '700',
      color: '#0F172A',
    },
    statusBadge: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      padding: '6px 16px',
      borderRadius: '50px',
      fontSize: '14px',
      fontWeight: '500',
      backgroundColor: '#D1FAE5',
      color: '#065F46',
    },
    btn: {
      padding: '12px 24px',
      backgroundColor: '#2563EB',
      color: '#ffffff',
      border: 'none',
      borderRadius: '8px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.2s',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      textDecoration: 'none',
      marginTop: '16px',
    },
    loadingContainer: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '60px',
      gap: '16px',
    },
    errorContainer: {
      textAlign: 'center',
      padding: '40px 20px',
      backgroundColor: '#FEF2F2',
      borderRadius: '12px',
      border: '1px solid #FCA5A5',
    },
    countdown: {
      fontSize: '14px',
      color: '#64748B',
      marginTop: '16px',
    },
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <div style={styles.loadingContainer}>
            <Loader2 size={40} style={{ animation: 'spin 1s linear infinite', color: '#2563EB' }} />
            <p style={{ color: '#64748B' }}>Verifying your payment...</p>
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <div style={styles.errorContainer}>
            <AlertCircle size={48} color="#DC2626" />
            <h3 style={{ color: '#0F172A', marginTop: '12px' }}>Payment Verification Failed</h3>
            <p style={{ color: '#DC2626', fontSize: '14px' }}>{error}</p>
            <Link to="/dashboard" style={styles.btn}>
              Go to Dashboard <ArrowRight size={18} />
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.iconWrapper}>
          <CheckCircle size={48} color="#059669" />
        </div>

        <h1 style={styles.title}>Payment Successful! 🎉</h1>
        <p style={styles.subtitle}>
          Your booking has been confirmed and payment has been received.
        </p>

        <div style={styles.statusBadge}>
          <CheckCircle size={16} />
          Booking Confirmed
        </div>

        <div style={styles.divider} />

        {bookingDetails && (
          <>
            <div style={styles.detailsRow}>
              <span style={styles.detailsLabel}>Booking ID</span>
              <span style={styles.detailsValue}>#{bookingDetails.bookingId?.slice(-8).toUpperCase()}</span>
            </div>
            <div style={styles.detailsRow}>
              <span style={styles.detailsLabel}>Vehicle</span>
              <span style={styles.detailsValue}>{bookingDetails.vehicle || 'N/A'}</span>
            </div>
            <div style={styles.detailsRow}>
              <span style={styles.detailsLabel}>Amount Paid</span>
              <span style={styles.detailsValue}>£{bookingDetails.totalAmount?.toFixed(2) || '0.00'}</span>
            </div>
            <div style={styles.detailsRow}>
              <span style={styles.detailsLabel}>Payment Status</span>
              <span style={{ ...styles.detailsValue, color: '#059669' }}>
                {bookingDetails.paymentStatus}
              </span>
            </div>
            {bookingDetails.paidAt && (
              <div style={styles.detailsRow}>
                <span style={styles.detailsLabel}>Paid At</span>
                <span style={styles.detailsValue}>
                  {new Date(bookingDetails.paidAt).toLocaleString('en-GB')}
                </span>
              </div>
            )}
            <div style={styles.totalRow}>
              <span>Total</span>
              <span>£{bookingDetails.totalAmount?.toFixed(2) || '0.00'}</span>
            </div>
          </>
        )}

        <div style={styles.divider} />

        <Link to="/dashboard" style={styles.btn}>
          Go to Dashboard <ArrowRight size={18} />
        </Link>

        <p style={styles.countdown}>
          Redirecting in {countdown} seconds...
        </p>
      </div>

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

export default PaymentSuccess;