import React, { useState, useEffect, useContext } from 'react';
import { Link } from 'react-router-dom';
import { AuthContext } from '../../../context/AuthContext';
import api from '../../../services/api';
import {
  Users,
  Building2,
  ShoppingBag,
  DollarSign,
  Clock,
  Star,
  AlertCircle,
  Loader2,
  LayoutDashboard,
  ChevronRight,
  Mail,
  Phone,
  Car,
  CalendarDays,
  MapPin,
} from 'lucide-react';

const AdminDashboard = () => {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    totalUsers: 0,
    totalPartners: 0,
    pendingPartners: 0,
    approvedPartners: 0,
    totalBookings: 0,
    pendingBookings: 0,
    completedBookings: 0,
    cancelledBookings: 0,
    totalRevenue: 0,
    totalReviews: 0,
    averageRating: 0,
  });
  const [recentActivities, setRecentActivities] = useState([]);
  const [recentBookings, setRecentBookings] = useState([]);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const token = sessionStorage.getItem('authToken');

      const [usersRes, partnersRes, bookingsRes, reviewsRes] = await Promise.all([
        api.get('/api/auth/users', {
          headers: { Authorization: token ? `Bearer ${token}` : undefined },
          withCredentials: true,
        }),
        api.get('/api/partner/admin/applications?limit=1000', {
          headers: { Authorization: token ? `Bearer ${token}` : undefined },
          withCredentials: true,
        }),
        api.get('/api/bookings/all', {
          headers: { Authorization: token ? `Bearer ${token}` : undefined },
          withCredentials: true,
        }),
        api.get('/api/reviews/all', {
          headers: { Authorization: token ? `Bearer ${token}` : undefined },
          withCredentials: true,
        }),
      ]);

      const users = usersRes.data.data || [];
      const totalUsers = users.length;

      const partners = partnersRes.data.data?.applications || [];
      const totalPartners = partners.length;
      const pendingPartners = partners.filter((p) => p.status === 'pending').length;
      const approvedPartners = partners.filter((p) => p.status === 'approved').length;

      const bookings = bookingsRes.data.data || [];
      const totalBookings = bookings.length;
      const pendingBookings = bookings.filter((b) => b.status === 'pending').length;
      const completedBookings = bookings.filter((b) => b.status === 'completed').length;
      const cancelledBookings = bookings.filter((b) => b.status === 'cancelled').length;

      const totalRevenue = bookings
        .filter((b) => b.status === 'completed')
        .reduce((sum, b) => sum + (b.totalAmount || 0), 0);

      const reviews = reviewsRes.data.data || [];
      const totalReviews = reviews.length;
      const averageRating =
        totalReviews > 0 ? (reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / totalReviews).toFixed(1) : 0;

      setStats({
        totalUsers,
        totalPartners,
        pendingPartners,
        approvedPartners,
        totalBookings,
        pendingBookings,
        completedBookings,
        cancelledBookings,
        totalRevenue,
        totalReviews,
        averageRating: parseFloat(averageRating),
      });

      const recent = bookings.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)).slice(0, 5);
      setRecentBookings(recent);

      const activities = [
        ...bookings.slice(0, 3).map((b) => ({
          type: 'booking',
          message: `New booking from ${b.userId?.firstName || 'Customer'}`,
          time: b.createdAt,
          id: b._id,
        })),
        ...partners
          .filter((p) => p.status === 'pending')
          .slice(0, 2)
          .map((p) => ({
            type: 'partner',
            message: `New partner application: ${p.businessName}`,
            time: p.createdAt,
            id: p._id,
          })),
      ]
        .sort((a, b) => new Date(b.time) - new Date(a.time))
        .slice(0, 5);

      setRecentActivities(activities);
    } catch (error) {
      console.error('Error fetching dashboard data:', error);
      setError(error.response?.data?.message || 'Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const formatCurrency = (amount) =>
    new Intl.NumberFormat('en-GB', {
      style: 'currency',
      currency: 'GBP',
      minimumFractionDigits: 0,
      maximumFractionDigits: 0,
    }).format(amount);

  const getStatusBadge = (status) => {
    const map = {
      pending: { bg: '#FEF3C7', color: '#D97706', label: 'Pending' },
      confirmed: { bg: '#DBEAFE', color: '#2563EB', label: 'Confirmed' },
      completed: { bg: '#D1FAE5', color: '#059669', label: 'Completed' },
      cancelled: { bg: '#FEE2E2', color: '#DC2626', label: 'Cancelled' },
      approved: { bg: '#D1FAE5', color: '#059669', label: 'Approved' },
      rejected: { bg: '#FEE2E2', color: '#DC2626', label: 'Rejected' },
    };
    const s = map[status] || map.pending;
    return (
      <span
        style={{
          padding: '3px 11px',
          borderRadius: '50px',
          backgroundColor: s.bg,
          color: s.color,
          fontSize: '11px',
          fontWeight: '700',
        }}
      >
        {s.label}
      </span>
    );
  };

  const styles = {
    page: {
      minHeight: '100vh',
      backgroundColor: '#F7F8FA',
      fontFamily: "'DM Sans', sans-serif",
    },
    container: {
      padding: '32px 24px 64px',
      maxWidth: '1320px',
      margin: '0 auto',
      marginTop: '60px',
      textAlign: 'left',
    },
    header: {
      marginBottom: '26px',
    },
    titleRow: {
      display: 'flex',
      alignItems: 'center',
      gap: '13px',
      marginBottom: '4px',
    },
    titleIcon: {
      width: '44px',
      height: '44px',
      borderRadius: '13px',
      backgroundColor: '#EFF4FF',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    title: {
      fontSize: '24px',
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
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(170px, 1fr))',
      gap: '14px',
      marginBottom: '26px',
    },
    statCard: {
      backgroundColor: '#ffffff',
      padding: '18px',
      borderRadius: '16px',
      border: '1px solid #EEF1F5',
      boxShadow: '0 1px 2px rgba(16,24,40,0.04)',
      transition: 'border-color 0.15s ease, box-shadow 0.15s ease',
    },
    statIcon: {
      width: '40px',
      height: '40px',
      borderRadius: '11px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      marginBottom: '12px',
    },
    statValue: {
      fontSize: '22px',
      fontWeight: '800',
      color: '#0F172A',
    },
    statTitle: {
      fontSize: '12.5px',
      color: '#667085',
      marginTop: '3px',
      fontWeight: '600',
    },
    mainContent: {
      display: 'grid',
      gridTemplateColumns: '1.4fr 1fr',
      gap: '18px',
    },
    card: {
      backgroundColor: '#ffffff',
      padding: '20px',
      borderRadius: '16px',
      border: '1px solid #EEF1F5',
      boxShadow: '0 1px 2px rgba(16,24,40,0.04)',
    },
    cardTitle: {
      fontSize: '14.5px',
      fontWeight: '700',
      color: '#0F172A',
      marginBottom: '14px',
      display: 'flex',
      alignItems: 'center',
      gap: '9px',
      textTransform: 'uppercase',
      letterSpacing: '0.03em',
    },
    activityItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '11px 0',
      borderBottom: '1px solid #F1F4F8',
    },
    activityIcon: {
      width: '34px',
      height: '34px',
      borderRadius: '10px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    activityContent: {
      flex: 1,
    },
    activityMessage: {
      fontSize: '13.5px',
      color: '#101828',
      fontWeight: '600',
    },
    activityTime: {
      fontSize: '11.5px',
      color: '#98A2B3',
      marginTop: '1px',
    },
    bookingItem: {
      padding: '15px 0',
      borderBottom: '1px solid #F1F4F8',
    },
    bookingTopRow: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      gap: '14px',
      marginBottom: '12px',
    },
    bookingInfo: {
      flex: 1,
      minWidth: 0,
    },
    bookingCustomer: {
      fontSize: '14px',
      fontWeight: '800',
      color: '#0F172A',
    },
    bookingCustomerMeta: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '8px 14px',
      marginTop: '6px',
      color: '#667085',
      fontSize: '11.5px',
    },
    bookingMetaItem: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '5px',
    },
    bookingDetailsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(2, minmax(0, 1fr))',
      gap: '8px',
      marginTop: '8px',
    },
    bookingDetailBox: {
      backgroundColor: '#F8FAFC',
      border: '1px solid #EEF1F5',
      borderRadius: '10px',
      padding: '9px 10px',
      minWidth: 0,
    },
    bookingDetailLabel: {
      fontSize: '9.5px',
      color: '#98A2B3',
      textTransform: 'uppercase',
      letterSpacing: '0.04em',
      fontWeight: '800',
      marginBottom: '3px',
    },
    bookingDetailValue: {
      fontSize: '11.5px',
      color: '#344054',
      fontWeight: '600',
      wordBreak: 'break-word',
      lineHeight: 1.35,
    },
    bookingAmount: {
      fontSize: '14px',
      fontWeight: '800',
      color: '#2563EB',
      marginBottom: '5px',
    },
    quickActions: {
      marginTop: '22px',
    },
    quickActionsTitle: {
      fontSize: '14.5px',
      fontWeight: '700',
      color: '#0F172A',
      marginBottom: '14px',
      textTransform: 'uppercase',
      letterSpacing: '0.03em',
    },
    actionItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '13px',
      padding: '16px 18px',
      borderRadius: '14px',
      transition: 'all 0.15s ease',
      cursor: 'pointer',
      textDecoration: 'none',
      color: '#0F172A',
      backgroundColor: '#ffffff',
      border: '1px solid #EEF1F5',
    },
    actionItemIcon: {
      width: '38px',
      height: '38px',
      borderRadius: '11px',
      backgroundColor: '#EFF4FF',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    actionItemLabel: {
      fontSize: '13.5px',
      fontWeight: '700',
      color: '#0F172A',
    },
    loadingContainer: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      minHeight: '400px',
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
    viewAllLink: {
      color: '#2563EB',
      textDecoration: 'none',
      fontSize: '12.5px',
      fontWeight: '700',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '3px',
    },
    noDataText: {
      color: '#98A2B3',
      textAlign: 'center',
      padding: '28px 0',
      fontSize: '13.5px',
    },
  };

  if (loading) {
    return (
      <div style={styles.page}>
        <div style={styles.container}>
          <div style={styles.loadingContainer}>
            <Loader2 size={36} className="spinner" color="#2563EB" />
            <p style={{ color: '#667085', fontSize: '13.5px' }}>Loading dashboard data...</p>
          </div>
        </div>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } } .spinner { animation: spin 1s linear infinite; }`}</style>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.page}>
        <div style={styles.container}>
          <div style={styles.errorContainer}>
            <AlertCircle size={40} color="#DC2626" />
            <h3 style={{ color: '#0F172A', marginTop: '14px', fontSize: '17px', fontWeight: '800' }}>Failed to load dashboard</h3>
            <p style={{ color: '#667085', fontSize: '13.5px', marginTop: '6px' }}>{error}</p>
            <button
              onClick={fetchDashboardData}
              style={{
                marginTop: '20px',
                padding: '10px 24px',
                backgroundColor: '#2563EB',
                color: '#ffffff',
                border: 'none',
                borderRadius: '12px',
                cursor: 'pointer',
                fontSize: '13.5px',
                fontWeight: '700',
              }}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1D4ED8')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#2563EB')}
            >
              Retry
            </button>
          </div>
        </div>
      </div>
    );
  }

  const statCards = [
    { title: 'Total users', value: stats.totalUsers, icon: <Users size={19} />, color: '#2563EB', bg: '#EFF4FF' },
    { title: 'Total partners', value: stats.totalPartners, icon: <Building2 size={19} />, color: '#059669', bg: '#D1FAE5' },
    { title: 'Pending partners', value: stats.pendingPartners, icon: <Clock size={19} />, color: '#D97706', bg: '#FEF3C7' },
    { title: 'Total bookings', value: stats.totalBookings, icon: <ShoppingBag size={19} />, color: '#8B5CF6', bg: '#F3E8FF' },
    { title: 'Pending bookings', value: stats.pendingBookings, icon: <Clock size={19} />, color: '#D97706', bg: '#FEF3C7' },
    { title: 'Revenue', value: formatCurrency(stats.totalRevenue), icon: <DollarSign size={19} />, color: '#DC2626', bg: '#FEE2E2' },
    { title: 'Total reviews', value: stats.totalReviews, icon: <Star size={19} />, color: '#D97706', bg: '#FEF3C7' },
    { title: 'Avg rating', value: stats.averageRating || '0', icon: <Star size={19} />, color: '#059669', bg: '#D1FAE5' },
  ];

  const quickActions = [
    { to: '/admin/partners', icon: <Building2 size={18} color="#2563EB" />, label: `Partner applications (${stats.pendingPartners})` },
    { to: '/admin/users', icon: <Users size={18} color="#2563EB" />, label: 'Manage users' },
    { to: '/admin/bookings', icon: <ShoppingBag size={18} color="#2563EB" />, label: 'All bookings' },
    { to: '/admin/reviews', icon: <Star size={18} color="#2563EB" />, label: 'Manage reviews' },
  ];

  return (
    <div style={styles.page}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');`}</style>
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.titleRow}>
            <div style={styles.titleIcon}>
              <LayoutDashboard size={22} color="#2563EB" />
            </div>
            <div>
              <h1 style={styles.title}>Admin dashboard</h1>
              <p style={styles.subtitle}>
                Welcome back, {user?.firstName || 'Admin'} — here's what's happening with your platform.
              </p>
            </div>
          </div>
        </div>

        {/* Stats Grid */}
        <div style={styles.statsGrid}>
          {statCards.map((stat, index) => (
            <div
              key={index}
              style={styles.statCard}
              onMouseEnter={(e) => {
                e.currentTarget.style.borderColor = '#D6E4FF';
                e.currentTarget.style.boxShadow = '0 8px 20px rgba(37,99,235,0.08)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.borderColor = '#EEF1F5';
                e.currentTarget.style.boxShadow = '0 1px 2px rgba(16,24,40,0.04)';
              }}
            >
              <div style={{ ...styles.statIcon, backgroundColor: stat.bg, color: stat.color }}>{stat.icon}</div>
              <div style={styles.statValue}>{stat.value}</div>
              <div style={styles.statTitle}>{stat.title}</div>
            </div>
          ))}
        </div>

        <div style={styles.mainContent} className="ad-main-content">
          {/* Recent Activity */}
          <div style={styles.card}>
            <div style={styles.cardTitle}>
              <Clock size={15} color="#2563EB" />
              Recent activity
            </div>
            {recentActivities.length === 0 ? (
              <p style={styles.noDataText}>No recent activity</p>
            ) : (
              recentActivities.map((activity, index) => (
                <div key={index} style={styles.activityItem}>
                  <div
                    style={{
                      ...styles.activityIcon,
                      backgroundColor: activity.type === 'booking' ? '#DBEAFE' : '#FEF3C7',
                      color: activity.type === 'booking' ? '#2563EB' : '#D97706',
                    }}
                  >
                    {activity.type === 'booking' ? <ShoppingBag size={15} /> : <Building2 size={15} />}
                  </div>
                  <div style={styles.activityContent}>
                    <div style={styles.activityMessage}>{activity.message}</div>
                    <div style={styles.activityTime}>{formatDate(activity.time)}</div>
                  </div>
                  {activity.type === 'partner' && getStatusBadge('pending')}
                </div>
              ))
            )}
          </div>

          {/* Recent Bookings */}
          <div style={styles.card}>
            <div style={{ ...styles.cardTitle, justifyContent: 'space-between' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: '9px' }}>
                <ShoppingBag size={15} color="#2563EB" />
                Recent bookings
              </span>
              <Link to="/admin/bookings" style={styles.viewAllLink}>
                View all <ChevronRight size={13} />
              </Link>
            </div>
            {recentBookings.length === 0 ? (
              <p style={styles.noDataText}>No bookings yet</p>
            ) : (
              recentBookings.map((booking) => {
                const customerName =
                  booking.customerName ||
                  `${booking.userId?.firstName || ''} ${booking.userId?.lastName || ''}`.trim() ||
                  'Customer';

                const customerEmail =
                  booking.customerEmail ||
                  booking.email ||
                  booking.userId?.email ||
                  'N/A';

                const customerPhone =
                  booking.customerPhone ||
                  booking.phone ||
                  booking.userId?.phone ||
                  'N/A';

                const vehicleName =
                  [booking.vehicleMake, booking.vehicleModel]
                    .filter(Boolean)
                    .join(' ') || 'N/A';

                const registration =
                  booking.vehicleRegistration ||
                  booking.registrationNumber ||
                  booking.vehicleNumber ||
                  'N/A';

                const bookingDate = booking.bookingDate
                  ? new Date(booking.bookingDate).toLocaleDateString('en-GB', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })
                  : 'N/A';

                const bookingTime =
                  booking.bookingTime ||
                  booking.time ||
                  'N/A';

                const address =
                  booking.address_line1 ||
                  booking.address ||
                  booking.addressLine1 ||
                  'N/A';

                const postcode =
                  booking.postcode ||
                  booking.postCode ||
                  booking.zipCode ||
                  'N/A';

                return (
                  <div key={booking._id} style={styles.bookingItem}>
                    <div style={styles.bookingTopRow}>
                      <div style={styles.bookingInfo}>
                        <div style={styles.bookingCustomer}>
                          {customerName}
                        </div>

                        <div style={styles.bookingCustomerMeta}>
                          <span style={styles.bookingMetaItem}>
                            <Mail size={12} />
                            {customerEmail}
                          </span>

                          <span style={styles.bookingMetaItem}>
                            <Phone size={12} />
                            {customerPhone}
                          </span>
                        </div>
                      </div>

                      <div style={{ textAlign: 'right', flexShrink: 0 }}>
                        <div style={styles.bookingAmount}>
                          {formatCurrency(booking.totalAmount || 0)}
                        </div>
                        {getStatusBadge(booking.status)}
                      </div>
                    </div>

                    <div style={styles.bookingDetailsGrid}>
                      <div style={styles.bookingDetailBox}>
                        <div style={styles.bookingDetailLabel}>
                          <Car size={10} style={{ marginRight: '4px' }} />
                          Vehicle
                        </div>
                        <div style={styles.bookingDetailValue}>
                          {vehicleName}
                        </div>
                      </div>

                      <div style={styles.bookingDetailBox}>
                        <div style={styles.bookingDetailLabel}>
                          Registration
                        </div>
                        <div style={styles.bookingDetailValue}>
                          {registration}
                        </div>
                      </div>

                      <div style={styles.bookingDetailBox}>
                        <div style={styles.bookingDetailLabel}>
                          <CalendarDays size={10} style={{ marginRight: '4px' }} />
                          Booking
                        </div>
                        <div style={styles.bookingDetailValue}>
                          {bookingDate} • {bookingTime}
                        </div>
                      </div>

                      <div style={styles.bookingDetailBox}>
                        <div style={styles.bookingDetailLabel}>
                          <MapPin size={10} style={{ marginRight: '4px' }} />
                          Location
                        </div>
                        <div style={styles.bookingDetailValue}>
                          {address}
                          {postcode !== 'N/A' ? `, ${postcode}` : ''}
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>

        {/* Quick Actions */}
        <div style={styles.quickActions}>
          <h3 style={styles.quickActionsTitle}>Quick actions</h3>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
            {quickActions.map((action) => (
              <Link
                key={action.to}
                to={action.to}
                style={styles.actionItem}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#93B4F5';
                  e.currentTarget.style.backgroundColor = '#EFF4FF';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#EEF1F5';
                  e.currentTarget.style.backgroundColor = '#ffffff';
                }}
              >
                <div style={styles.actionItemIcon}>{action.icon}</div>
                <span style={styles.actionItemLabel}>{action.label}</span>
              </Link>
            ))}
          </div>
        </div>
      </div>

      <style>{`
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        .spinner { animation: spin 1s linear infinite; }
        @media (max-width: 900px) {
          .ad-main-content { grid-template-columns: 1fr !important; }
        }

        @media (max-width: 600px) {
          .bookingDetailsGrid {
            grid-template-columns: 1fr !important;
          }
        }
      `}</style>
    </div>
  );
};

export default AdminDashboard;