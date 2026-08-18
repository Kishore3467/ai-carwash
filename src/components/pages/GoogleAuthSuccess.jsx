import React, { useEffect, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle, Loader2, AlertCircle } from 'lucide-react';
import axios from 'axios';

const GoogleAuthSuccess = () => {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const handleGoogleAuth = async () => {
      const token = searchParams.get('token');
      const refreshToken = searchParams.get('refreshToken');
      const userId = searchParams.get('userId');

      if (!token || !refreshToken || !userId) {
        setError('Invalid authentication response');
        setLoading(false);
        return;
      }

      try {
        // Store tokens
        sessionStorage.setItem('authToken', token);
        sessionStorage.setItem('refreshToken', refreshToken);
        
        // Set axios default header
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
        
        // Get user data
   // Get user data
const API_URL = import.meta.env.VITE_API_URL;

const response = await axios.get(`${API_URL}/api/auth/me`, {
  headers: {
    Authorization: `Bearer ${token}`
  },
  withCredentials: true
});

        if (response.data.success) {
          const userData = response.data.data;
          sessionStorage.setItem('user', JSON.stringify(userData));
          sessionStorage.setItem('userRole', userData.role);
          
          // Check for guest booking data
          const guestData = sessionStorage.getItem('guestBookingData');
          
          // Redirect based on role or guest booking
          setTimeout(() => {
            if (guestData) {
              const bookingInfo = JSON.parse(guestData);
              sessionStorage.removeItem('guestBookingData');
              navigate('/booking', { state: bookingInfo });
            } else if (userData.role === 'admin') {
              navigate('/admin/dashboard');
            } else if (userData.role === 'partner') {
              navigate('/partner/dashboard');
            } else {
              navigate('/dashboard');
            }
          }, 1500);
        } else {
          setError('Failed to get user data');
          setLoading(false);
        }
      } catch (error) {
        console.error('Google auth error:', error);
        setError('Authentication failed. Please try again.');
        setLoading(false);
      }
    };

    handleGoogleAuth();
  }, [searchParams, navigate]);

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
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      margin: '0 auto 20px',
    },
    loadingIcon: {
      backgroundColor: '#EFF6FF',
    },
    successIcon: {
      backgroundColor: '#D1FAE5',
    },
    errorIcon: {
      backgroundColor: '#FEE2E2',
    },
    title: {
      fontSize: '24px',
      fontWeight: '700',
      color: '#0F172A',
      marginBottom: '8px',
    },
    subtitle: {
      fontSize: '16px',
      color: '#64748B',
      marginBottom: '24px',
    },
    errorText: {
      color: '#DC2626',
      fontSize: '14px',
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
      textDecoration: 'none',
      display: 'inline-block',
    },
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <div style={{ ...styles.iconWrapper, ...styles.loadingIcon }}>
            <Loader2 size={40} style={{ animation: 'spin 1s linear infinite', color: '#2563EB' }} />
          </div>
          <h2 style={styles.title}>Signing you in...</h2>
          <p style={styles.subtitle}>Please wait while we complete your Google login.</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.container}>
        <div style={styles.card}>
          <div style={{ ...styles.iconWrapper, ...styles.errorIcon }}>
            <AlertCircle size={40} color="#DC2626" />
          </div>
          <h2 style={{ ...styles.title, color: '#DC2626' }}>Authentication Failed</h2>
          <p style={styles.errorText}>{error}</p>
          <button
            onClick={() => navigate('/login')}
            style={styles.btn}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1D4ED8'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2563EB'}
          >
            Back to Login
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.card}>
        <div style={{ ...styles.iconWrapper, ...styles.successIcon }}>
          <CheckCircle size={40} color="#059669" />
        </div>
        <h2 style={styles.title}>Login Successful! 🎉</h2>
        <p style={styles.subtitle}>You have been successfully logged in with Google.</p>
        <p style={{ fontSize: '14px', color: '#64748B' }}>
          Redirecting to your dashboard...
        </p>
        <Loader2 size={24} style={{ animation: 'spin 1s linear infinite', color: '#2563EB', marginTop: '16px' }} />
      </div>
    </div>
  );
};

export default GoogleAuthSuccess;