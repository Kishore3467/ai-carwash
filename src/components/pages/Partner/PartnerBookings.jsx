import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from "../../../services/api";
import { AuthContext } from '../../../context/AuthContext';
import {
  Calendar,
  Clock,
  CheckCircle,
  XCircle,
  Loader2,
  AlertCircle,
  Search,
  Filter,
  ChevronLeft,
  User,
  Phone,
  Mail,
  MapPin,
  Car,
  CreditCard,
  Eye,
  Check,
  ThumbsUp,
  ArrowUpDown,
  Download
} from 'lucide-react';

const PartnerBookings = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, getUserRole } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [showDetails, setShowDetails] = useState(false);
  const [actionLoading, setActionLoading] = useState(null);
  const [trackingBookingId, setTrackingBookingId] = useState(null);
const [locationWatchId, setLocationWatchId] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    confirmed: 0,
    onTheWay:0,
    completed: 0,
    cancelled: 0
  });

  const userRole = getUserRole();

  useEffect(() => {
    if (isAuthenticated && userRole === 'partner') {
      fetchBookings();
    } else if (isAuthenticated && userRole !== 'partner') {
      navigate('/dashboard');
    }
  }, [isAuthenticated, userRole]);

  useEffect(() => {
  return () => {
    if (locationWatchId !== null) {
      navigator.geolocation.clearWatch(locationWatchId);
      console.log('🛑 GPS tracking stopped');
    }
  };
}, [locationWatchId]);

  const fetchBookings = async () => {
    try {
      setLoading(true);
      const token = sessionStorage.getItem('authToken');
      const response = await api.get('/api/partner/bookings', {
        headers: {
          'Authorization': token ? `Bearer ${token}` : undefined
        },
        withCredentials: true
      });

      if (response.data.success) {
        const data = response.data.data || [];
        setBookings(data);
        
        // Calculate stats
        const total = data.length;
        const pending = data.filter(b => b.status === 'pending').length;
        const confirmed = data.filter(b => b.status === 'confirmed').length;
        const completed = data.filter(b => b.status === 'completed').length;
        const cancelled = data.filter(b => b.status === 'cancelled').length;
        const onTheWay = data.filter(
  b => b.status === 'on_the_way'
).length;
        
        setStats({ total, pending, confirmed, onTheWay, completed, cancelled });
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setError('Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const handleAcceptBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to accept this booking?')) {
      return;
    }

    setActionLoading(bookingId);
    try {
      const token = sessionStorage.getItem('authToken');
      const response = await api.put(`/api/bookings/${bookingId}/accept`, {}, {
        headers: {
          'Authorization': token ? `Bearer ${token}` : undefined
        },
        withCredentials: true
      });

      if (response.data.success) {
        alert('✅ Booking accepted successfully!');
        fetchBookings();
      }
    } catch (error) {
      console.error('Error accepting booking:', error);
      alert(error.response?.data?.message || 'Failed to accept booking');
    } finally {
      setActionLoading(null);
    }
  };

const handleStartJourney = async (bookingId) => {
  if (
    !window.confirm(
      'Start journey to the customer location?'
    )
  ) {
    return;
  }

  setActionLoading(bookingId);

  try {
    const token = sessionStorage.getItem('authToken');

    if (!navigator.geolocation) {
      alert('Geolocation is not supported by this browser.');
      setActionLoading(null);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      async (position) => {
        try {
          const lat = position.coords.latitude;
          const lng = position.coords.longitude;

          const response = await api.put(
            `/api/bookings/${bookingId}/start-journey`,
            {
              lat,
              lng
            },
            {
              headers: {
                Authorization: token
                  ? `Bearer ${token}`
                  : undefined
              },
              withCredentials: true
            }
          );

          if (response.data.success) {
            alert(
              '🚗 Journey started successfully!'
            );

            setTrackingBookingId(bookingId);

            fetchBookings();

            // Start continuous GPS tracking
            const watchId =
              navigator.geolocation.watchPosition(
                async (location) => {
                  const currentLat =
                    location.coords.latitude;

                  const currentLng =
                    location.coords.longitude;

                  try {
                    await api.put(
                      `/api/bookings/${bookingId}/update-location`,
                      {
                        lat: currentLat,
                        lng: currentLng
                      },
                      {
                        headers: {
                          Authorization: token
                            ? `Bearer ${token}`
                            : undefined
                        },
                        withCredentials: true
                      }
                    );

                    console.log(
                      '📍 Partner location updated:',
                      currentLat,
                      currentLng
                    );
                  } catch (locationError) {
                    console.error(
                      '❌ Location update error:',
                      locationError
                    );
                  }
                },

                (locationError) => {
                  console.error(
                    '❌ GPS tracking error:',
                    locationError
                  );
                },

                {
                  enableHighAccuracy: true,
                  timeout: 10000,
                  maximumAge: 5000
                }
              );

            setLocationWatchId(watchId);
          }

        } catch (error) {
          console.error(
            '❌ Start journey error:',
            error
          );

          alert(
            error.response?.data?.message ||
            'Failed to start journey'
          );
        } finally {
          setActionLoading(null);
        }
      },

      (error) => {
        console.error(
          '❌ Location permission error:',
          error
        );

        alert(
          'Please allow location access to start tracking.'
        );

        setActionLoading(null);
      },

      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0
      }
    );

  } catch (error) {
    console.error(
      '❌ Start journey error:',
      error
    );

    setActionLoading(null);
  }
};


const handleArrived = async (bookingId) => {
  if (
    !window.confirm(
      'Have you arrived at the customer location?'
    )
  ) {
    return;
  }

  setActionLoading(bookingId);

  try {
    const token = sessionStorage.getItem('authToken');

    const response = await api.put(
      `/api/bookings/${bookingId}/arrived`,
      {},
      {
        headers: {
          Authorization: token
            ? `Bearer ${token}`
            : undefined
        },
        withCredentials: true
      }
    );

    if (response.data.success) {
      alert('📍 You have arrived at the customer location!');

      // Stop continuous GPS tracking
      if (locationWatchId !== null) {
        navigator.geolocation.clearWatch(
          locationWatchId
        );

        setLocationWatchId(null);

        console.log(
          '🛑 Live tracking stopped - Partner arrived'
        );
      }

      setTrackingBookingId(null);

      await fetchBookings();
    }

  } catch (error) {
    console.error(
      '❌ Arrived error:',
      error
    );

    alert(
      error.response?.data?.message ||
      'Failed to mark arrival'
    );

  } finally {
    setActionLoading(null);
  }
};

  const handleCompleteBooking = async (bookingId) => {
    if (!window.confirm('Mark this booking as completed?')) {
      return;
    }

    setActionLoading(bookingId);
    try {
      const token = sessionStorage.getItem('authToken');
      const response = await api.put(`/api/bookings/${bookingId}/complete`, {}, {
        headers: {
          'Authorization': token ? `Bearer ${token}` : undefined
        },
        withCredentials: true
      });

      if (response.data.success) {
        alert('✅ Booking completed successfully!');
        fetchBookings();
      }
    } catch (error) {
      console.error('Error completing booking:', error);
      alert(error.response?.data?.message || 'Failed to complete booking');
    } finally {
      setActionLoading(null);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: { bg: '#FEF3C7', color: '#92400E', icon: <Clock size={14} />, label: 'Pending' },
      confirmed: { bg: '#DBEAFE', color: '#1E40AF', icon: <CheckCircle size={14} />, label: 'Confirmed' },
      on_the_way: {
  bg: '#FEF3C7',
  color: '#92400E',
  icon: <MapPin size={14} />,
  label: 'On The Way'
},
arrived: {
  bg: '#DCFCE7',
  color: '#166534',
  icon: <CheckCircle size={14} />,
  label: 'Arrived'
},
      completed: { bg: '#D1FAE5', color: '#065F46', icon: <CheckCircle size={14} />, label: 'Completed' },
      cancelled: { bg: '#FEE2E2', color: '#991B1B', icon: <XCircle size={14} />, label: 'Cancelled' }
    };
    const style = styles[status] || styles.pending;
    return (
      <span style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '4px',
        padding: '4px 12px',
        borderRadius: '20px',
        backgroundColor: style.bg,
        color: style.color,
        fontSize: '12px',
        fontWeight: '500'
      }}>
        {style.icon} {style.label}
      </span>
    );
  };

  const getFilteredBookings = () => {
    let filtered = bookings;
    
    if (filter !== 'all') {
      filtered = filtered.filter(b => b.status === filter);
    }
    
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(b => {
const customerName = (
  b.customerName ||
  (
    b.userId
      ? `${b.userId.firstName || ''} ${b.userId.lastName || ''}`.trim()
      : ''
  ) ||
  'Customer'
).toLowerCase();
        const vehicle = `${b.vehicleMake || ''} ${b.vehicleModel || ''} ${b.vehicleRegistration || ''}`.toLowerCase();
        return customerName.includes(term) || vehicle.includes(term) || (b._id || '').includes(term);
      });
    }
    
    return filtered;
  };

  const filteredBookings = getFilteredBookings();

  const styles = {
    container: {
      minHeight: '100vh',
      backgroundColor: '#F8FAFC',
      padding: '24px',
      marginTop: '80px',
      textAlign: 'left'
    },
    header: {
      marginBottom: '32px'
    },
    backLink: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      color: '#64748B',
      textDecoration: 'none',
      fontSize: '14px',
      fontWeight: '500',
      marginBottom: '12px'
    },
    title: {
      fontSize: '28px',
      fontWeight: '700',
      color: '#0F172A',
      marginBottom: '8px',
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    },
    subtitle: {
      fontSize: '16px',
      color: '#64748B'
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(120px, 1fr))',
      gap: '12px',
      marginBottom: '24px'
    },
    statCard: {
      backgroundColor: '#ffffff',
      padding: '16px',
      borderRadius: '12px',
      border: '1px solid #E2E8F0',
      textAlign: 'center'
    },
    statValue: {
      fontSize: '24px',
      fontWeight: '700',
      color: '#0F172A'
    },
    statLabel: {
      fontSize: '12px',
      color: '#64748B',
      marginTop: '4px'
    },
    controls: {
      display: 'flex',
      gap: '16px',
      marginBottom: '24px',
      flexWrap: 'wrap'
    },
    searchBox: {
      flex: 1,
      minWidth: '200px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      backgroundColor: '#ffffff',
      padding: '8px 16px',
      borderRadius: '8px',
      border: '1px solid #E2E8F0'
    },
    searchInput: {
      border: 'none',
      outline: 'none',
      fontSize: '14px',
      flex: 1,
      backgroundColor: 'transparent'
    },
    filterGroup: {
      display: 'flex',
      gap: '8px',
      flexWrap: 'wrap'
    },
    filterBtn: {
      padding: '8px 16px',
      borderRadius: '8px',
      border: '1px solid #E2E8F0',
      backgroundColor: '#ffffff',
      cursor: 'pointer',
      fontSize: '13px',
      fontWeight: '500',
      transition: 'all 0.2s'
    },
    filterBtnActive: {
      backgroundColor: '#2563EB',
      color: '#ffffff',
      borderColor: '#2563EB'
    },
    card: {
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      border: '1px solid #E2E8F0',
      overflow: 'hidden'
    },
    tableHeader: {
      display: 'grid',
      gridTemplateColumns: '2fr 1fr 1fr 1.5fr 1fr',
      padding: '12px 16px',
      backgroundColor: '#F8FAFC',
      borderBottom: '1px solid #E2E8F0',
      fontWeight: '600',
      fontSize: '13px',
      color: '#64748B'
    },
    bookingRow: {
      display: 'grid',
      gridTemplateColumns: '2fr 1fr 1fr 1.5fr 1fr',
      padding: '12px 16px',
      borderBottom: '1px solid #F1F5F9',
      alignItems: 'center',
      transition: 'background 0.2s',
      cursor: 'pointer'
    },
    bookingRowHover: {
      backgroundColor: '#F8FAFC'
    },
    customerInfo: {
      display: 'flex',
      flexDirection: 'column',
      gap: '2px'
    },
    customerName: {
      fontWeight: '500',
      color: '#0F172A'
    },
    customerDetails: {
      fontSize: '12px',
      color: '#94A3B8'
    },
    vehicleInfo: {
      fontSize: '13px',
      color: '#0F172A'
    },
    bookingMeta: {
      fontSize: '12px',
      color: '#94A3B8'
    },
    amount: {
      fontWeight: '600',
      color: '#0F172A',
      fontSize: '15px'
    },
    actions: {
      display: 'flex',
      gap: '6px',
      flexWrap: 'wrap'
    },
    actionBtn: {
      padding: '6px 12px',
      borderRadius: '6px',
      border: 'none',
      fontSize: '12px',
      fontWeight: '500',
      cursor: 'pointer',
      transition: 'all 0.2s',
      display: 'flex',
      alignItems: 'center',
      gap: '4px'
    },
    acceptBtn: {
      backgroundColor: '#2563EB',
      color: '#ffffff'
    },
    completeBtn: {
      backgroundColor: '#10B981',
      color: '#ffffff'
    },
    viewBtn: {
      backgroundColor: '#E2E8F0',
      color: '#0F172A'
    },
    noBookings: {
      textAlign: 'center',
      padding: '60px 20px',
      color: '#94A3B8'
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
    modal: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000
    },
    modalContent: {
      backgroundColor: '#ffffff',
      borderRadius: '16px',
      padding: '32px',
      maxWidth: '600px',
      width: '90%',
      maxHeight: '80vh',
      overflow: 'auto'
    },
    modalTitle: {
      fontSize: '20px',
      fontWeight: '600',
      marginBottom: '16px'
    },
    detailRow: {
      display: 'flex',
      padding: '8px 0',
      borderBottom: '1px solid #F1F5F9'
    },
    detailLabel: {
      width: '120px',
      color: '#64748B',
      fontSize: '14px'
    },
    detailValue: {
      flex: 1,
      color: '#0F172A',
      fontSize: '14px',
      fontWeight: '500'
    }
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <Loader2 size={40} style={{ animation: 'spin 1s linear infinite', color: '#2563EB' }} />
        <span style={{ marginLeft: '12px' }}>Loading bookings...</span>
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
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <Link to="/partner/dashboard" style={styles.backLink}>
          <ChevronLeft size={16} />
          Back to Dashboard
        </Link>
        <h1 style={styles.title}>
          <Calendar size={28} color="#2563EB" />
          All Bookings
        </h1>
        <p style={styles.subtitle}>
          Manage all your bookings from one place
        </p>
      </div>

      {/* Stats */}
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={styles.statValue}>{stats.total}</div>
          <div style={styles.statLabel}>Total</div>
        </div>
        <div style={styles.statCard}>
          <div style={{ ...styles.statValue, color: '#D97706' }}>{stats.pending}</div>
          <div style={styles.statLabel}>Pending</div>
        </div>
        <div style={styles.statCard}>
          <div style={{ ...styles.statValue, color: '#2563EB' }}>{stats.confirmed}</div>
          <div style={styles.statLabel}>Confirmed</div>
        </div>
<div style={styles.statCard}>
  <div style={{ ...styles.statValue, color: '#F59E0B' }}>
    {stats.onTheWay}
  </div>
  <div style={styles.statLabel}>On The Way</div>
</div>

        <div style={styles.statCard}>
          <div style={{ ...styles.statValue, color: '#059669' }}>{stats.completed}</div>
          <div style={styles.statLabel}>Completed</div>
        </div>
        <div style={styles.statCard}>
          <div style={{ ...styles.statValue, color: '#DC2626' }}>{stats.cancelled}</div>
          <div style={styles.statLabel}>Cancelled</div>
        </div>
      </div>

      {/* Controls */}
      <div style={styles.controls}>
        <div style={styles.searchBox}>
          <Search size={18} color="#94A3B8" />
          <input
            type="text"
            placeholder="Search by customer, vehicle, or booking ID..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            style={styles.searchInput}
          />
        </div>
        <div style={styles.filterGroup}>
          {['all', 'pending', 'confirmed', 'on_the_way', 'completed', 'cancelled'].map((status) => (
            <button
              key={status}
              style={{
                ...styles.filterBtn,
                ...(filter === status ? styles.filterBtnActive : {})
              }}
              onClick={() => setFilter(status)}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Bookings Table */}
      <div style={styles.card}>
        <div style={styles.tableHeader}>
          <span>Customer / Vehicle</span>
          <span>Date & Time</span>
          <span>Status</span>
          <span>Amount</span>
          <span>Actions</span>
        </div>

        {filteredBookings.length === 0 ? (
          <div style={styles.noBookings}>
            <p>No bookings found</p>
          </div>
        ) : (
          filteredBookings.map((booking) => (
            <div
              key={booking._id}
              style={styles.bookingRow}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F8FAFC'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
            >
              <div style={styles.customerInfo}>
         <span style={styles.customerName}>
  {booking.customerName ||
    (
      booking.userId
        ? `${booking.userId.firstName || ''} ${booking.userId.lastName || ''}`.trim()
        : ''
    ) ||
    'Customer'}
</span>

                <span style={styles.customerDetails}>
                  🚗 {booking.vehicleMake} {booking.vehicleModel} • {booking.vehicleRegistration}
                </span>
                <span style={styles.customerDetails}>
                  📱 {booking.userId?.phone || booking.phone || 'N/A'}
                </span>
              </div>
              <div>
                <div style={styles.vehicleInfo}>
                  {booking.bookingDate ? new Date(booking.bookingDate).toLocaleDateString() : 'N/A'}
                </div>
                <div style={styles.bookingMeta}>{booking.bookingTime || 'N/A'}</div>
              </div>
              <div>{getStatusBadge(booking.status)}</div>
              <div>
                <div style={styles.amount}>£{booking.totalAmount || 0}</div>
                <div style={styles.bookingMeta}>
                  {booking.selectedServices?.length || 0} services
                </div>
              </div>
              <div style={styles.actions}>
                {booking.status === 'pending' && (
                  <button
                    onClick={() => handleAcceptBooking(booking._id)}
                    style={{
                      ...styles.actionBtn,
                      ...styles.acceptBtn
                    }}
                    disabled={actionLoading === booking._id}
                  >
                    {actionLoading === booking._id ? (
                      <Loader2 size={14} style={{ animation: 'spin 1s linear infinite' }} />
                    ) : (
                      <Check size={14} />
                    )}
                    Accept
                  </button>
                )}
                {booking.status === 'confirmed' && (
  <button
    onClick={() => handleStartJourney(booking._id)}
    style={{
      ...styles.actionBtn,
      backgroundColor: '#F59E0B',
      color: '#ffffff'
    }}
    disabled={actionLoading === booking._id}
  >
    <MapPin size={14} />
    Start Journey
  </button>
)}
{booking.status === 'on_the_way' && (
  <button
    onClick={() => handleArrived(booking._id)}
    style={{
      ...styles.actionBtn,
      backgroundColor: '#16A34A',
      color: '#ffffff'
    }}
    disabled={actionLoading === booking._id}
  >
    {actionLoading === booking._id ? (
      <Loader2
        size={14}
        style={{
          animation: 'spin 1s linear infinite'
        }}
      />
    ) : (
      <MapPin size={14} />
    )}

    Arrived
  </button>
)}

{booking.status === 'arrived' && (
  <button
    onClick={() => handleCompleteBooking(booking._id)}
    style={{
      ...styles.actionBtn,
      ...styles.completeBtn
    }}
    disabled={actionLoading === booking._id}
  >
    {actionLoading === booking._id ? (
      <Loader2
        size={14}
        style={{
          animation: 'spin 1s linear infinite'
        }}
      />
    ) : (
      <ThumbsUp size={14} />
    )}

    Complete
  </button>
)}

                <button
                  onClick={() => {
                    setSelectedBooking(booking);
                    setShowDetails(true);
                  }}
                  style={{
                    ...styles.actionBtn,
                    ...styles.viewBtn
                  }}
                >
                  <Eye size={14} />
                  View
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Booking Details Modal */}
      {showDetails && selectedBooking && (
        <div style={styles.modal} onClick={() => setShowDetails(false)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <h3 style={styles.modalTitle}>Booking Details</h3>
            
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>Booking ID</span>
              <span style={styles.detailValue}>#{selectedBooking._id?.slice(-6)}</span>
            </div>
            
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>Status</span>
              <span style={styles.detailValue}>{getStatusBadge(selectedBooking.status)}</span>
            </div>
            
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>Customer</span>
            <span style={styles.detailValue}>
  {selectedBooking.customerName ||
    (
      selectedBooking.userId
        ? `${selectedBooking.userId.firstName || ''} ${selectedBooking.userId.lastName || ''}`.trim()
        : ''
    ) ||
    'Customer'}
</span>
            </div>
            
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>Email</span>
              <span style={styles.detailValue}>{selectedBooking.customerEmail ||
  selectedBooking.userId?.email ||
  selectedBooking.email ||
  'N/A'}</span>
            </div>
            
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>Phone</span>
              <span style={styles.detailValue}>{selectedBooking.customerPhone ||
  selectedBooking.userId?.phone ||
  selectedBooking.phone ||
  'N/A'}</span>
            </div>
            
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>Vehicle</span>
              <span style={styles.detailValue}>
                {selectedBooking.vehicleMake} {selectedBooking.vehicleModel} ({selectedBooking.vehicleRegistration})
              </span>
            </div>
            
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>Colour</span>
              <span style={styles.detailValue}>{selectedBooking.vehicleColour || 'N/A'}</span>
            </div>
            
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>Size</span>
              <span style={styles.detailValue}>{selectedBooking.vehicleSize || 'Standard'}</span>
            </div>
            
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>Date & Time</span>
              <span style={styles.detailValue}>
                {selectedBooking.bookingDate ? new Date(selectedBooking.bookingDate).toLocaleDateString() : 'N/A'} • {selectedBooking.bookingTime || 'N/A'}
              </span>
            </div>
            
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>Address</span>
              <span style={styles.detailValue}>
                {selectedBooking.address_line1 || selectedBooking.address || 'N/A'}
                {selectedBooking.city && `, ${selectedBooking.city}`}
                {selectedBooking.postcode && `, ${selectedBooking.postcode}`}
              </span>
            </div>
            
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>Services</span>
              <span style={styles.detailValue}>
                {selectedBooking.selectedServices?.map(s => s.name).join(', ') || 'N/A'}
              </span>
            </div>
            
            <div style={styles.detailRow}>
              <span style={styles.detailLabel}>Total Amount</span>
              <span style={{ ...styles.detailValue, fontSize: '18px', color: '#2563EB' }}>
                £{selectedBooking.totalAmount || 0}
              </span>
            </div>
            
            {selectedBooking.notes && (
              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Notes</span>
                <span style={styles.detailValue}>{selectedBooking.notes}</span>
              </div>
            )}
            
            <div style={{ marginTop: '20px', display: 'flex', gap: '12px', justifyContent: 'flex-end' }}>
              <button
                onClick={() => setShowDetails(false)}
                style={{
                  padding: '8px 20px',
                  borderRadius: '8px',
                  border: '1px solid #E2E8F0',
                  backgroundColor: '#ffffff',
                  cursor: 'pointer'
                }}
              >
                Close
              </button>
            </div>
          </div>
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

export default PartnerBookings;