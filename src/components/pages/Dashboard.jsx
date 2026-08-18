// components/pages/Dashboard.jsx
import React, { useContext, useState, useEffect } from "react";
import { AuthContext } from "../../context/AuthContext";
import api from "../../services/api";
import { 
  Car, 
  Calendar, 
  Clock, 
  MapPin, 
  Star, 
  ShoppingBag,
  History,
  CreditCard,
  Shield,
  Bell,
  ArrowRight,
  Plus,
  CheckCircle,
  XCircle,
  Clock as ClockIcon,
  Loader2,
  Navigation,
  AlertCircle
} from "lucide-react";
import { Link } from "react-router-dom";

const Dashboard = () => {
  const { user } = useContext(AuthContext);
  const [bookings, setBookings] = useState([]);
  const [upcomingBookings, setUpcomingBookings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({
    totalBookings: 0,
    completed: 0,
    upcoming: 0,
    cancelled: 0,
    paid: 0,
    pendingPayment: 0
  });
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const token = sessionStorage.getItem('authToken');
      const response = await api.get('/api/bookings/my-bookings', {
        headers: {
          'Authorization': token ? `Bearer ${token}` : undefined
        },
        withCredentials: true
      });
      
      const allBookings = response.data.data || [];
      setBookings(allBookings);

      // Calculate stats
      const completed = allBookings.filter(b => b.status === 'completed').length;
      const upcoming = allBookings.filter(b => 
        b.status === 'pending' || b.status === 'confirmed'
      ).length;
      const cancelled = allBookings.filter(b => b.status === 'cancelled').length;
      
      const paid = allBookings.filter(b => b.paymentStatus === 'paid').length;
      const pendingPayment = allBookings.filter(b => b.paymentStatus === 'pending').length;

      setStats({
        totalBookings: allBookings.length,
        completed,
        upcoming,
        cancelled,
        paid,
        pendingPayment
      });

      // Get upcoming bookings (next 3)
      const upcomingList = allBookings
        .filter(b => b.status === 'pending' || b.status === 'confirmed')
        .slice(0, 3);
      setUpcomingBookings(upcomingList);
      
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError(error.response?.data?.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadgeStyle = (status) => {
    const styles = {
      confirmed: { backgroundColor: "#DBEAFE", color: "#2563EB" },
      pending: { backgroundColor: "#FEF3C7", color: "#D97706" },
      completed: { backgroundColor: "#D1FAE5", color: "#059669" },
      cancelled: { backgroundColor: "#FEE2E2", color: "#DC2626" },
      in_progress: { backgroundColor: "#E0E7FF", color: "#3730A3" },
    };
    return styles[status] || styles.pending;
  };

  const getPaymentBadge = (paymentStatus) => {
    const styles = {
      paid: { bg: '#D1FAE5', color: '#065F46', label: '✅ Paid' },
      pending: { bg: '#FEF3C7', color: '#92400E', label: '⏳ Pending' },
      failed: { bg: '#FEE2E2', color: '#991B1B', label: '❌ Failed' },
      refunded: { bg: '#FEE2E2', color: '#991B1B', label: '↩️ Refunded' },
    };
    const style = styles[paymentStatus] || styles.pending;
    return (
      <span style={{
        padding: '2px 10px',
        borderRadius: '12px',
        backgroundColor: style.bg,
        color: style.color,
        fontSize: '11px',
        fontWeight: '500',
        marginLeft: '6px'
      }}>
        {style.label}
      </span>
    );
  };

  const getStatusLabel = (status) => {
    const labels = {
      confirmed: 'Confirmed',
      pending: 'Pending',
      completed: 'Completed',
      cancelled: 'Cancelled',
      in_progress: 'In Progress'
    };
    return labels[status] || status;
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Date not set';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-GB', {
      weekday: 'short',
      day: 'numeric',
      month: 'short',
      year: 'numeric'
    });
  };

  const needsPayment = (booking) => {
    return booking.paymentStatus === 'pending' && 
           booking.status !== 'cancelled' && 
           booking.status !== 'completed';
  };

  // ✅ Get payment action button - FIXED
  const getPaymentAction = (booking) => {
    if (booking.paymentStatus === 'paid') {
      return (
        <span style={{ 
          fontSize: '11px', 
          color: '#059669',
          display: 'flex',
          alignItems: 'center',
          gap: '4px'
        }}>
          <CheckCircle size={12} /> Paid
        </span>
      );
    } else if (needsPayment(booking)) {
      return (
        <Link 
          to={`/checkout/${booking._id}`}
          style={{
            fontSize: '11px',
            color: '#ffffff',
            fontWeight: '500',
            textDecoration: 'none',
            padding: '4px 14px',
            backgroundColor: '#2563EB',
            borderRadius: '6px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '4px',
            transition: 'all 0.2s'
          }}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#1D4ED8';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = '#2563EB';
          }}
        >
          <CreditCard size={12} /> Pay Now
        </Link>
      );
    }
    return null;
  };

  // ✅ Stat card config — icon, colors and label per stat, keeps render below simple
  const statCardsConfig = [
    { key: 'totalBookings', label: 'Total Bookings', icon: ShoppingBag, color: '#2563EB', tint: '#EFF6FF' },
    { key: 'completed', label: 'Completed', icon: CheckCircle, color: '#059669', tint: '#ECFDF5' },
    { key: 'upcoming', label: 'Upcoming', icon: ClockIcon, color: '#D97706', tint: '#FFFBEB' },
    { key: 'cancelled', label: 'Cancelled', icon: XCircle, color: '#DC2626', tint: '#FEF2F2' },
    { key: 'paid', label: 'Paid', icon: CreditCard, color: '#059669', tint: '#ECFDF5' },
    { key: 'pendingPayment', label: 'Pending Payment', icon: CreditCard, color: '#D97706', tint: '#FFFBEB' },
  ];

  const quickActionsConfig = [
    { to: '/booking', label: 'Book New Wash', icon: Plus, color: '#2563EB', tint: '#EFF6FF' },
    { to: '/bookings', label: 'My Bookings', icon: Calendar, color: '#2563EB', tint: '#EFF6FF' },
    { to: '/car-wash-locator', label: 'Find Car Wash', icon: MapPin, color: '#2563EB', tint: '#EFF6FF' },
  ];

  const styles = {
    page: {
      background: "#F7F8FA",
      minHeight: "100vh",
      fontFamily: "'DM Sans', sans-serif",
    },
    container: {
      maxWidth: "1180px",
      margin: "0 auto",
      padding: "36px 24px 64px",
      marginTop: "70px",
      textAlign: "left",
    },
    welcomeSection: {
      marginBottom: "28px",
    },
    greeting: {
      fontSize: "26px",
      fontWeight: "800",
      color: "#0F172A",
      letterSpacing: "-0.01em",
      margin: 0,
    },
    subGreeting: {
      fontSize: "14.5px",
      color: "#667085",
      marginTop: "5px",
    },
    statsGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))",
      gap: "14px",
      marginBottom: "28px",
    },
    statCard: {
      backgroundColor: "#ffffff",
      padding: "16px 18px",
      borderRadius: "14px",
      border: "1px solid #EEF1F5",
      boxShadow: "0 1px 2px rgba(16,24,40,0.04)",
      transition: "border-color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease",
    },
    statIconBadge: {
      width: "34px",
      height: "34px",
      borderRadius: "10px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      marginBottom: "10px",
    },
    statLabel: {
      fontSize: "12.5px",
      color: "#667085",
      fontWeight: "500",
    },
    statValue: {
      fontSize: "24px",
      fontWeight: "700",
      color: "#0F172A",
      marginTop: "2px",
      letterSpacing: "-0.01em",
    },
    quickActions: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))",
      gap: "14px",
      marginBottom: "32px",
    },
    quickActionBtn: {
      padding: "18px 16px",
      backgroundColor: "#ffffff",
      borderRadius: "14px",
      border: "1px solid #EEF1F5",
      textDecoration: "none",
      color: "#0F172A",
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      gap: "10px",
      transition: "border-color 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease",
      cursor: "pointer",
    },
    quickActionIconBadge: {
      width: "42px",
      height: "42px",
      borderRadius: "12px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    },
    quickActionLabel: {
      fontSize: "13.5px",
      fontWeight: "600",
    },
    sectionHeader: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      marginBottom: "14px",
    },
    sectionTitle: {
      fontSize: "18px",
      fontWeight: "700",
      color: "#0F172A",
      margin: 0,
    },
    viewAllLink: {
      color: "#2563EB",
      textDecoration: "none",
      fontWeight: "600",
      fontSize: "13.5px",
      display: "flex",
      alignItems: "center",
      gap: "4px",
    },
    bookingCard: {
      backgroundColor: "#ffffff",
      padding: "14px 18px",
      borderRadius: "14px",
      border: "1px solid #EEF1F5",
      marginBottom: "10px",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
      flexWrap: "wrap",
      gap: "10px",
      transition: "border-color 0.15s ease, box-shadow 0.15s ease",
    },
    bookingInfo: {
      display: "flex",
      flexDirection: "column",
      gap: "5px",
      flex: 1,
      minWidth: "200px",
      cursor: "pointer",
    },
    bookingDate: {
      fontSize: "14.5px",
      fontWeight: "700",
      color: "#0F172A",
    },
    bookingDetails: {
      fontSize: "12.5px",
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
      minWidth: "100px",
    },
    statusBadge: {
      padding: "4px 12px",
      borderRadius: "50px",
      fontSize: "11.5px",
      fontWeight: "700",
    },
    loadingContainer: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      minHeight: "400px",
      gap: "14px",
    },
    errorContainer: {
      textAlign: "center",
      padding: "40px 20px",
      backgroundColor: "#FEF2F2",
      borderRadius: "14px",
      border: "1px solid #FCA5A5",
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
    noBookings: {
      textAlign: "center",
      padding: "44px 20px",
      backgroundColor: "#FCFCFD",
      borderRadius: "14px",
      border: "1.5px dashed #E4E8EE",
    },
    badgesContainer: {
      display: "flex",
      alignItems: "center",
      gap: "4px",
      flexWrap: "wrap",
    },
  };

  // Loading State
  if (loading) {
    return (
      <div style={styles.page}>
        <div style={styles.container}>
          <div style={styles.loadingContainer}>
            <Loader2 size={36} style={{ animation: 'spin 1s linear infinite', color: '#2563EB' }} />
            <p style={{ color: "#667085", fontSize: "14px" }}>Loading your dashboard...</p>
          </div>
        </div>
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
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
            <p style={{ color: "#DC2626", fontSize: "13.5px" }}>{error}</p>
            <button 
              style={styles.retryBtn}
              onClick={fetchDashboardData}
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
      <div style={styles.container} className="dash-fade-in">
        {/* Welcome Section */}
        <div style={styles.welcomeSection}>
          <h1 style={styles.greeting}>
            Welcome back, {user?.firstName || 'User'} 👋
          </h1>
          <p style={styles.subGreeting}>
            Ready to get your car washed? Book now and we'll come to you.
          </p>
        </div>

        {/* Stats Grid */}
        <div style={styles.statsGrid}>
          {statCardsConfig.map(({ key, label, icon: Icon, color, tint }) => (
            <div
              key={key}
              style={styles.statCard}
              className="dash-stat-card"
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#D6DEEB";
                e.currentTarget.style.boxShadow = "0 4px 14px rgba(16,24,40,0.06)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#EEF1F5";
                e.currentTarget.style.boxShadow = "0 1px 2px rgba(16,24,40,0.04)";
              }}
            >
              <div style={{ ...styles.statIconBadge, backgroundColor: tint }}>
                <Icon size={17} color={color} />
              </div>
              <div style={styles.statLabel}>{label}</div>
              <div style={styles.statValue}>{stats[key]}</div>
            </div>
          ))}
        </div>

        {/* Quick Actions */}
        <div style={styles.quickActions}>
          {quickActionsConfig.map(({ to, label, icon: Icon, color, tint }) => (
            <Link
              key={to}
              to={to}
              style={styles.quickActionBtn}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#2563EB";
                e.currentTarget.style.boxShadow = "0 6px 16px rgba(37,99,235,0.1)";
                e.currentTarget.style.transform = "translateY(-1px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#EEF1F5";
                e.currentTarget.style.boxShadow = "none";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <div style={{ ...styles.quickActionIconBadge, backgroundColor: tint }}>
                <Icon size={20} color={color} />
              </div>
              <span style={styles.quickActionLabel}>{label}</span>
            </Link>
          ))}
          {upcomingBookings.length > 0 && (
            <Link
              to={`/track/${upcomingBookings[0]._id}`}
              style={styles.quickActionBtn}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = "#8B5CF6";
                e.currentTarget.style.boxShadow = "0 6px 16px rgba(139,92,246,0.12)";
                e.currentTarget.style.transform = "translateY(-1px)";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = "#EEF1F5";
                e.currentTarget.style.boxShadow = "none";
                e.currentTarget.style.transform = "translateY(0)";
              }}
            >
              <div style={{ ...styles.quickActionIconBadge, backgroundColor: "#F5F3FF" }}>
                <Navigation size={20} color="#8B5CF6" />
              </div>
              <span style={styles.quickActionLabel}>Track Booking</span>
            </Link>
          )}
        </div>

        {/* Upcoming Bookings */}
        <div>
          <div style={styles.sectionHeader}>
            <h2 style={styles.sectionTitle}>Upcoming Bookings</h2>
            <Link to="/bookings" style={styles.viewAllLink}>
              View all <ArrowRight size={14} />
            </Link>
          </div>

          {upcomingBookings.length > 0 ? (
            upcomingBookings.map((booking) => (
              <div 
                key={booking._id} 
                style={styles.bookingCard}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = "#2563EB";
                  e.currentTarget.style.boxShadow = "0 4px 14px rgba(37, 99, 235, 0.08)";
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = "#EEF1F5";
                  e.currentTarget.style.boxShadow = "none";
                }}
              >
                {/* ✅ Booking Info - Clickable */}
                <div 
                  style={styles.bookingInfo}
                  onClick={() => window.location.href = `/bookings/${booking._id}`}
                >
                  <div style={styles.bookingDate}>
                    {booking.selectedServices?.map(s => s.name).join(', ') || 'Car Wash Service'}
                  </div>
                  <div style={styles.bookingDetails}>
                    <Calendar size={13} />
                    {formatDate(booking.bookingDate)}
                    <Clock size={13} />
                    {booking.bookingTime || '10:00 AM'}
                    <MapPin size={13} />
                    {booking.address_line1 || booking.address || 'Your Location'}
                  </div>
                </div>

                {/* ✅ Booking Right - Badges and Payment */}
                <div style={styles.bookingRight}>
                  <div style={styles.badgesContainer}>
                    <span style={{
                      ...styles.statusBadge,
                      ...getStatusBadgeStyle(booking.status)
                    }}>
                      {getStatusLabel(booking.status)}
                    </span>
                    {booking.paymentStatus && getPaymentBadge(booking.paymentStatus)}
                  </div>
                  {/* ✅ Payment Action - Clickable */}
                  <div onClick={(e) => e.stopPropagation()}>
                    {getPaymentAction(booking)}
                  </div>
                </div>
              </div>
            ))
          ) : (
            <div style={styles.noBookings}>
              <Car size={44} color="#B8C4D9" />
              <h3 style={{ color: "#0F172A", marginTop: "12px", fontSize: "16px" }}>
                No upcoming bookings
              </h3>
              <p style={{ color: "#667085", fontSize: "13.5px" }}>
                Book your first car wash today.
              </p>
              <Link to="/booking" style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                marginTop: "16px",
                padding: "10px 22px",
                backgroundColor: "#2563EB",
                color: "#ffffff",
                borderRadius: "10px",
                fontSize: "13.5px",
                fontWeight: "600",
                textDecoration: "none",
                transition: "background-color 0.15s ease",
              }}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = "#1D4ED8"}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = "#2563EB"}
              >
                <Plus size={15} /> Book now
              </Link>
            </div>
          )}
        </div>
      </div>

      <style>
        {`
          @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          @keyframes dashFadeIn {
            from { opacity: 0; transform: translateY(8px); }
            to { opacity: 1; transform: translateY(0); }
          }
          .dash-fade-in { animation: dashFadeIn 0.35s ease-out; }
        `}
      </style>
    </div>
  );
};

export default Dashboard;