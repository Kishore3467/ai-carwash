import React, { useState, useEffect, useContext } from "react";
import { useParams, Link, useNavigate } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import api from "../../services/api";
import ReviewForm from "../../components/Review/ReviewForm";
import {
  ChevronLeft,
  Calendar,
  Clock,
  MapPin,
  Car,
  User,
  Phone,
  Mail,
  CheckCircle,
  XCircle,
  Clock as ClockIcon,
  AlertCircle,
  Loader2,
  MessageSquare,
  Star,
  Calendar as CalendarIcon,
  ThumbsUp,
  X,
} from "lucide-react";

const BookingDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cancelling, setCancelling] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  // Review states
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [hasReview, setHasReview] = useState(false);
  const [existingReview, setExistingReview] = useState(null);
  const [reviewLoading, setReviewLoading] = useState(false);

  useEffect(() => {
    if (id) {
      fetchBookingDetails();
    }
  }, [id]);

  useEffect(() => {
    if (booking && booking.status === "completed") {
      checkReview();
    }
  }, [booking]);

  const fetchBookingDetails = async () => {
    setLoading(true);
    setError(null);
    try {
      const token = sessionStorage.getItem("authToken");
      const response = await api.get(`/api/bookings/${id}`, {
        headers: {
          Authorization: token ? `Bearer ${token}` : undefined,
        },
        withCredentials: true,
      });

      if (response.data.success) {
        console.log(
  '📦 FULL BOOKING DATA:',
  response.data.data
);
        setBooking(response.data.data);
      } else {
        setError("Failed to load booking details");
      }
    } catch (error) {
      console.error("Error fetching booking:", error);
      if (error.response?.status === 404) {
        setError("Booking not found");
      } else {
        setError(error.response?.data?.message || "Failed to load booking details");
      }
    } finally {
      setLoading(false);
    }
  };

  const checkReview = async () => {
    try {
      setReviewLoading(true);
      const token = sessionStorage.getItem("authToken");
      const response = await api.get(`/api/reviews/booking/${id}`, {
        headers: {
          Authorization: token ? `Bearer ${token}` : undefined,
        },
        withCredentials: true,
      });

      if (response.data.success) {
        setHasReview(true);
        setExistingReview(response.data.data);
      }
    } catch (error) {
      setHasReview(false);
      setExistingReview(null);
    } finally {
      setReviewLoading(false);
    }
  };

  const handleReviewSuccess = (reviewData) => {
    setHasReview(true);
    setExistingReview(reviewData);
    setShowReviewForm(false);
    fetchBookingDetails();
  };

  const handleCancelBooking = async () => {
    if (!window.confirm("Are you sure you want to cancel this booking?")) return;

    setCancelling(true);
    try {
      const token = sessionStorage.getItem("authToken");
      const response = await api.put(
        `/api/bookings/${id}/cancel`,
        {},
        {
          headers: {
            Authorization: token ? `Bearer ${token}` : undefined,
          },
          withCredentials: true,
        }
      );

      if (response.data.success) {
        setBooking((prev) => ({ ...prev, status: "cancelled" }));
      }
    } catch (error) {
      console.error("Error cancelling booking:", error);
      alert(error.response?.data?.message || "Failed to cancel booking");
    } finally {
      setCancelling(false);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: { bg: "#FEF3C7", color: "#D97706", icon: <ClockIcon size={14} />, label: "Pending" },
      confirmed: { bg: "#DBEAFE", color: "#2563EB", icon: <CheckCircle size={14} />, label: "Confirmed" },
      in_progress: { bg: "#E0E7FF", color: "#3730A3", icon: <Loader2 size={14} className="spinner" />, label: "In Progress" },
      completed: { bg: "#D1FAE5", color: "#059669", icon: <CheckCircle size={14} />, label: "Completed" },
      cancelled: { bg: "#FEE2E2", color: "#DC2626", icon: <XCircle size={14} />, label: "Cancelled" },
    };
    return styles[status] || styles.pending;
  };

  const formatDate = (dateString) => {
    if (!dateString) return "Date not set";
    const date = new Date(dateString);
    return date.toLocaleDateString("en-GB", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };

  const renderStars = (rating) => (
    <div style={{ display: "flex", gap: "2px" }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <Star
          key={star}
          size={15}
          fill={star <= rating ? "#F59E0B" : "none"}
          color={star <= rating ? "#F59E0B" : "#D1D5DB"}
        />
      ))}
    </div>
  );

  const openImageModal = (imageUrl) => setSelectedImage(imageUrl);
  const closeImageModal = () => setSelectedImage(null);

  const getFullImageUrl = (imageUrl) => {
    if (!imageUrl) return null;
    if (imageUrl.startsWith("http://") || imageUrl.startsWith("https://")) return imageUrl;
    if (imageUrl.startsWith("/uploads")) return `${process.env.VITE_API_URL}${imageUrl}`;
    if (!imageUrl.includes("/")) return `${process.env.VITE_API_URL}/uploads/vehicles/${imageUrl}`;
    return `${process.env.VITE_API_URL}${imageUrl}`;
  };

  const styles = {
    page: {
      background: "#F7F8FA",
      minHeight: "100vh",
      fontFamily: "'DM Sans', sans-serif",
      textAlign: "left", 
    },
    container: {
      maxWidth: "900px",
      margin: "0 auto",
      padding: "36px 24px 64px",
      marginTop: "60px",
    },
    header: {
      display: "flex",
      justifyContent: "space-between",
      alignItems: "flex-start",
      marginBottom: "22px",
      flexWrap: "wrap",
      gap: "14px",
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
    titleRow: {
      display: "flex",
      alignItems: "center",
      gap: "10px",
      flexWrap: "wrap",
    },
    title: {
      fontSize: "24px",
      fontWeight: "800",
      color: "#0F172A",
      margin: 0,
      letterSpacing: "-0.01em",
    },
    bookingId: {
      fontSize: "12px",
      color: "#98A2B3",
      fontFamily: "monospace",
      fontWeight: "600",
    },
    statusBadge: {
      display: "inline-flex",
      alignItems: "center",
      gap: "6px",
      padding: "7px 14px",
      borderRadius: "50px",
      fontSize: "12.5px",
      fontWeight: "700",
      alignSelf: "flex-start",
    },
    card: {
      backgroundColor: "#ffffff",
      borderRadius: "16px",
      border: "1px solid #EEF1F5",
      padding: "20px",
      marginBottom: "14px",
      boxShadow: "0 1px 2px rgba(16,24,40,0.04)",
      transition: "border-color 0.2s ease, box-shadow 0.2s ease",
    },
    cardTitle: {
      fontSize: "14.5px",
      fontWeight: "700",
      color: "#0F172A",
      marginBottom: "14px",
      display: "flex",
      alignItems: "center",
      gap: "8px",
      textTransform: "uppercase",
      letterSpacing: "0.03em",
    },
    detailGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
      gap: "16px",
    },
    detailItem: {
      display: "flex",
      flexDirection: "column",
      gap: "4px",
    },
    detailLabel: {
      fontSize: "11px",
      fontWeight: "600",
      color: "#98A2B3",
      textTransform: "uppercase",
      letterSpacing: "0.04em",
    },
    detailValue: {
      fontSize: "14px",
      color: "#101828",
      fontWeight: "600",
      display: "flex",
      alignItems: "center",
      gap: "6px",
      wordBreak: "break-word",
    },
    imageSection: {
      marginTop: "18px",
      paddingTop: "16px",
      borderTop: "1px solid #F1F4F8",
    },
    imageGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(3, 1fr)",
      gap: "10px",
      marginTop: "10px",
    },
    imageItem: {
      borderRadius: "12px",
      overflow: "hidden",
      aspectRatio: "1",
      backgroundColor: "#F1F4F8",
      border: "1px solid #EEF1F5",
      cursor: "pointer",
      position: "relative",
      transition: "box-shadow 0.2s ease, transform 0.2s ease",
    },
    modalOverlay: {
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgba(15,23,42,0.92)",
      zIndex: 9999,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px",
      cursor: "pointer",
    },
    modalImage: {
      maxWidth: "90%",
      maxHeight: "90%",
      objectFit: "contain",
      borderRadius: "12px",
    },
    modalClose: {
      position: "absolute",
      top: "24px",
      right: "24px",
      color: "#ffffff",
      cursor: "pointer",
      background: "rgba(255,255,255,0.12)",
      border: "none",
      borderRadius: "50%",
      width: "40px",
      height: "40px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      transition: "background-color 0.15s ease",
    },
    servicesList: {
      display: "flex",
      flexWrap: "wrap",
      gap: "8px",
    },
    serviceTag: {
      padding: "6px 13px",
      backgroundColor: "#EFF4FF",
      color: "#2563EB",
      borderRadius: "50px",
      fontSize: "12.5px",
      fontWeight: "600",
    },
    totalRow: {
      marginTop: "16px",
      paddingTop: "16px",
      borderTop: "1px solid #F1F4F8",
      display: "flex",
      justifyContent: "space-between",
      alignItems: "center",
    },
    totalPrice: {
      fontSize: "20px",
      fontWeight: "800",
      color: "#2563EB",
    },
    actionButtons: {
      display: "flex",
      gap: "10px",
      marginBottom: "14px",
      flexWrap: "wrap",
    },
    actionBtn: {
      padding: "11px 20px",
      borderRadius: "12px",
      fontSize: "13.5px",
      fontWeight: "700",
      cursor: "pointer",
      transition: "background-color 0.15s ease, border-color 0.15s ease",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "7px",
      flex: "1",
      minWidth: "150px",
      border: "1.5px solid transparent",
    },
    cancelBtn: {
      backgroundColor: "#FEF2F2",
      color: "#DC2626",
      borderColor: "#FCD3D3",
    },
    rescheduleBtn: {
      backgroundColor: "#EFF4FF",
      color: "#2563EB",
      borderColor: "#D6E4FF",
    },
    reviewBtnMain: {
      backgroundColor: "#2563EB",
      color: "#ffffff",
      boxShadow: "0 2px 8px rgba(37,99,235,0.24)",
    },
    contactBtn: {
      backgroundColor: "#ffffff",
      color: "#101828",
      border: "1.5px solid #E4E8EE",
    },
    timeline: {
      display: "flex",
      flexDirection: "column",
      gap: "14px",
    },
    timelineItem: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
    },
    timelineDot: {
      width: "10px",
      height: "10px",
      borderRadius: "50%",
      flexShrink: 0,
    },
    timelineLabel: {
      fontSize: "13.5px",
      color: "#101828",
      fontWeight: "600",
    },
    timelineSub: {
      fontSize: "12px",
      color: "#98A2B3",
    },
    reviewSection: {
      padding: "16px",
      backgroundColor: "#F7F8FA",
      borderRadius: "14px",
      border: "1px solid #EEF1F5",
    },
    reviewHeader: {
      display: "flex",
      alignItems: "center",
      gap: "8px",
      marginBottom: "8px",
      flexWrap: "wrap",
    },
    reviewComment: {
      fontSize: "13.5px",
      color: "#475569",
      marginTop: "8px",
      lineHeight: "1.6",
    },
    loadingContainer: {
      display: "flex",
      flexDirection: "column",
      alignItems: "center",
      justifyContent: "center",
      padding: "80px 20px",
      gap: "14px",
    },
    errorContainer: {
      textAlign: "center",
      padding: "56px 20px",
      backgroundColor: "#ffffff",
      borderRadius: "18px",
      border: "1.5px dashed #FCA5A5",
      maxWidth: "480px",
      margin: "60px auto",
    },
  };

  // Loading State
  if (loading) {
    return (
      <div style={styles.page}>
        <div style={styles.container}>
          <div style={styles.loadingContainer}>
            <Loader2 size={36} className="spinner" color="#2563EB" />
            <p style={{ color: "#667085", fontSize: "13.5px", fontFamily: "'DM Sans', sans-serif" }}>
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
            <h3 style={{ color: "#0F172A", marginTop: "14px", fontSize: "17px", fontWeight: "800" }}>
              Booking not found
            </h3>
            <p style={{ color: "#667085", fontSize: "13.5px", marginTop: "6px" }}>
              {error || "The booking you are looking for does not exist."}
            </p>
            <Link
              to="/bookings"
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: "6px",
                marginTop: "20px",
                padding: "10px 24px",
                backgroundColor: "#2563EB",
                color: "#ffffff",
                borderRadius: "12px",
                textDecoration: "none",
                fontWeight: "700",
                fontSize: "13.5px",
              }}
            >
              <ChevronLeft size={15} /> Back to my bookings
            </Link>
          </div>
        </div>
      </div>
    );
  }

  const status = getStatusBadge(booking.status);
  const canCancel = ["pending", "confirmed"].includes(booking.status);
  const isCompleted = booking.status === "completed";
  const hasImages = booking.vehicleImages && booking.vehicleImages.length > 0;
  const validImages = hasImages ? booking.vehicleImages.filter((img) => img && img.url) : [];

  return (
    <div style={styles.page}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; }
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        .spinner { animation: spin 1s linear infinite; }
        .bd-card:hover { border-color: #D6E4FF !important; box-shadow: 0 8px 20px rgba(37,99,235,0.08) !important; }
        .bd-image-item:hover { box-shadow: 0 6px 16px rgba(0,0,0,0.15) !important; transform: translateY(-2px); }
        .bd-image-item img { transition: transform 0.35s ease; }
        .bd-image-item:hover img { transform: scale(1.06); }
      `}</style>
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <div style={styles.headerLeft}>
            <Link
              to="/bookings"
              style={styles.backLink}
              onMouseEnter={(e) => (e.currentTarget.style.color = "#2563EB")}
              onMouseLeave={(e) => (e.currentTarget.style.color = "#667085")}
            >
              <ChevronLeft size={15} />
              Back to my bookings
            </Link>
            <div style={styles.titleRow}>
              <h1 style={styles.title}>Booking details</h1>
              <span style={styles.bookingId}>#{booking._id?.slice(-8).toUpperCase()}</span>
            </div>
          </div>
          <span
            style={{
              ...styles.statusBadge,
              backgroundColor: status.bg,
              color: status.color,
            }}
          >
            {status.icon}
            {status.label}
          </span>
        </div>

        {/* Actions */}
        <div style={styles.actionButtons}>
          {canCancel && (
            <button
              style={{ ...styles.actionBtn, ...styles.cancelBtn }}
              onClick={handleCancelBooking}
              disabled={cancelling}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#FEE2E2")}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#FEF2F2")}
            >
              {cancelling ? (
                <>
                  <Loader2 size={15} className="spinner" /> Cancelling...
                </>
              ) : (
                <>
                  <XCircle size={15} /> Cancel booking
                </>
              )}
            </button>
          )}
          {!isCompleted && (
            <button
              style={{ ...styles.actionBtn, ...styles.rescheduleBtn }}
              onClick={() => navigate(`/reschedule/${booking._id}`)}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#DBEAFE")}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#EFF4FF")}
            >
              <CalendarIcon size={15} /> Reschedule
            </button>
          )}
          <button
            style={{ ...styles.actionBtn, ...styles.contactBtn }}
            onClick={() => (window.location.href = "mailto:support@Washora.com")}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#F8FAFC")}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#ffffff")}
          >
            <MessageSquare size={15} /> Contact support
          </button>
        </div>

        {/* Vehicle Details */}
        <div className="bd-card" style={styles.card}>
          <h3 style={styles.cardTitle}>
            <Car size={16} color="#2563EB" /> Vehicle details
          </h3>
          <div style={styles.detailGrid}>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Make & model</span>
              <span style={styles.detailValue}>
                {booking.vehicleMake} {booking.vehicleModel}
              </span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Registration</span>
              <span style={styles.detailValue}>{booking.vehicleRegistration}</span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Colour</span>
              <span style={styles.detailValue}>{booking.vehicleColour}</span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Size</span>
              <span style={styles.detailValue}>
                {booking.vehicleSize === "small"
                  ? "Small to medium"
                  : booking.vehicleSize === "large"
                  ? "Large (SUV/4x4)"
                  : "Premium/luxury"}
              </span>
            </div>
          </div>

          {validImages.length > 0 && (
            <div style={styles.imageSection}>
              <span style={styles.detailLabel}>Vehicle photos ({validImages.length})</span>
              <div style={styles.imageGrid}>
                {validImages.map((img, idx) => {
                  const imageUrl = getFullImageUrl(img.url);
                  return (
                    <div
                      key={idx}
                      className="bd-image-item"
                      style={styles.imageItem}
                      onClick={() => openImageModal(imageUrl)}
                    >
                      <img
                        src={imageUrl}
                        alt={`Vehicle ${idx + 1}`}
                        style={{ width: "100%", height: "100%", objectFit: "cover" }}
                        onError={(e) => {
                          e.target.style.display = "none";
                          const parent = e.target.parentElement;
                          if (parent) {
                            parent.innerHTML = `
                              <div style="display:flex;align-items:center;justify-content:center;height:100%;background:#F1F4F8;color:#98A2B3;flex-direction:column;gap:4px;padding:8px;">
                                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                  <rect x="3" y="3" width="18" height="18" rx="2" />
                                  <circle cx="8.5" cy="8.5" r="1.5" />
                                  <polyline points="21 15 16 10 5 21" />
                                </svg>
                                <span style="font-size:10px;font-weight:600;">No image</span>
                              </div>
                            `;
                          }
                        }}
                      />
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* Services */}
        <div className="bd-card" style={styles.card}>
          <h3 style={styles.cardTitle}>
            <Star size={16} color="#2563EB" /> Selected services
          </h3>
          <div style={styles.servicesList}>
            {booking.selectedServices?.map((service, idx) => (
              <span key={idx} style={styles.serviceTag}>
                {typeof service === "string" ? service : service.name || "Service"}
              </span>
            ))}
            {(!booking.selectedServices || booking.selectedServices.length === 0) && (
              <span style={{ color: "#667085", fontSize: "13.5px" }}>No services selected</span>
            )}
          </div>
          {booking.totalAmount && (
            <div style={styles.totalRow}>
              <span style={styles.detailLabel}>Total amount</span>
              <span style={styles.totalPrice}>£{booking.totalAmount}</span>
            </div>
          )}
        </div>

        {/* Location & Time */}
        <div className="bd-card" style={styles.card}>
          <h3 style={styles.cardTitle}>
            <MapPin size={16} color="#2563EB" /> Location & time
          </h3>
          <div style={styles.detailGrid}>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Address</span>
              <span style={styles.detailValue}>{booking.address || booking.address_line1}</span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Postcode</span>
              <span style={styles.detailValue}>{booking.postcode}</span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Date</span>
              <span style={styles.detailValue}>
                <Calendar size={14} color="#667085" /> {formatDate(booking.bookingDate)}
              </span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Time</span>
              <span style={styles.detailValue}>
                <Clock size={14} color="#667085" /> {booking.bookingTime}
              </span>
            </div>
          </div>
        </div>

        {/* Contact */}
        <div className="bd-card" style={styles.card}>
          <h3 style={styles.cardTitle}>
            <User size={16} color="#2563EB" /> Contact details
          </h3>
          <div style={styles.detailGrid}>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Phone</span>
              <span style={styles.detailValue}>
                <Phone size={14} color="#667085" /> {booking.phone}
              </span>
            </div>
            <div style={styles.detailItem}>
              <span style={styles.detailLabel}>Email</span>
              <span style={styles.detailValue}>
                <Mail size={14} color="#667085" /> {booking.email}
              </span>
            </div>
          </div>
        </div>

        {/* Review Section */}
        {isCompleted && (
          <div className="bd-card" style={styles.card}>
            <h3 style={styles.cardTitle}>
              <Star size={16} color="#F59E0B" /> Your review
            </h3>

            {reviewLoading ? (
              <div style={{ textAlign: "center", padding: "20px" }}>
                <Loader2 size={22} className="spinner" color="#2563EB" />
              </div>
            ) : hasReview && existingReview ? (
              <div style={styles.reviewSection}>
                <div style={styles.reviewHeader}>
                  {renderStars(existingReview.rating)}
                  <span style={{ fontSize: "13.5px", fontWeight: "700", color: "#0F172A" }}>
                    {existingReview.title}
                  </span>
                  <span style={{ marginLeft: "auto", fontSize: "11.5px", color: "#98A2B3" }}>
                    {new Date(existingReview.createdAt).toLocaleDateString("en-GB")}
                  </span>
                </div>
                <p style={styles.reviewComment}>{existingReview.comment}</p>

                {(existingReview.serviceQuality || existingReview.punctuality || existingReview.professionalism) && (
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(3, 1fr)",
                      gap: "10px",
                      marginTop: "14px",
                      paddingTop: "14px",
                      borderTop: "1px solid #EEF1F5",
                    }}
                  >
                    {existingReview.serviceQuality && (
                      <div>
                        <span style={{ fontSize: "10.5px", color: "#98A2B3", fontWeight: "600" }}>
                          Service quality
                        </span>
                        <div>{renderStars(existingReview.serviceQuality)}</div>
                      </div>
                    )}
                    {existingReview.punctuality && (
                      <div>
                        <span style={{ fontSize: "10.5px", color: "#98A2B3", fontWeight: "600" }}>
                          Punctuality
                        </span>
                        <div>{renderStars(existingReview.punctuality)}</div>
                      </div>
                    )}
                    {existingReview.professionalism && (
                      <div>
                        <span style={{ fontSize: "10.5px", color: "#98A2B3", fontWeight: "600" }}>
                          Professionalism
                        </span>
                        <div>{renderStars(existingReview.professionalism)}</div>
                      </div>
                    )}
                  </div>
                )}

                {existingReview.partnerReply && (
                  <div
                    style={{
                      marginTop: "14px",
                      padding: "14px",
                      backgroundColor: "#EFF4FF",
                      borderRadius: "12px",
                      borderLeft: "3px solid #2563EB",
                    }}
                  >
                    <div style={{ display: "flex", alignItems: "center", gap: "6px", marginBottom: "4px" }}>
                      <ThumbsUp size={13} color="#2563EB" />
                      <span style={{ fontSize: "12.5px", fontWeight: "700", color: "#1E40AF" }}>
                        Partner response
                      </span>
                      <span style={{ fontSize: "11px", color: "#98A2B3", marginLeft: "auto" }}>
                        {new Date(existingReview.partnerReply.repliedAt).toLocaleDateString("en-GB")}
                      </span>
                    </div>
                    <p style={{ fontSize: "13.5px", color: "#101828", margin: 0 }}>
                      {existingReview.partnerReply.comment}
                    </p>
                  </div>
                )}
              </div>
            ) : (
              <div>
                <p style={{ color: "#667085", marginBottom: "14px", fontSize: "13.5px" }}>
                  Your car wash is complete. Share your experience with a review.
                </p>
                {!showReviewForm ? (
                  <button
                    style={{ ...styles.actionBtn, ...styles.reviewBtnMain, flex: "none", minWidth: "auto" }}
                    onClick={() => setShowReviewForm(true)}
                    onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "#1D4ED8")}
                    onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "#2563EB")}
                  >
                    <Star size={15} /> Write a review
                  </button>
                ) : (
                 <ReviewForm
  bookingId={booking?._id || booking?.id}
  customerEmail={
    booking?.email ||
    booking?.customerEmail ||
    booking?.userId?.email ||
    ''
  }
  onSuccess={handleReviewSuccess}
  onCancel={() => setShowReviewForm(false)}
/>
                )}
              </div>
            )}
          </div>
        )}

        {/* Notes */}
        {booking.notes && (
          <div className="bd-card" style={styles.card}>
            <h3 style={styles.cardTitle}>
              <MessageSquare size={16} color="#2563EB" /> Notes
            </h3>
            <p style={{ color: "#475569", margin: 0, fontSize: "13.5px", lineHeight: "1.6" }}>{booking.notes}</p>
          </div>
        )}

        {/* Timeline */}
        <div className="bd-card" style={styles.card}>
          <h3 style={styles.cardTitle}>
            <ClockIcon size={16} color="#2563EB" /> Booking timeline
          </h3>
          <div style={styles.timeline}>
            <div style={styles.timelineItem}>
              <div style={{ ...styles.timelineDot, backgroundColor: "#2563EB" }} />
              <div>
                <div style={styles.timelineLabel}>Booking created</div>
                <div style={styles.timelineSub}>{new Date(booking.createdAt).toLocaleString("en-GB")}</div>
              </div>
            </div>
            {booking.confirmedAt && (
              <div style={styles.timelineItem}>
                <div style={{ ...styles.timelineDot, backgroundColor: "#2563EB" }} />
                <div>
                  <div style={styles.timelineLabel}>Confirmed</div>
                  <div style={styles.timelineSub}>{new Date(booking.confirmedAt).toLocaleString("en-GB")}</div>
                </div>
              </div>
            )}
            {booking.completedAt && (
              <div style={styles.timelineItem}>
                <div style={{ ...styles.timelineDot, backgroundColor: "#059669" }} />
                <div>
                  <div style={styles.timelineLabel}>Completed</div>
                  <div style={styles.timelineSub}>{new Date(booking.completedAt).toLocaleString("en-GB")}</div>
                </div>
              </div>
            )}
            {booking.status === "cancelled" && (
              <div style={styles.timelineItem}>
                <div style={{ ...styles.timelineDot, backgroundColor: "#DC2626" }} />
                <div>
                  <div style={styles.timelineLabel}>Cancelled</div>
                  <div style={styles.timelineSub}>{new Date(booking.updatedAt).toLocaleString("en-GB")}</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Image Modal */}
      {selectedImage && (
        <div style={styles.modalOverlay} onClick={closeImageModal}>
          <button
            style={styles.modalClose}
            onClick={closeImageModal}
            onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.22)")}
            onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = "rgba(255,255,255,0.12)")}
          >
            <X size={20} />
          </button>
          <img
            src={selectedImage}
            alt="Full size"
            style={styles.modalImage}
            onError={(e) => {
              e.target.src = "https://via.placeholder.com/400x400?text=No+Image";
            }}
          />
        </div>
      )}
    </div>
  );
};

export default BookingDetails;