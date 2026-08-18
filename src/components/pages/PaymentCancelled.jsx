import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams, Link } from 'react-router-dom';
import { XCircle, ArrowLeft, RefreshCw, AlertCircle } from 'lucide-react';

const PaymentCancelled = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const bookingId = searchParams.get('booking_id');
  const [countdown, setCountdown] = useState(5);

  useEffect(() => {
    const timer = setInterval(() => {
      setCountdown((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          // Navigate back to booking page or dashboard
          if (bookingId) {
            navigate(`/booking/${bookingId}`);
          } else {
            navigate('/dashboard');
          }
          return 0;
        }
        return prev - 1;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, [bookingId, navigate]);

  const handleRetry = () => {
    if (bookingId) {
      navigate(`/booking/${bookingId}`);
    } else {
      navigate('/booking');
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
      backgroundColor: '#FEE2E2',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      margin: '0 auto 20px',
    },
    title: {
      fontSize: '28px',
      fontWeight: '700',
      color: '#DC2626',
      marginBottom: '8px',
    },
    subtitle: {
      fontSize: '16px',
      color: '#64748B',
      marginBottom: '24px',
    },
    btnGroup: {
      display: 'flex',
      gap: '12px',
      justifyContent: 'center',
      flexWrap: 'wrap',
    },
    btnPrimary: {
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
    },
    btnSecondary: {
      padding: '12px 24px',
      backgroundColor: '#F8FAFC',
      color: '#0F172A',
      border: '1px solid #E2E8F0',
      borderRadius: '8px',
      fontSize: '16px',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'all 0.2s',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
    },
    reasons: {
      textAlign: 'left',
      marginTop: '24px',
      padding: '16px',
      backgroundColor: '#F8FAFC',
      borderRadius: '8px',
      fontSize: '14px',
      color: '#475569',
    },
    reasonItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      padding: '4px 0',
    },
    countdown: {
      fontSize: '14px',
      color: '#64748B',
      marginTop: '16px',
    },
  };

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={styles.iconWrapper}>
          <XCircle size={48} color="#DC2626" />
        </div>

        <h1 style={styles.title}>Payment Cancelled</h1>
        <p style={styles.subtitle}>
          Your payment was not completed. You can retry or continue booking.
        </p>

        <div style={styles.reasons}>
          <p style={{ fontWeight: '600', marginBottom: '8px' }}>Possible reasons:</p>
          <div style={styles.reasonItem}>
            <span>•</span> You cancelled the payment process
          </div>
          <div style={styles.reasonItem}>
            <span>•</span> Your card was declined or expired
          </div>
          <div style={styles.reasonItem}>
            <span>•</span> Payment session timed out
          </div>
        </div>

        <div style={styles.btnGroup}>
          <button
            style={styles.btnPrimary}
            onClick={handleRetry}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1D4ED8'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2563EB'}
          >
            <RefreshCw size={18} />
            Retry Payment
          </button>
          <Link
            to="/dashboard"
            style={styles.btnSecondary}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F1F5F9'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#F8FAFC'}
          >
            <ArrowLeft size={18} />
            Go to Dashboard
          </Link>
        </div>

        <p style={styles.countdown}>
          Redirecting in {countdown} seconds...
        </p>
      </div>
    </div>
  );
};

export default PaymentCancelled;