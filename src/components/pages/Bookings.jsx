import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import api from "../../services/api";
import { 
  Calendar, 
  MapPin, 
  Clock, 
  ChevronLeft,
  XCircle,
  AlertCircle,
  CheckCircle,
  Clock as ClockIcon,
  Loader2,
  Car,
  Search,
  Filter,
  Navigation,
  Eye,
  Plus
} from "lucide-react";

const Bookings = () => {
  const navigate = useNavigate();
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    fetchBookings();
  }, []);

  const fetchBookings = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = sessionStorage.getItem('authToken');
      const response = await api.get('/api/bookings/my-bookings', {
        headers: {
          'Authorization': token ? `Bearer ${token}` : undefined
        },
        withCredentials: true
      });
      
      if (response.data.success) {
        setBookings(response.data.data || []);
      } else {
        setError('Failed to load bookings');
      }
    } catch (error) {
      console.error('Error fetching bookings:', error);
      setError(error.response?.data?.message || 'Failed to load bookings');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: { backgroundColor: "#FEF3C7", color: "#D97706", icon: <ClockIcon size={13} />, label: 'Pending' },
      confirmed: { backgroundColor: "#DBEAFE", color: "#2563EB", icon: <CheckCircle size={13} />, label: 'Confirmed' },
      in_progress: { backgroundColor: "#E0E7FF", color: "#3730A3", icon: <Loader2 size={13} className="spinner" />, label: 'In Progress' },
      completed: { backgroundColor: "#D1FAE5", color: "#059669", icon: <CheckCircle size={13} />, label: 'Completed' },
      cancelled: { backgroundColor: "#FEE2E2", color: "#DC2626", icon: <XCircle size={13} />, label: 'Cancelled' },
    };
    return styles[status] || styles.pending;
  };

  const getFilteredBookings = () => {
    let filtered = bookings;
    
    // Filter by status
    if (filter !== 'all') {
      filtered = filtered.filter(b => b.status === filter);
    }
    
    // Filter by search term
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(b => {
        const vehicle = `${b.vehicleMake || ''} ${b.vehicleModel || ''} ${b.vehicleRegistration || ''}`.toLowerCase();
        const address = `${b.address_line1 || ''} ${b.address || ''}`.toLowerCase();
        return vehicle.includes(term) || address.includes(term) || (b._id || '').includes(term);
      });
    }
    
    return filtered;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Date not set';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  // ✅ NEW: Get tracking link
  const getTrackingLink = (bookingId) => {
    return `/track/${bookingId}`;
  };

  // ✅ NEW: Check if booking can be tracked (confirmed or in_progress)
  const canTrack = (status) => {
    return status === 'confirmed' || status === 'in_progress';
  };

  const filteredBookings = getFilteredBookings();

  const styles = {
    page: {
      background: "#F7F8FA",
      minHeight: "100vh",
      fontFamily: "'DM Sans', sans-serif",
    },
    container: {
      maxWidth: "960px",
      margin: "0 auto",
      padding: "36px 24px 64px",
      marginTop: "60px",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "start",
      marginBottom: "22px",
      flexWrap: "wrap",
      gap: "16px",
    },
    headerLeft: {
      display: "flex",
      flexDirection: "column",
      gap: "5px",
    },
    backLink: {
      display: "inline-flex",
      alignItems: "center",
      gap: "6px",
      color: "#667085",
      textDecoration: "none",
      fontSize: "13.5px",
      fontWeight: "600",
      transition: "color 0.15s ease",
    },
    title: {
      fontSize: "26px",
      fontWeight: "800",
      color: "#0F172A",
      margin: 0,
      letterSpacing: "-0.01em",
    },
    subtitle: {
      fontSize: "13.5px",
      color: "#667085",
      margin: 0,
    },
    controls: {
      display: "flex",
      gap: "12px",
      alignItems: "center",
      flexWrap: "wrap",
      width: "100%",
      marginBottom: "20px",
    },
    searchBox: {
      display: "flex",
      alignItems: "center",
      gap: "8px",
      backgroundColor: "#ffffff",
      padding: "10px 14px",
      borderRadius: "12px",
      border: "1.5px solid #E4E8EE",
      flex: 1,
      minWidth: "200px",
      transition: "border-color 0.15s ease",
    },
    searchInput: {
      border: "none",
      outline: "none",
      fontSize: "13.5px",
      flex: 1,
      backgroundColor: "transparent",
      color: "#101828",
    },
    filterGroup: {
      display: "flex",
      gap: "4px",
      backgroundColor: "#ffffff",
      padding: "4px",
      borderRadius: "12px",
      border: "1.5px solid #E4E8EE",
      flexWrap: "wrap",
    },
    filterBtn: {
      padding: "7px 14px",
      borderRadius: "9px",
      border: "none",
      fontSize: "12.5px",
      fontWeight: "600",
      cursor: "pointer",
      transition: "all 0.15s ease",
      backgroundColor: "transparent",
      color: "#667085",
    },
    filterBtnActive: {
      backgroundColor: "#2563EB",
      color: "#ffffff",
    },
    newBookingBtn: {
      padding: "10px 20px",
      backgroundColor: "#2563EB",
      color: "#ffffff",
      borderRadius: "12px",
      textDecoration: "none",
      fontWeight: "600",
      fontSize: "13.5px",
      transition: "background-color 0.15s ease",
      display: "flex",
      alignItems: "center",
      gap: "6px",
      border: "none",
      cursor: "pointer",
      boxShadow: "0 2px 8px rgba(37,99,235,0.24)",
    },
    bookingCard: {
      backgroundColor: "#ffffff",
      padding: "18px 20px",
      borderRadius: "16px",
      border: "1px solid #EEF1F5",
      marginBottom: "12px",
      transition: "border-color 0.2s ease, box-shadow 0.2s ease, transform 0.2s ease",
      cursor: "pointer",
      boxShadow: "0 1px 2px rgba(16,24,40,0.04)",
    },
    bookingHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "start",
      marginBottom: "10px",
      gap: "12px",
      flexWrap: "wrap",
    },
    bookingInfo: {
      display: "flex",
      flexDirection: "column",
      gap: "5px",
      flex: 1,
    },
    serviceName: {
      fontSize: "15.5px",
      fontWeight: "700",
      color: "#0F172A",
      display: "flex",
      alignItems: "center",
      gap: "8px",
      flexWrap: "wrap",
    },
    vehicleInfo: {
      fontSize: "13px",
      color: "#667085",
      display: "flex",
      alignItems: "center",
      gap: "6px",
      flexWrap: "wrap",
    },
    bookingRight: {
      display: "flex",
      flexDirection: "column",
      alignItems: "flex-end",
      gap: "7px",
    },
    price: {
      fontSize: "17px",
      fontWeight: "800",
      color: "#2563EB",
    },
    statusBadge: {
      display: "inline-flex",
      alignItems: "center",
      gap: "5px",
      padding: "4px 12px",
      borderRadius: "50px",
      fontSize: "11.5px",
      fontWeight: "700",
    },
    bookingDetails: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))",
      gap: "10px",
      marginTop: "12px",
      paddingTop: "12px",
      borderTop: "1px solid #F1F4F8",
    },
    detailItem: {
      display: "flex",
      alignItems: "center",
      gap: "8px",
      fontSize: "13px",
      color: "#667085",
    },
    detailValue: {
      color: "#101828",
      fontWeight: "600",
    },
    bookingActions: {
      display: "flex",
      gap: "8px",
      marginTop: "12px",
      paddingTop: "12px",
      borderTop: "1px solid #F1F4F8",
      flexWrap: "wrap",
    },
    actionBtn: {
      padding: "7px 14px",
      borderRadius: "9px",
      border: "none",
      fontSize: "12.5px",
      fontWeight: "600",
      cursor: "pointer",
      transition: "background-color 0.15s ease",
      display: "flex",
      alignItems: "center",
      gap: "6px",
      textDecoration: "none",
    },
    trackBtn: {
      backgroundColor: "#8B5CF6",
      color: "#ffffff",
    },
    viewBtn: {
      backgroundColor: "#F1F4F8",
      color: "#101828",
    },
    noBookings: {
      textAlign: "center",
      padding: "56px 20px",
      backgroundColor: "#ffffff",
      borderRadius: "18px",
      border: "1.5px dashed #D6DEEB",
    },
    noBookingsIcon: {
      marginBottom: "14px",
    },
    loadingContainer: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "60px 20px",
      gap: "14px",
    },
    errorContainer: {
      textAlign: "center",
      padding: "40px 20px",
      backgroundColor: "#FEF2F2",
      borderRadius: "14px",
      border: "1px solid #FCA5A5",
    },
    errorText: {
      color: "#DC2626",
      fontSize: "13.5px",
    },
    retryBtn: {
      marginTop: "12px",
      padding: "9px 22px",
      backgroundColor: "#DC2626",
      color: "#ffffff",
      border: "none",
      borderRadius: "10px",
      cursor: "pointer",
      fontSize: "13.5px",
      fontWeight: "600",
      transition: "background-color 0.15s ease",
    },
    bookingId: {
      fontSize: "11.5px",
      color: "#98A2B3",
      fontFamily: "monospace",
    },
  };

  // Loading State
  if (loading) {
    return (
      <div style={styles.page}>
        <div style={styles.container}>
          <div style={styles.loadingContainer}>
            <Loader2 size={36} className="spinner" color="#2563EB" />
            <p style={{ color: "#667085", fontSize: "13.5px" }}>Loading your bookings...</p>
          </div>
        </div>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } } .spinner { animation: spin 1s linear infinite; }`}</style>
      </div>
    );
  }

  // Error State
  if (error) {
    return (
      <div style={styles.page}>
        <div style={styles.container}>
          <div style={styles.errorContainer}>
            <AlertCircle size={36} color="#DC2626" />
            <h3 style={{ color: "#0F172A", marginTop: "12px", fontSize: "16px" }}>Something went wrong</h3>
            <p style={styles.errorText}>{error}</p>
            <button 
              style={styles.retryBtn}
              onClick={fetchBookings}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#B91C1C"}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#DC2626"}
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        .spinner { animation: spin 1s linear infinite; }
        .bk-search:focus-within { border-color: #2563EB !important; }
      `}</style>
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerLeft}>
            <Link 
              to="/dashboard" 
              style={styles.backLink}
              onMouseEnter={(e) => e.currentTarget.style.color = "#2563EB"}
              onMouseLeave={(e) => e.currentTarget.style.color = "#667085"}
            >
              <ChevronLeft size={15} />
              Back to dashboard
            </Link>
            <h1 style={styles.title}>My Bookings</h1>
            <p style={styles.subtitle}>
              {bookings.length} booking{bookings.length !== 1 ? 's' : ''} total
            </p>
          </div>
        </div>

        {/* Controls */}
        <div style={styles.controls}>
          {/* Search */}
          <div className="bk-search" style={styles.searchBox}>
            <Search size={16} color="#98A2B3" />
            <input
              type="text"
              placeholder="Search by vehicle, address, or ID..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={styles.searchInput}
            />
          </div>

          {/* Filters */}
          <div style={styles.filterGroup}>
            {['all', 'pending', 'confirmed', 'in_progress', 'completed', 'cancelled'].map((status) => (
              <button
                key={status}
                style={{
                  ...styles.filterBtn,
                  ...(filter === status ? styles.filterBtnActive : {}),
                }}
                onClick={() => setFilter(status)}
              >
                {status === 'all' ? 'All' : status.charAt(0).toUpperCase() + status.slice(1).replace('_', ' ')}
              </button>
            ))}
          </div>

          <Link 
            to="/booking" 
            style={styles.newBookingBtn}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#1D4ED8"}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#2563EB"}
          >
            <Plus size={15} /> New Booking
          </Link>
        </div>

        {/* Bookings List */}
        {filteredBookings.length > 0 ? (
          filteredBookings.map((booking) => {
            const status = getStatusBadge(booking.status);
            return (
              <div 
                key={booking._id} 
                style={styles.bookingCard}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "#2563EB";
                  e.currentTarget.style.boxShadow = "0 8px 20px rgba(37, 99, 235, 0.1)";
                  e.currentTarget.style.transform = "translateY(-2px)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "#EEF1F5";
                  e.currentTarget.style.boxShadow = "0 1px 2px rgba(16,24,40,0.04)";
                  e.currentTarget.style.transform = "translateY(0)";
                }}
              >
                <div style={styles.bookingHeader}>
                  <div style={styles.bookingInfo}>
                    <div style={styles.serviceName}>
                      <Car size={16} color="#2563EB" />
                      {booking.vehicleMake} {booking.vehicleModel}
                      <span style={styles.bookingId}>
                        #{booking._id?.slice(-8).toUpperCase()}
                      </span>
                    </div>
                    <div style={styles.vehicleInfo}>
                      <span>{booking.vehicleRegistration}</span>
                      <span>•</span>
                      <span>{booking.vehicleColour}</span>
                      <span>•</span>
                      <span>
                        {booking.vehicleSize === 'small' ? 'Small' : 
                         booking.vehicleSize === 'large' ? 'Large SUV' : 'Premium'}
                      </span>
                    </div>
                  </div>
                  <div style={styles.bookingRight}>
                    <div style={styles.price}>£{booking.totalAmount || 0}</div>
                    <span style={{
                      ...styles.statusBadge,
                      backgroundColor: status.backgroundColor,
                      color: status.color,
                    }}>
                      {status.icon}
                      {status.label}
                    </span>
                  </div>
                </div>

                <div style={styles.bookingDetails}>
                  <div style={styles.detailItem}>
                    <Calendar size={15} />
                    {formatDate(booking.bookingDate)}
                  </div>
                  <div style={styles.detailItem}>
                    <Clock size={15} />
                    {booking.bookingTime || 'Time not set'}
                  </div>
                  <div style={styles.detailItem}>
                    <MapPin size={15} />
                    <span style={styles.detailValue}>
                      {booking.address_line1 || booking.address || 'Address not set'}
                    </span>
                  </div>
                  <div style={styles.detailItem}>
                    <span style={{ color: "#98A2B3" }}>Services:</span>
                    <span style={styles.detailValue}>
                      {booking.selectedServices?.length || 0} selected
                    </span>
                  </div>
                </div>

                {/* ✅ NEW: Booking Actions */}
                <div style={styles.bookingActions}>
                  {/* Track Button - Only for confirmed/in_progress bookings */}
                  {canTrack(booking.status) && (
                    <Link
                      to={getTrackingLink(booking._id)}
                      style={{
                        ...styles.actionBtn,
                        ...styles.trackBtn,
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#7C3AED"}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#8B5CF6"}
                    >
                      <Navigation size={13} />
                      Track Live
                    </Link>
                  )}
                  
                  {/* View Details Button */}
                  <Link
                    to={`/bookings/${booking._id}`}
                    style={{
                      ...styles.actionBtn,
                      ...styles.viewBtn,
                    }}
                    onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#E4E8EE"}
                    onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#F1F4F8"}
                  >
                    <Eye size={13} />
                    View Details
                  </Link>
                </div>
              </div>
            );
          })
        ) : (
          <div style={styles.noBookings}>
            <div style={styles.noBookingsIcon}>
              <Calendar size={44} color="#B8C4D9" />
            </div>
            <h3 style={{ color: "#0F172A", marginTop: "8px", fontSize: "16px" }}>
              {filter === 'all' && !searchTerm ? 'No bookings yet' : 
               searchTerm ? 'No bookings match your search' :
               `No ${filter} bookings`}
            </h3>
            <p style={{ color: "#667085", maxWidth: "400px", margin: "8px auto 0", fontSize: "13.5px" }}>
              {filter === 'all' && !searchTerm 
                ? 'Book your first car wash today and experience professional service at your doorstep.'
                : searchTerm 
                  ? 'Try adjusting your search terms or filters.'
                  : `You don't have any ${filter} bookings at the moment.`}
            </p>
            {filter === 'all' && !searchTerm && (
              <Link 
                to="/booking" 
                style={{
                  display: "inline-flex",
                  alignItems: "center",
                  gap: "6px",
                  marginTop: "20px",
                  padding: "10px 26px",
                  backgroundColor: "#2563EB",
                  color: "#ffffff",
                  borderRadius: "12px",
                  textDecoration: "none",
                  fontWeight: "600",
                  fontSize: "13.5px",
                  transition: "background-color 0.15s ease",
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#1D4ED8"}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#2563EB"}
              >
                <Plus size={15} /> Book now
              </Link>
            )}
            {(filter !== 'all' || searchTerm) && (
              <button
                style={{
                  marginTop: "20px",
                  padding: "10px 26px",
                  backgroundColor: "#ffffff",
                  color: "#101828",
                  borderRadius: "12px",
                  border: "1.5px solid #E4E8EE",
                  cursor: "pointer",
                  fontWeight: "600",
                  fontSize: "13.5px",
                  transition: "border-color 0.15s ease, background-color 0.15s ease",
                }}
                onClick={() => {
                  setFilter('all');
                  setSearchTerm('');
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.backgroundColor = "#F8FAFC";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.backgroundColor = "#ffffff";
                }}
              >
                Clear Filters
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

export default Bookings;