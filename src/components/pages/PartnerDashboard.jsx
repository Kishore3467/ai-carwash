import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from '../../services/api';
import { AuthContext } from '../../context/AuthContext';
import LiveLocationTracker from '../../components/pages/Partner/LiveLocationTracker';
import StaffManagement from '../../components/pages/Partner/StaffManagement';
import StaffAssignmentModal from '../../components/pages/Partner/StaffAssignmentModal';
import ShopManagement from '../../components/pages/Partner/ShopManagement';

import {
  LayoutDashboard,
  Calendar,
  Users,
  Star,
  DollarSign,
  ShoppingBag,
  Clock,
  CheckCircle,
  XCircle,
  Settings,
  UserCircle,
  Store,
  MapPin,
  Phone,
  Mail,
  Globe,
  Edit2,
  Loader2,
  AlertCircle,
  Plus,
  Eye,
  Check,
  ThumbsUp,
  ChevronRight,
  Navigation,
  Target,
  MessageSquare,
  UserPlus2,
  Car,
  Wrench,
  X,
} from 'lucide-react';

const PartnerDashboard = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated, loading: authLoading, getUserRole } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [stats, setStats] = useState({
    totalBookings: 0,
    pendingBookings: 0,
    confirmedBookings: 0,
    completedBookings: 0,
    cancelledBookings: 0,
    totalRevenue: 0,
    averageRating: 0,
    totalReviews: 0,
    totalStaff: 0,
  });
  const [recentBookings, setRecentBookings] = useState([]);
  const [error, setError] = useState(null);
  const [editing, setEditing] = useState(false);
  const [editForm, setEditForm] = useState({});
  const [actionLoading, setActionLoading] = useState(null);

  const [reviews, setReviews] = useState([]);
  const [reviewsLoading, setReviewsLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [replyingTo, setReplyingTo] = useState(null);
  const [replyText, setReplyText] = useState('');
  const [replyLoading, setReplyLoading] = useState(false);

  const [showStaffAssignment, setShowStaffAssignment] = useState(false);
  const [selectedBookingForStaff, setSelectedBookingForStaff] = useState(null);

  const [bookingToTrack, setBookingToTrack] = useState(null);
  const [showTracker, setShowTracker] = useState(false);

  const userRole = getUserRole();

  useEffect(() => {
    if (isAuthenticated && userRole === 'partner') {
      fetchPartnerProfile();
      fetchPartnerStats();
      fetchRecentBookings();
      fetchReviews();
      fetchStaffStats();
    } else if (isAuthenticated && userRole !== 'partner') {
      navigate('/dashboard');
    }
  }, [isAuthenticated, userRole]);

  const openStaffAssignment = (booking) => {
    setSelectedBookingForStaff(booking);
    setShowStaffAssignment(true);
  };

  const closeStaffAssignment = () => {
    setShowStaffAssignment(false);
    setSelectedBookingForStaff(null);
  };

  const handleStaffAssignment = () => {
    fetchRecentBookings();
  };

  const fetchStaffStats = async () => {
    try {
      const token = sessionStorage.getItem('authToken');
      const response = await api.get('/api/partner/staff', {
        headers: { Authorization: token ? `Bearer ${token}` : undefined },
        withCredentials: true,
      });

      if (response.data.success) {
        setStats((prev) => ({
          ...prev,
          totalStaff: response.data.count || response.data.data?.length || 0,
        }));
      }
    } catch (error) {
      console.error('Error fetching staff stats:', error);
    }
  };

const fetchReviews = async () => {
  try {
    setReviewsLoading(true);

    const token = sessionStorage.getItem('authToken');

    if (!token) {
      console.error('❌ No auth token found while fetching reviews');
      setReviews([]);
      return;
    }

    // Get logged-in partner profile
    const profileResponse = await api.get('/api/partner/profile', {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      withCredentials: true,
    });

    if (!profileResponse.data?.success) {
      console.error('❌ Failed to get partner profile');
      setReviews([]);
      return;
    }

    const partner = profileResponse.data.data;

    const partnerId = partner?._id;

    if (!partnerId) {
      console.error('❌ Partner ID not found');
      setReviews([]);
      return;
    }

    console.log('🔍 Fetching reviews for partner:', partnerId);

    // Get latest reviews
    const reviewsResponse = await api.get(
      `/api/reviews/partner/${partnerId}`,
      {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        withCredentials: true,
      }
    );

    console.log(
      '📥 Reviews API response:',
      reviewsResponse.data
    );

    if (reviewsResponse.data?.success) {
      const latestReviews =
        reviewsResponse.data.data?.reviews || [];

      console.log(
        `✅ ${latestReviews.length} reviews loaded`
      );

      setReviews(latestReviews);

      // Also update stats using latest review data
      setStats((prev) => ({
        ...prev,
        totalReviews:
          reviewsResponse.data.data?.pagination?.total ||
          latestReviews.length,
      }));
    } else {
      console.error(
        '❌ Reviews API failed:',
        reviewsResponse.data?.message
      );

      setReviews([]);
    }

  } catch (error) {
    console.error(
      '❌ Error fetching reviews:',
      error.response?.data || error.message
    );

    setReviews([]);

  } finally {
    setReviewsLoading(false);
  }
};

  const handleReplyToReview = async (reviewId) => {
    if (!replyText.trim()) {
      alert('Please enter a reply');
      return;
    }

    setReplyLoading(true);
    try {
      const token = sessionStorage.getItem('authToken');
      const response = await api.post(
        `/api/reviews/${reviewId}/reply`,
        { reply: replyText.trim() },
        {
          headers: { Authorization: token ? `Bearer ${token}` : undefined },
          withCredentials: true,
        }
      );

      if (response.data.success) {
        setReplyText('');
        setReplyingTo(null);
        fetchReviews();
      }
    } catch (error) {
      console.error('Error replying to review:', error);
      alert(error.response?.data?.message || 'Failed to reply');
    } finally {
      setReplyLoading(false);
    }
  };

  const fetchPartnerProfile = async () => {
    try {
      const token = sessionStorage.getItem('authToken');
      const response = await api.get('/api/partner/profile', {
        headers: { Authorization: token ? `Bearer ${token}` : undefined },
        withCredentials: true,
      });
      if (response.data.success) {
        setProfile(response.data.data);
        setEditForm(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching partner profile:', error);
      setError('Failed to load partner profile');
    } finally {
      setLoading(false);
    }
  };

  const fetchPartnerStats = async () => {
    try {
      const token = sessionStorage.getItem('authToken');
      const response = await api.get('/api/partner/stats', {
        headers: { Authorization: token ? `Bearer ${token}` : undefined },
        withCredentials: true,
      });

      if (response.data.success) {
        const data = response.data.data;
        setStats((prev) => ({
          ...prev,
          totalBookings: data.totalBookings || 0,
          pendingBookings: data.pendingBookings || 0,
          confirmedBookings: data.confirmedBookings || 0,
          completedBookings: data.completedBookings || 0,
          cancelledBookings: data.cancelledBookings || 0,
          totalRevenue: data.totalRevenue || 0,
          averageRating: data.averageRating || 0,
          totalReviews: data.totalReviews || 0,
        }));
      }
    } catch (error) {
      console.error('Error fetching partner stats:', error);
    }
  };

  const fetchRecentBookings = async () => {
    try {
      const token = sessionStorage.getItem('authToken');
      const response = await api.get('/api/partner/bookings', {
        headers: { Authorization: token ? `Bearer ${token}` : undefined },
        withCredentials: true,
      });

      if (response.data.success) {
        setRecentBookings(response.data.data || []);
      } else {
        setRecentBookings([]);
      }
    } catch (error) {
      console.error('Error fetching recent bookings:', error);
      setRecentBookings([]);
    }
  };

  const handleAcceptBooking = async (bookingId) => {
    if (!window.confirm('Are you sure you want to accept this booking?')) return;

    setActionLoading(bookingId);
    try {
      const token = sessionStorage.getItem('authToken');
      const response = await api.put(
        `/api/bookings/${bookingId}/accept`,
        {},
        {
          headers: { Authorization: token ? `Bearer ${token}` : undefined },
          withCredentials: true,
        }
      );

      if (response.data.success) {
        fetchRecentBookings();
        fetchPartnerStats();
      }
    } catch (error) {
      console.error('Error accepting booking:', error);
      alert(error.response?.data?.message || 'Failed to accept booking');
    } finally {
      setActionLoading(null);
    }
  };

  const handleCompleteBooking = async (bookingId) => {
    if (!window.confirm('Mark this booking as completed?')) return;

    setActionLoading(bookingId);
    try {
      const token = sessionStorage.getItem('authToken');
      const response = await api.put(
        `/api/bookings/${bookingId}/complete`,
        {},
        {
          headers: { Authorization: token ? `Bearer ${token}` : undefined },
          withCredentials: true,
        }
      );

      if (response.data.success) {
        fetchRecentBookings();
        fetchPartnerStats();
        if (bookingToTrack?._id === bookingId) {
          setShowTracker(false);
          setBookingToTrack(null);
        }
      }
    } catch (error) {
      console.error('Error completing booking:', error);
      alert(error.response?.data?.message || 'Failed to complete booking');
    } finally {
      setActionLoading(null);
    }
  };

  const openTracker = (booking) => {
    setBookingToTrack(booking);
    setShowTracker(true);
  };

  const closeTracker = () => {
    setShowTracker(false);
    setBookingToTrack(null);
  };

  const handleTrackerStatusChange = () => {};

  const renderStars = (rating) => (
    <div style={{ display: 'flex', gap: '2px' }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star key={star} size={14} fill={star <= rating ? '#F59E0B' : 'none'} color={star <= rating ? '#F59E0B' : '#D1D5DB'} />
      ))}
    </div>
  );

  const getStatusBadge = (status) => {
    const map = {
      pending: { bg: '#FEF3C7', color: '#D97706', icon: <Clock size={13} />, label: 'Pending' },
      confirmed: { bg: '#DBEAFE', color: '#2563EB', icon: <CheckCircle size={13} />, label: 'Confirmed' },
      completed: { bg: '#D1FAE5', color: '#059669', icon: <CheckCircle size={13} />, label: 'Completed' },
      cancelled: { bg: '#FEE2E2', color: '#DC2626', icon: <XCircle size={13} />, label: 'Cancelled' },
      in_progress: { bg: '#E0E7FF', color: '#3730A3', icon: <Clock size={13} />, label: 'In Progress' },
    };
    const s = map[status] || map.pending;
    return (
      <span
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '5px',
          padding: '4px 12px',
          borderRadius: '50px',
          backgroundColor: s.bg,
          color: s.color,
          fontSize: '11.5px',
          fontWeight: '700',
        }}
      >
        {s.icon} {s.label}
      </span>
    );
  };

  const handleEdit = () => {
    setEditing(true);
    setEditForm(profile);
  };

  const handleSave = async () => {
    try {
      const token = sessionStorage.getItem('authToken');
      const response = await api.put('/api/partner/profile', editForm, {
        headers: { Authorization: token ? `Bearer ${token}` : undefined },
        withCredentials: true,
      });
      if (response.data.success) {
        setProfile(response.data.data);
        setEditing(false);
      }
    } catch (error) {
      console.error('Error updating profile:', error);
      alert('Failed to update profile');
    }
  };

  const tabStyles = {
    container: {
      display: 'flex',
      gap: '4px',
      marginBottom: '22px',
      padding: '4px',
      backgroundColor: '#ffffff',
      borderRadius: '13px',
      border: '1px solid #EEF1F5',
      overflowX: 'auto',
      width: 'fit-content',
    },
    tab: {
      padding: '9px 18px',
      borderRadius: '9px',
      border: 'none',
      fontSize: '13.5px',
      fontWeight: '700',
      cursor: 'pointer',
      transition: 'all 0.15s ease',
      backgroundColor: 'transparent',
      color: '#667085',
      display: 'flex',
      alignItems: 'center',
      gap: '7px',
      whiteSpace: 'nowrap',
    },
    tabActive: {
      backgroundColor: '#2563EB',
      color: '#ffffff',
    },
  };

  const reviewStyles = {
    reviewCard: {
      backgroundColor: '#ffffff',
      padding: '20px',
      borderRadius: '16px',
      border: '1px solid #EEF1F5',
      marginBottom: '14px',
      boxShadow: '0 1px 2px rgba(16,24,40,0.04)',
    },
    reviewHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: '10px',
      flexWrap: 'wrap',
      gap: '8px',
    },
    reviewCustomer: {
      fontWeight: '700',
      color: '#0F172A',
      fontSize: '14.5px',
      display: 'flex',
      alignItems: 'center',
      gap: '7px',
    },
    reviewMetaText: {
      fontSize: '11.5px',
      color: '#98A2B3',
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
    },
    reviewTitle: {
      fontSize: '14.5px',
      fontWeight: '700',
      color: '#0F172A',
      marginTop: '6px',
    },
    reviewComment: {
      fontSize: '13.5px',
      color: '#475569',
      marginTop: '6px',
      lineHeight: '1.6',
      padding: '10px 14px',
      backgroundColor: '#F7F8FA',
      borderRadius: '10px',
      borderLeft: '3px solid #8B5CF6',
    },
    infoStrip: {
      display: 'flex',
      gap: '18px',
      flexWrap: 'wrap',
      padding: '10px 14px',
      backgroundColor: '#F7F8FA',
      borderRadius: '10px',
      marginTop: '10px',
    },
    infoItem: {
      fontSize: '12.5px',
      color: '#101828',
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
    },
    infoLabel: {
      color: '#98A2B3',
      fontWeight: '600',
    },
    reviewReply: {
      marginTop: '12px',
      padding: '12px 16px',
      backgroundColor: '#EFF4FF',
      borderRadius: '10px',
      borderLeft: '3px solid #2563EB',
    },
    replyTextarea: {
      width: '100%',
      padding: '10px 14px',
      border: '1.5px solid #E4E8EE',
      borderRadius: '10px',
      fontSize: '13.5px',
      minHeight: '64px',
      resize: 'vertical',
      fontFamily: 'inherit',
      backgroundColor: '#F7F8FA',
      outline: 'none',
    },
    replyBtn: {
      padding: '9px 16px',
      backgroundColor: '#2563EB',
      color: '#ffffff',
      border: 'none',
      borderRadius: '9px',
      fontSize: '12.5px',
      fontWeight: '700',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
    },
  };

  const styles = {
    container: {
      minHeight: '100vh',
      backgroundColor: '#F7F8FA',
      padding: '32px 24px 64px',
      marginTop: '60px',
      fontFamily: "'DM Sans', sans-serif",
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
      gridTemplateColumns: 'repeat(auto-fit, minmax(155px, 1fr))',
      gap: '14px',
      marginBottom: '26px',
    },
    statCard: {
      backgroundColor: '#ffffff',
      padding: '18px',
      borderRadius: '16px',
      border: '1px solid #EEF1F5',
      boxShadow: '0 1px 2px rgba(16,24,40,0.04)',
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
      fontSize: '24px',
      fontWeight: '800',
      color: '#0F172A',
    },
    statLabel: {
      fontSize: '12.5px',
      color: '#667085',
      marginTop: '3px',
      fontWeight: '600',
    },
    mainContent: {
      display: 'grid',
      gridTemplateColumns: '2fr 1fr',
      gap: '20px',
    },
    card: {
      backgroundColor: '#ffffff',
      borderRadius: '16px',
      border: '1px solid #EEF1F5',
      padding: '20px',
      marginBottom: '18px',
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
    bookingItem: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      padding: '14px 0',
      borderBottom: '1px solid #F1F4F8',
      gap: '12px',
      flexWrap: 'wrap',
    },
    bookingInfo: {
      flex: 1,
      minWidth: '160px',
    },
    bookingCustomer: {
      fontWeight: '700',
      color: '#0F172A',
      fontSize: '13.5px',
    },
    bookingService: {
      fontSize: '12.5px',
      color: '#667085',
      marginTop: '2px',
    },
    bookingMeta: {
      fontSize: '12px',
      color: '#98A2B3',
      marginTop: '3px',
      display: 'flex',
      alignItems: 'center',
      gap: '5px',
      flexWrap: 'wrap',
    },
    bookingAmount: {
      fontWeight: '800',
      color: '#2563EB',
      fontSize: '14px',
    },
    bookingActions: {
      display: 'flex',
      gap: '7px',
      alignItems: 'center',
      flexWrap: 'wrap',
      marginTop: '8px',
    },
    actionBtn: {
      padding: '7px 13px',
      borderRadius: '9px',
      border: 'none',
      fontSize: '12px',
      fontWeight: '700',
      cursor: 'pointer',
      transition: 'opacity 0.15s ease',
      display: 'flex',
      alignItems: 'center',
      gap: '5px',
    },
    acceptBtn: { backgroundColor: '#2563EB', color: '#ffffff' },
    completeBtn: { backgroundColor: '#059669', color: '#ffffff' },
    trackBtn: { backgroundColor: '#8B5CF6', color: '#ffffff' },
    assignStaffBtn: { backgroundColor: '#EFF4FF', color: '#2563EB' },
    editBtn: {
      padding: '9px 16px',
      backgroundColor: '#2563EB',
      color: '#ffffff',
      border: 'none',
      borderRadius: '10px',
      cursor: 'pointer',
      fontSize: '13px',
      fontWeight: '700',
      display: 'flex',
      alignItems: 'center',
      gap: '7px',
      marginTop: '4px',
    },
    saveBtn: {
      padding: '9px 16px',
      backgroundColor: '#059669',
      color: '#ffffff',
      border: 'none',
      borderRadius: '10px',
      cursor: 'pointer',
      fontSize: '13px',
      fontWeight: '700',
      display: 'flex',
      alignItems: 'center',
      gap: '7px',
    },
    cancelEditBtn: {
      padding: '9px 16px',
      backgroundColor: '#F1F4F8',
      color: '#374151',
      border: 'none',
      borderRadius: '10px',
      cursor: 'pointer',
      fontSize: '13px',
      fontWeight: '700',
    },
    input: {
      width: '100%',
      padding: '9px 12px',
      border: '1.5px solid #E4E8EE',
      borderRadius: '9px',
      fontSize: '13.5px',
      outline: 'none',
      backgroundColor: '#ffffff',
      marginTop: '4px',
    },
    inputLabel: {
      fontSize: '11.5px',
      color: '#98A2B3',
      fontWeight: '700',
      textTransform: 'uppercase',
      letterSpacing: '0.03em',
    },
    loadingContainer: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      minHeight: '400px',
      color: '#667085',
      flexDirection: 'column',
      gap: '12px',
    },
    errorMessage: {
      padding: '14px 16px',
      backgroundColor: '#FEF2F2',
      border: '1.5px solid #FCD3D3',
      borderRadius: '12px',
      color: '#DC2626',
      fontSize: '13.5px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontWeight: '600',
    },
    noBookings: {
      textAlign: 'center',
      padding: '36px 20px',
      color: '#98A2B3',
      fontSize: '13.5px',
    },
    actionLink: {
      color: '#0F172A',
      cursor: 'pointer',
      fontSize: '13.5px',
      fontWeight: '700',
      textDecoration: 'none',
      padding: '10px 13px',
      backgroundColor: '#F7F8FA',
      borderRadius: '10px',
      display: 'flex',
      alignItems: 'center',
      gap: '9px',
      border: 'none',
      width: '100%',
      textAlign: 'left',
      transition: 'background-color 0.15s ease',
    },
    profileSection: {
      display: 'flex',
      flexDirection: 'column',
      gap: '12px',
    },
    profileHeader: {
      display: 'flex',
      alignItems: 'center',
      gap: '14px',
      paddingBottom: '14px',
      borderBottom: '1px solid #F1F4F8',
    },
    avatar: {
      width: '56px',
      height: '56px',
      borderRadius: '14px',
      backgroundColor: '#2563EB',
      color: '#ffffff',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '20px',
      fontWeight: '700',
      flexShrink: 0,
    },
    profileName: {
      fontSize: '15.5px',
      fontWeight: '700',
      color: '#0F172A',
    },
    profileStatusRow: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '5px',
      fontSize: '11.5px',
      fontWeight: '700',
      padding: '2px 9px',
      borderRadius: '50px',
      marginTop: '4px',
    },
    profileDetail: {
      display: 'flex',
      alignItems: 'center',
      gap: '9px',
      color: '#374151',
      fontSize: '13.5px',
    },
    viewAllLink: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
      color: '#2563EB',
      textDecoration: 'none',
      fontWeight: '700',
      fontSize: '13px',
      marginTop: '10px',
    },
    trackerOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(15,23,42,0.55)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px',
      backdropFilter: 'blur(4px)',
    },
    trackerModal: {
      backgroundColor: '#ffffff',
      borderRadius: '18px',
      maxWidth: '800px',
      width: '100%',
      maxHeight: '90vh',
      overflow: 'auto',
      position: 'relative',
      padding: '24px',
      border: '1px solid #EEF1F5',
    },
    trackerClose: {
      position: 'absolute',
      top: '16px',
      right: '16px',
      backgroundColor: '#F1F4F8',
      border: 'none',
      borderRadius: '50%',
      width: '36px',
      height: '36px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      transition: 'background-color 0.15s ease',
      color: '#667085',
    },
    trackerHeader: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      marginBottom: '18px',
      paddingBottom: '14px',
      borderBottom: '1px solid #F1F4F8',
    },
    trackerIcon: {
      width: '42px',
      height: '42px',
      borderRadius: '12px',
      backgroundColor: '#F3E8FF',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    trackerTitle: {
      fontSize: '17px',
      fontWeight: '800',
      color: '#0F172A',
      margin: 0,
    },
    trackerSubtitle: {
      fontSize: '13px',
      color: '#667085',
      marginTop: '2px',
    },
  };

  if (authLoading || loading) {
    return (
      <div style={{ ...styles.container, ...styles.loadingContainer }}>
        <Loader2 size={36} className="spinner" color="#2563EB" />
        <span>Loading dashboard...</span>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } } .spinner { animation: spin 1s linear infinite; }`}</style>
      </div>
    );
  }

  if (!isAuthenticated || userRole !== 'partner') {
    navigate('/dashboard');
    return null;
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

  const pendingBookings = recentBookings.filter((b) => b.status === 'pending');
  const confirmedBookings = recentBookings.filter((b) => b.status === 'confirmed');

  const totalReviews = reviews.length;
  const averageRating = totalReviews > 0 ? (reviews.reduce((sum, r) => sum + r.rating, 0) / totalReviews).toFixed(1) : 0;
  const ratingDistribution = {
    5: reviews.filter((r) => r.rating === 5).length,
    4: reviews.filter((r) => r.rating === 4).length,
    3: reviews.filter((r) => r.rating === 3).length,
    2: reviews.filter((r) => r.rating === 2).length,
    1: reviews.filter((r) => r.rating === 1).length,
  };

  const getDestinationCoords = (booking) => {
    if (booking.lat && booking.lon) return { lat: booking.lat, lng: booking.lon };
    return null;
  };

  return (
    <div style={styles.container}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');`}</style>

      {/* Header */}
      <div style={styles.header}>
        <div style={styles.titleRow}>
          <div style={styles.titleIcon}>
            <LayoutDashboard size={22} color="#2563EB" />
          </div>
          <div>
            <h1 style={styles.title}>Partner dashboard</h1>
            <p style={styles.subtitle}>Welcome back, {user?.firstName || 'Partner'} — here's what's happening with your business.</p>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div style={styles.statsGrid}>
        <div style={styles.statCard}>
          <div style={{ ...styles.statIcon, backgroundColor: '#EFF4FF', color: '#2563EB' }}>
            <ShoppingBag size={19} />
          </div>
          <div style={styles.statValue}>{stats.totalBookings}</div>
          <div style={styles.statLabel}>Total bookings</div>
        </div>

        <div style={styles.statCard}>
          <div style={{ ...styles.statIcon, backgroundColor: '#FEF3C7', color: '#D97706' }}>
            <Clock size={19} />
          </div>
          <div style={styles.statValue}>{stats.pendingBookings}</div>
          <div style={styles.statLabel}>Pending</div>
        </div>

        <div style={styles.statCard}>
          <div style={{ ...styles.statIcon, backgroundColor: '#DBEAFE', color: '#2563EB' }}>
            <CheckCircle size={19} />
          </div>
          <div style={styles.statValue}>{stats.confirmedBookings}</div>
          <div style={styles.statLabel}>Confirmed</div>
        </div>

        <div style={styles.statCard}>
          <div style={{ ...styles.statIcon, backgroundColor: '#D1FAE5', color: '#059669' }}>
            <CheckCircle size={19} />
          </div>
          <div style={styles.statValue}>{stats.completedBookings}</div>
          <div style={styles.statLabel}>Completed</div>
        </div>

        <div style={styles.statCard}>
          <div style={{ ...styles.statIcon, backgroundColor: '#FEE2E2', color: '#DC2626' }}>
            <DollarSign size={19} />
          </div>
          <div style={styles.statValue}>£{stats.totalRevenue}</div>
          <div style={styles.statLabel}>Total revenue</div>
        </div>

        <div style={styles.statCard}>
          <div style={{ ...styles.statIcon, backgroundColor: '#E0E7FF', color: '#3730A3' }}>
            <Users size={19} />
          </div>
          <div style={styles.statValue}>{stats.totalStaff}</div>
          <div style={styles.statLabel}>Total staff</div>
        </div>

        <div style={styles.statCard}>
          <div style={{ ...styles.statIcon, backgroundColor: '#FEF3C7', color: '#F59E0B' }}>
            <Star size={19} />
          </div>
          <div style={styles.statValue}>{totalReviews}</div>
          <div style={styles.statLabel}>Total reviews</div>
          <div style={{ fontSize: '12px', color: '#D97706', marginTop: '4px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Star size={12} fill="#F59E0B" color="#F59E0B" /> {averageRating} / 5
          </div>
        </div>
      </div>

      {/* Tab Navigation */}
      <div style={tabStyles.container}>
        <button
          style={{ ...tabStyles.tab, ...(activeTab === 'dashboard' ? tabStyles.tabActive : {}) }}
          onClick={() => setActiveTab('dashboard')}
        >
          <LayoutDashboard size={15} />
          Dashboard
        </button>
      <button
  style={{
    ...tabStyles.tab,
    ...(activeTab === 'reviews' ? tabStyles.tabActive : {})
  }}
  onClick={() => {
    setActiveTab('reviews');
    fetchReviews();
  }}
>
  <MessageSquare size={15} />
  Reviews ({totalReviews})
</button>
        <button
          style={{ ...tabStyles.tab, ...(activeTab === 'staff' ? tabStyles.tabActive : {}) }}
          onClick={() => setActiveTab('staff')}
        >
          <Users size={15} />
          Staff ({stats.totalStaff})
        </button>
        <button
          style={{ ...tabStyles.tab, ...(activeTab === 'shop' ? tabStyles.tabActive : {}) }}
          onClick={() => setActiveTab('shop')}
        >
          <Store size={15} />
          Shop
        </button>
      </div>

      {/* DASHBOARD TAB */}
      {activeTab === 'dashboard' && (
        <div style={styles.mainContent} className="pd-main-content">
          <div>
            {/* Pending Bookings */}
            <div style={styles.card}>
              <div style={styles.cardTitle}>
                <Clock size={15} color="#D97706" />
                Pending bookings ({pendingBookings.length})
              </div>
              {pendingBookings.length === 0 ? (
                <div style={styles.noBookings}>No pending bookings</div>
              ) : (
                pendingBookings.map((booking) => (
                  <div key={booking._id} style={styles.bookingItem}>
                    <div style={styles.bookingInfo}>
                      <div style={styles.bookingCustomer}>
{booking.customerName ||
  `${booking.userId?.firstName || ''} ${booking.userId?.lastName || ''}`.trim() ||
  'Customer'}
                        </div>
                      <div style={styles.bookingService}>
                        {booking.selectedServices?.map((s) => s.name).join(', ') || 'Car Wash'} •{' '}
                        {booking.bookingDate ? new Date(booking.bookingDate).toLocaleDateString() : ''}
                      </div>
                      <div style={styles.bookingMeta}>
                        <Phone size={11} /> {booking.userId?.phone || booking.phone || 'N/A'}
                        <span>•</span>
                        <Car size={11} /> {booking.vehicleMake} {booking.vehicleModel}
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={styles.bookingAmount}>£{booking.totalAmount}</div>
                      <div style={styles.bookingActions}>
                        <button
                          onClick={() => handleAcceptBooking(booking._id)}
                          style={{ ...styles.actionBtn, ...styles.acceptBtn }}
                          disabled={actionLoading === booking._id}
                        >
                          {actionLoading === booking._id ? <Loader2 size={14} className="spinner" /> : <Check size={14} />}
                          Accept order
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
              {pendingBookings.length > 0 && (
                <Link to="/partner/bookings" style={styles.viewAllLink}>
                  View all pending bookings <ChevronRight size={15} />
                </Link>
              )}
            </div>

            {/* Confirmed Bookings */}
            <div style={styles.card}>
              <div style={styles.cardTitle}>
                <CheckCircle size={15} color="#2563EB" />
                Confirmed bookings ({confirmedBookings.length})
              </div>
              {confirmedBookings.length === 0 ? (
                <div style={styles.noBookings}>No confirmed bookings</div>
              ) : (
                confirmedBookings.slice(0, 10).map((booking) => (
                  <div key={booking._id} style={styles.bookingItem}>
                    <div style={styles.bookingInfo}>
                      <div style={styles.bookingCustomer}>
{booking.customerName ||
  `${booking.userId?.firstName || ''} ${booking.userId?.lastName || ''}`.trim() ||
  'Customer'}
                        </div>
                      <div style={styles.bookingService}>
                        {booking.selectedServices?.map((s) => s.name).join(', ') || 'Car Wash'} •{' '}
                        {booking.bookingDate ? new Date(booking.bookingDate).toLocaleDateString() : ''} • {booking.bookingTime}
                      </div>
                      <div style={styles.bookingMeta}>
                        <Phone size={11} /> {booking.userId?.phone || booking.phone || 'N/A'}
                        <span>•</span>
                        <Car size={11} /> {booking.vehicleMake} {booking.vehicleModel} ({booking.vehicleRegistration})
                      </div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={styles.bookingAmount}>£{booking.totalAmount}</div>
                      <div style={styles.bookingActions}>
                        <button
                          onClick={() => handleCompleteBooking(booking._id)}
                          style={{ ...styles.actionBtn, ...styles.completeBtn }}
                          disabled={actionLoading === booking._id}
                        >
                          {actionLoading === booking._id ? <Loader2 size={14} className="spinner" /> : <ThumbsUp size={14} />}
                          Complete
                        </button>

                        <button onClick={() => openStaffAssignment(booking)} style={{ ...styles.actionBtn, ...styles.assignStaffBtn }}>
                          <UserPlus2 size={13} />
                          Assign staff
                        </button>

                        <button onClick={() => openTracker(booking)} style={{ ...styles.actionBtn, ...styles.trackBtn }}>
                          <Navigation size={13} />
                          Track
                        </button>
                      </div>
                    </div>
                  </div>
                ))
              )}
              {confirmedBookings.length > 10 && (
                <Link to="/partner/bookings" style={styles.viewAllLink}>
                  View all confirmed bookings <ChevronRight size={15} />
                </Link>
              )}
            </div>
          </div>

          <div>
            {/* Business Profile */}
            <div style={styles.card}>
              <div style={styles.cardTitle}>
                <UserCircle size={15} color="#2563EB" />
                Business profile
              </div>
              {profile && (
                <div style={styles.profileSection}>
                  <div style={styles.profileHeader}>
                    <div style={styles.avatar}>{profile.businessName?.charAt(0) || 'B'}</div>
                    <div>
                      <div style={styles.profileName}>{profile.businessName}</div>
                      <span
                        style={{
                          ...styles.profileStatusRow,
                          backgroundColor: profile.status === 'approved' ? '#D1FAE5' : '#FEF3C7',
                          color: profile.status === 'approved' ? '#059669' : '#D97706',
                        }}
                      >
                        {profile.status === 'approved' ? <CheckCircle size={11} /> : <Clock size={11} />}
                        {profile.status === 'approved' ? 'Active partner' : 'Pending approval'}
                      </span>
                    </div>
                  </div>

                  {editing ? (
                    <>
                      <div>
                        <label style={styles.inputLabel}>Business name</label>
                        <input
                          type="text"
                          value={editForm.businessName || ''}
                          onChange={(e) => setEditForm({ ...editForm, businessName: e.target.value })}
                          style={styles.input}
                        />
                      </div>
                      <div>
                        <label style={styles.inputLabel}>Phone</label>
                        <input
                          type="text"
                          value={editForm.contactPhone || ''}
                          onChange={(e) => setEditForm({ ...editForm, contactPhone: e.target.value })}
                          style={styles.input}
                        />
                      </div>
                      <div>
                        <label style={styles.inputLabel}>Website</label>
                        <input
                          type="text"
                          value={editForm.website || ''}
                          onChange={(e) => setEditForm({ ...editForm, website: e.target.value })}
                          style={styles.input}
                        />
                      </div>
                      <div>
                        <label style={styles.inputLabel}>Description</label>
                        <textarea
                          value={editForm.description || ''}
                          onChange={(e) => setEditForm({ ...editForm, description: e.target.value })}
                          style={{ ...styles.input, minHeight: '80px', resize: 'vertical' }}
                        />
                      </div>
                      <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                        <button onClick={handleSave} style={styles.saveBtn}>
                          <CheckCircle size={15} /> Save
                        </button>
                        <button onClick={() => setEditing(false)} style={styles.cancelEditBtn}>
                          Cancel
                        </button>
                      </div>
                    </>
                  ) : (
                    <>
                      <div style={styles.profileDetail}>
                        <Mail size={15} color="#98A2B3" />
                        <span>{profile.contactEmail}</span>
                      </div>
                      <div style={styles.profileDetail}>
                        <Phone size={15} color="#98A2B3" />
                        <span>{profile.contactPhone}</span>
                      </div>
                      <div style={styles.profileDetail}>
                        <MapPin size={15} color="#98A2B3" />
                        <span>
                          {profile.businessAddress?.street}, {profile.businessAddress?.city}, {profile.businessAddress?.postcode}
                        </span>
                      </div>
                      {profile.website && (
                        <div style={styles.profileDetail}>
                          <Globe size={15} color="#98A2B3" />
                          <a href={profile.website} target="_blank" rel="noopener noreferrer" style={{ color: '#2563EB', fontWeight: '600' }}>
                            {profile.website}
                          </a>
                        </div>
                      )}
                      {profile.description && (
                        <div style={{ ...styles.profileDetail, flexDirection: 'column', alignItems: 'flex-start', gap: '3px' }}>
                          <span style={styles.inputLabel}>Description</span>
                          <span style={{ fontSize: '13.5px', color: '#0F172A' }}>{profile.description}</span>
                        </div>
                      )}
                      <button onClick={handleEdit} style={styles.editBtn}>
                        <Edit2 size={14} /> Edit profile
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Quick Actions */}
            <div style={styles.card}>
              <div style={styles.cardTitle}>
                <Settings size={15} color="#2563EB" />
                Quick actions
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '7px' }}>
                <Link
                  to="/booking"
                  style={styles.actionLink}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#EFF4FF')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#F7F8FA')}
                >
                  <Plus size={15} /> Create new booking
                </Link>
                <Link
                  to="/partner/bookings"
                  style={styles.actionLink}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#EFF4FF')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#F7F8FA')}
                >
                  <Eye size={15} /> View all bookings
                </Link>
                <Link
                  to="/partner/settings"
                  style={styles.actionLink}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#EFF4FF')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#F7F8FA')}
                >
                  <Settings size={15} /> Shop settings
                </Link>
                <button
                  onClick={() => setActiveTab('staff')}
                  style={styles.actionLink}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#EFF4FF')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#F7F8FA')}
                >
                  <Users size={15} /> Manage staff
                </button>
                <button
                  onClick={() => setActiveTab('shop')}
                  style={styles.actionLink}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#EFF4FF')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#F7F8FA')}
                >
                  <Store size={15} /> Manage shop
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* REVIEWS TAB */}
      {activeTab === 'reviews' && (
        <div>
          <div style={{ ...styles.card, marginBottom: '18px' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '18px', flexWrap: 'wrap' }}>
              <div>
                <div style={styles.inputLabel}>Average rating</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '4px' }}>
                  <span style={{ fontSize: '32px', fontWeight: '800', color: '#0F172A' }}>{averageRating}</span>
                  <div>
                    {renderStars(Math.round(averageRating))}
                    <div style={{ fontSize: '11.5px', color: '#98A2B3', marginTop: '2px' }}>
                      {totalReviews} review{totalReviews !== 1 ? 's' : ''}
                    </div>
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', gap: '16px', marginLeft: 'auto', flexWrap: 'wrap' }}>
                {[5, 4, 3, 2, 1].map((rating) => (
                  <div key={rating} style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '11px', color: '#98A2B3', fontWeight: '700' }}>{rating}★</div>
                    <div style={{ fontSize: '16px', fontWeight: '800', color: '#0F172A' }}>{ratingDistribution[rating] || 0}</div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {reviewsLoading ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <Loader2 size={30} className="spinner" color="#2563EB" />
            </div>
          ) : reviews.length === 0 ? (
            <div style={{ ...styles.card, textAlign: 'center', padding: '48px 20px' }}>
              <MessageSquare size={40} color="#B8C4D9" />
              <h3 style={{ color: '#0F172A', marginTop: '12px', fontSize: '15.5px', fontWeight: '700' }}>No reviews yet</h3>
              <p style={{ color: '#667085', fontSize: '13.5px' }}>You haven't received any reviews yet. Keep providing great service.</p>
            </div>
          ) : (
            reviews.map((review) => (
              <div key={review._id} style={reviewStyles.reviewCard}>
                <div style={reviewStyles.reviewHeader}>
                  <div>
                    <div style={reviewStyles.reviewCustomer}>
                      <UserCircle size={15} color="#98A2B3" />
                      {review.customer?.name || 'Customer'}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '5px', flexWrap: 'wrap' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                        {renderStars(review.rating)}
                        <span style={{ fontSize: '13px', fontWeight: '700', color: '#0F172A' }}>{review.rating}★</span>
                      </div>
                      <span style={reviewStyles.reviewMetaText}>
                        <Calendar size={11} />
                        {new Date(review.createdAt).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                      </span>
                      <span style={reviewStyles.reviewMetaText}>
                        <Clock size={11} />
                        {new Date(review.createdAt).toLocaleTimeString('en-GB', { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                </div>

                <div style={reviewStyles.infoStrip}>
                  <div style={reviewStyles.infoItem}>
                    <Mail size={12} color="#98A2B3" />
                    <span style={reviewStyles.infoLabel}>Email:</span> {review.customer?.email || 'N/A'}
                  </div>
                  <div style={reviewStyles.infoItem}>
                    <Phone size={12} color="#98A2B3" />
                    <span style={reviewStyles.infoLabel}>Phone:</span> {review.customer?.phone || 'N/A'}
                  </div>
                </div>

                <div style={reviewStyles.reviewTitle}>{review.title}</div>
                <div style={reviewStyles.reviewComment}>&ldquo;{review.comment}&rdquo;</div>

                {review.services && review.services.length > 0 && (
                  <div style={{ marginTop: '10px', padding: '10px 14px', backgroundColor: '#EFF4FF', borderRadius: '10px', border: '1px solid #DBEAFE' }}>
                    <div style={{ ...styles.inputLabel, display: 'flex', alignItems: 'center', gap: '5px', marginBottom: '6px' }}>
                      <Wrench size={11} /> Services
                    </div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                      {review.services.map((service, idx) => (
                        <span
                          key={idx}
                          style={{
                            padding: '3px 11px',
                            backgroundColor: '#DBEAFE',
                            color: '#1D4ED8',
                            borderRadius: '50px',
                            fontSize: '11.5px',
                            fontWeight: '700',
                          }}
                        >
{service.name && service.name.length > 20
  ? 'Service'
  : service.name}
{service.price > 0 && ` (£${service.price})`}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div
                  style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                    gap: '8px',
                    marginTop: '10px',
                    padding: '10px 14px',
                    backgroundColor: '#F7F8FA',
                    borderRadius: '10px',
                  }}
                >
                  <div style={reviewStyles.infoItem}>
                    <Car size={12} color="#98A2B3" />
                    <span style={reviewStyles.infoLabel}>Vehicle:</span> {review.vehicle?.make} {review.vehicle?.model}
                  </div>
                  <div style={reviewStyles.infoItem}>
                    <span style={reviewStyles.infoLabel}>Reg:</span> {review.vehicle?.registration}
                  </div>
                  <div style={reviewStyles.infoItem}>
                    <span style={reviewStyles.infoLabel}>Colour:</span> {review.vehicle?.colour}
                  </div>
                  <div style={reviewStyles.infoItem}>
                    <Calendar size={12} color="#98A2B3" />
                    <span style={reviewStyles.infoLabel}>Date:</span>{' '}
                    {review.booking?.date ? new Date(review.booking.date).toLocaleDateString() : 'N/A'}
                  </div>
                  <div style={reviewStyles.infoItem}>
                    <Clock size={12} color="#98A2B3" />
                    <span style={reviewStyles.infoLabel}>Time:</span> {review.booking?.time || 'N/A'}
                  </div>
                  <div style={reviewStyles.infoItem}>
                    <DollarSign size={12} color="#98A2B3" />
                    <span style={reviewStyles.infoLabel}>Total:</span>{' '}
                    <span style={{ fontWeight: '700', color: '#2563EB' }}>£{review.booking?.totalAmount || 0}</span>
                  </div>
                </div>

                {review.booking?.address && (
                  <div style={{ ...reviewStyles.infoItem, marginTop: '8px', padding: '4px 4px' }}>
                    <MapPin size={13} color="#98A2B3" />
                    {review.booking.address}
                    {review.booking.postcode && `, ${review.booking.postcode}`}
                  </div>
                )}

                <div style={{ display: 'flex', gap: '18px', marginTop: '10px', padding: '10px 14px', backgroundColor: '#F7F8FA', borderRadius: '10px', flexWrap: 'wrap' }}>
                  {review.serviceQuality && (
                    <div>
                      <span style={{ fontSize: '10.5px', color: '#98A2B3', fontWeight: '700' }}>Service quality</span>
                      <div>{renderStars(review.serviceQuality)}</div>
                    </div>
                  )}
                  {review.punctuality && (
                    <div>
                      <span style={{ fontSize: '10.5px', color: '#98A2B3', fontWeight: '700' }}>Punctuality</span>
                      <div>{renderStars(review.punctuality)}</div>
                    </div>
                  )}
                  {review.professionalism && (
                    <div>
                      <span style={{ fontSize: '10.5px', color: '#98A2B3', fontWeight: '700' }}>Professionalism</span>
                      <div>{renderStars(review.professionalism)}</div>
                    </div>
                  )}
                </div>

                {review.partnerReply ? (
                  <div style={reviewStyles.reviewReply}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                      <ThumbsUp size={13} color="#2563EB" />
                      <span style={{ fontSize: '12.5px', fontWeight: '700', color: '#1E40AF' }}>Your reply</span>
                      <span style={{ fontSize: '11px', color: '#98A2B3', marginLeft: 'auto' }}>
{review.partnerReply?.repliedAt
  ? new Date(review.partnerReply.repliedAt).toLocaleDateString('en-GB')
  : ''}
                        </span>
                    </div>
                    <p style={{ fontSize: '13.5px', color: '#101828', margin: 0 }}>{review.partnerReply.comment}</p>
                  </div>
                ) : (
                  <div style={{ marginTop: '12px' }}>
                    {replyingTo === review._id ? (
                      <div>
                        <textarea
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Write your reply to this customer..."
                          style={reviewStyles.replyTextarea}
                          maxLength="500"
                        />
                        <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                          <button onClick={() => handleReplyToReview(review._id)} style={reviewStyles.replyBtn} disabled={replyLoading}>
                            {replyLoading ? (
                              <>
                                <Loader2 size={14} className="spinner" />
                                Sending...
                              </>
                            ) : (
                              <>
                                <ThumbsUp size={14} />
                                Send reply
                              </>
                            )}
                          </button>
                          <button
                            onClick={() => {
                              setReplyingTo(null);
                              setReplyText('');
                            }}
                            style={{
                              padding: '9px 16px',
                              backgroundColor: '#F1F4F8',
                              border: 'none',
                              borderRadius: '9px',
                              cursor: 'pointer',
                              fontSize: '12.5px',
                              fontWeight: '700',
                              color: '#667085',
                            }}
                          >
                            Cancel
                          </button>
                        </div>
                      </div>
                    ) : (
                      <button
                        onClick={() => setReplyingTo(review._id)}
                        style={{
                          padding: '7px 14px',
                          backgroundColor: '#F7F8FA',
                          border: '1px solid #EEF1F5',
                          borderRadius: '9px',
                          cursor: 'pointer',
                          fontSize: '12.5px',
                          fontWeight: '700',
                          color: '#0F172A',
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#EFF4FF')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#F7F8FA')}
                      >
                        <MessageSquare size={13} />
                        Reply to review
                      </button>
                    )}
                  </div>
                )}
              </div>
            ))
          )}
        </div>
      )}

      {/* STAFF TAB */}
      {activeTab === 'staff' && <StaffManagement />}

      {/* SHOP TAB */}
      {activeTab === 'shop' && <ShopManagement />}

      {/* STAFF ASSIGNMENT MODAL */}
      {showStaffAssignment && selectedBookingForStaff && (
        <StaffAssignmentModal booking={selectedBookingForStaff} onClose={closeStaffAssignment} onAssign={handleStaffAssignment} />
      )}

      {/* TRACKER MODAL */}
      {showTracker && bookingToTrack && (
        <div style={styles.trackerOverlay} onClick={closeTracker}>
          <div style={styles.trackerModal} onClick={(e) => e.stopPropagation()}>
            <button
              style={styles.trackerClose}
              onClick={closeTracker}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#E4E8EE')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#F1F4F8')}
            >
              <X size={17} />
            </button>

            <div style={styles.trackerHeader}>
              <div style={styles.trackerIcon}>
                <Target size={20} color="#8B5CF6" />
              </div>
              <div>
                <h3 style={styles.trackerTitle}>Live location tracker</h3>
                <p style={styles.trackerSubtitle}>
                  Booking #{bookingToTrack._id?.slice(-6).toUpperCase()} • Customer: {bookingToTrack.userId?.firstName || 'Customer'}
                </p>
              </div>
            </div>

            <LiveLocationTracker
              bookingId={bookingToTrack._id}
              destinationAddress={bookingToTrack.address_line1 || bookingToTrack.address || 'Customer Location'}
              destinationCoords={getDestinationCoords(bookingToTrack)}
              onStatusChange={handleTrackerStatusChange}
            />
          </div>
        </div>
      )}

      <style>{`
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        .spinner { animation: spin 1s linear infinite; }
        @media (max-width: 900px) {
          .pd-main-content { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};

export default PartnerDashboard;