import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  CalendarDays,
  Clock,
  MapPin,
  Car,
  Mail,
  Phone,
  XCircle,
  RefreshCw,
  Ban,
  Filter,
  ChevronLeft,
  ChevronRight
} from "lucide-react";
import api from "../../../services/api";
import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  useMap
} from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";

// Custom marker icons (SVG-based instead of emoji for a more polished look)
const partnerIcon = L.divIcon({
  className: "partner-live-marker",
  html: `
    <div style="
      width: 42px;
      height: 42px;
      border-radius: 50%;
      background: #2563EB;
      border: 4px solid #ffffff;
      box-shadow: 0 3px 14px rgba(37,99,235,.35);
      display:flex;
      align-items:center;
      justify-content:center;
    ">
      <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
        <path d="M5 17h14M5 17a2 2 0 1 0 4 0M5 17a2 2 0 1 1 4 0M15 17a2 2 0 1 0 4 0M15 17a2 2 0 1 1 4 0M3 17V11l2-5h10l4 5v6"/>
      </svg>
    </div>
  `,
  iconSize: [42, 42],
  iconAnchor: [21, 21],
  popupAnchor: [0, -22]
});

const customerIcon = L.divIcon({
  className: "customer-location-marker",
  html: `
    <div style="
      width: 30px;
      height: 30px;
      border-radius: 50%;
      background: #DC2626;
      border: 4px solid #ffffff;
      box-shadow: 0 3px 12px rgba(220,38,38,.35);
    "></div>
  `,
  iconSize: [30, 30],
  iconAnchor: [15, 15],
  popupAnchor: [0, -15]
});

const FitTrackingMap = ({ partnerLat, partnerLng, customerLat, customerLng }) => {
  const map = useMap();

  useEffect(() => {
    const points = [];

    if (Number.isFinite(partnerLat) && Number.isFinite(partnerLng)) {
      points.push([partnerLat, partnerLng]);
    }

    if (Number.isFinite(customerLat) && Number.isFinite(customerLng)) {
      points.push([customerLat, customerLng]);
    }

    if (points.length === 2) {
      map.fitBounds(points, {
        padding: [45, 45],
        maxZoom: 14
      });
    } else if (points.length === 1) {
      map.setView(points[0], 14);
    }
  }, [map, partnerLat, partnerLng, customerLat, customerLng]);

  return null;
};

const ManageBookings = () => {
  const [email, setEmail] = useState("");
  const [bookings, setBookings] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [error, setError] = useState("");
  const [reviewedBookings, setReviewedBookings] = useState({});

  const [selectedReview, setSelectedReview] = useState(null);
const [reviewPopupOpen, setReviewPopupOpen] = useState(false);
const [reviewLoading, setReviewLoading] = useState(false);
const [otp, setOtp] = useState("");
const [otpSent, setOtpSent] = useState(false);
const [otpLoading, setOtpLoading] = useState(false);
const [otpVerified, setOtpVerified] = useState(false);


const [statusFilter, setStatusFilter] = useState("all");
const [dateFilter, setDateFilter] = useState("all");
const [sortOrder, setSortOrder] = useState("newest");
const [currentPage, setCurrentPage] = useState(1);
const [itemsPerPage, setItemsPerPage] = useState(6);


  const [actionLoading, setActionLoading] = useState(null);
  const [rescheduleBookingId, setRescheduleBookingId] = useState(null);
  const [newBookingDate, setNewBookingDate] = useState("");
  const [newBookingTime, setNewBookingTime] = useState("");
  const [actionMessage, setActionMessage] = useState("");

  // Live tracking
  const [trackingBookingId, setTrackingBookingId] = useState(null);
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [trackingError, setTrackingError] = useState("");

  const navigate = useNavigate();

const handleSearch = async (e) => {
  e.preventDefault();

  const trimmedEmail = email.trim().toLowerCase();

  if (!trimmedEmail) {
    setError("Please enter the email address you used when booking.");
    return;
  }

  setLoading(true);
  setError("");
  setActionMessage("");
  setBookings([]);
  setSearched(false);

  // Reset OTP state whenever a new email is submitted
  setOtp("");
  setOtpSent(false);
  setOtpVerified(false);

  try {
    const response = await api.post(
      "/api/bookings/send-booking-otp",
      {
        email: trimmedEmail
      }
    );

    if (response.data?.success) {
      setOtpSent(true);

      setActionMessage(
        response.data.message ||
          "OTP has been sent to your email address."
      );
    } else {
      setError(
        response.data?.message ||
          "Unable to send OTP."
      );
    }
  } catch (err) {
    console.error("❌ Failed to send booking OTP:", err);

    setError(
      err.response?.data?.message ||
        "Unable to send OTP. Please try again."
    );
  } finally {
    setLoading(false);
  }
};


const handleVerifyOTP = async (e) => {
  e.preventDefault();

  const trimmedEmail = email.trim().toLowerCase();
  const trimmedOTP = otp.trim();

  if (!trimmedEmail) {
    setError("Email address is required.");
    return;
  }

  if (!trimmedOTP) {
    setError("Please enter the OTP sent to your email.");
    return;
  }

  if (!/^\d{6}$/.test(trimmedOTP)) {
    setError("Please enter a valid 6-digit OTP.");
    return;
  }

  setOtpLoading(true);
  setError("");
  setActionMessage("");

  try {
    const verifyResponse = await api.post(
      "/api/bookings/verify-booking-otp",
      {
        email: trimmedEmail,
        otp: trimmedOTP
      }
    );

    if (!verifyResponse.data?.success) {
      setError(
        verifyResponse.data?.message ||
          "Invalid OTP."
      );
      return;
    }

    // OTP verified
    setOtpVerified(true);

    setActionMessage(
      "Email verified successfully. Loading your bookings..."
    );

    // ============================================
    // NOW FETCH BOOKINGS
    // ============================================

    const bookingResponse = await api.get(
      `/api/bookings/by-email?email=${encodeURIComponent(
        trimmedEmail
      )}`
    );

    if (!bookingResponse.data?.success) {
      setError(
        bookingResponse.data?.message ||
          "Unable to find bookings."
      );
      return;
    }

    const fetchedBookings =
      bookingResponse.data.data || [];

    setBookings(fetchedBookings);
    setSearched(true);

    // ============================================
    // CHECK EXISTING REVIEWS
    // ============================================

    const reviewStatus = {};

    const completedBookings =
      fetchedBookings.filter(
        (booking) =>
          booking.status === "completed"
      );

    await Promise.all(
      completedBookings.map(async (booking) => {
        try {
          const reviewResponse =
            await api.get(
              `/api/reviews/check/${booking._id}?email=${encodeURIComponent(
                trimmedEmail
              )}`
            );

          reviewStatus[booking._id] =
            reviewResponse.data?.success &&
            reviewResponse.data?.reviewed === true;

        } catch (reviewError) {
          console.error(
            `Failed to check review for booking ${booking._id}:`,
            reviewError
          );

          reviewStatus[booking._id] = null;
        }
      })
    );

    setReviewedBookings(reviewStatus);

    console.log(
      "✅ Email verified and bookings loaded:",
      fetchedBookings
    );

  } catch (err) {
    console.error(
      "❌ OTP verification failed:",
      err
    );

    setError(
      err.response?.data?.message ||
        "OTP verification failed. Please try again."
    );
  } finally {
    setOtpLoading(false);
  }
};

  const formatDate = (date) => {
    if (!date) return "N/A";

    return new Date(date).toLocaleDateString("en-GB", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  };

  const getStatusClass = (status) => {
    switch (status) {
      case "confirmed":
        return "status-confirmed";

      case "completed":
        return "status-completed";

      case "cancelled":
        return "status-cancelled";

      case "in_progress":
        return "status-progress";

      case "on_the_way":
        return "status-on-the-way";

      case "arrived":
        return "status-arrived";

      default:
        return "status-pending";
    }
  };

  const getCustomerName = (booking) => {
    if (booking.customerName) {
      return booking.customerName;
    }

    if (booking.userId) {
      return `${booking.userId.firstName || ""} ${
        booking.userId.lastName || ""
      }`.trim();
    }

    return "Customer";
  };

  const getCustomerEmail = (booking) => {
    return (
      booking.customerEmail ||
      booking.userId?.email ||
      booking.email ||
      email
    );
  };

  const getCustomerPhone = (booking) => {
    return (
      booking.customerPhone ||
      booking.userId?.phone ||
      booking.phone ||
      "N/A"
    );
  };

const handleViewReview = async (bookingId) => {
  try {
    setReviewLoading(true);
    setError("");

    const trimmedEmail = email.trim().toLowerCase();

    if (!trimmedEmail) {
      setError("Customer email is required.");
      return;
    }

    // Public endpoint - verifies booking + customer email
    const response = await api.get(
      `/api/reviews/view/${bookingId}?email=${encodeURIComponent(
        trimmedEmail
      )}`
    );

    if (
      response.data?.success &&
      response.data?.review
    ) {
      setSelectedReview(response.data.review);
      setReviewPopupOpen(true);
    } else {
      setError(
        response.data?.message ||
        "Unable to load your review."
      );
    }

  } catch (error) {
    console.error(
      "❌ Failed to load review:",
      error
    );

    setError(
      error.response?.data?.message ||
      "Unable to load your review."
    );

  } finally {
    setReviewLoading(false);
  }
};

  const handleCancelBooking = async (booking) => {
    const confirmed = window.confirm(
      "Are you sure you want to cancel this booking?"
    );

    if (!confirmed) return;

    setActionLoading(`cancel-${booking._id}`);
    setError("");
    setActionMessage("");

    try {
      const response = await api.put(
        `/api/bookings/${booking._id}/cancel`,
        {
          email: email.trim().toLowerCase(),
          customerEmail:
            booking.customerEmail ||
            booking.email ||
            email.trim().toLowerCase(),
        }
      );

      if (!response.data.success) {
        throw new Error(
          response.data.message || "Failed to cancel booking"
        );
      }

      setBookings((prev) =>
        prev.map((item) =>
          item._id === booking._id
            ? { ...item, ...(response.data.data || {}), status: "cancelled" }
            : item
        )
      );

      setActionMessage("Booking cancelled successfully.");
    } catch (err) {
      console.error("Cancel booking error:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to cancel booking. Please try again."
      );
    } finally {
      setActionLoading(null);
    }
  };

  const openReschedule = (booking) => {
    setRescheduleBookingId(booking._id);
    setNewBookingDate(
      booking.bookingDate
        ? new Date(booking.bookingDate).toISOString().split("T")[0]
        : ""
    );
    setNewBookingTime(booking.bookingTime || "");
    setError("");
    setActionMessage("");
  };

  const closeReschedule = () => {
    setRescheduleBookingId(null);
    setNewBookingDate("");
    setNewBookingTime("");
  };

  const handleRescheduleBooking = async (booking) => {
    if (!newBookingDate) {
      setError("Please select a new booking date.");
      return;
    }

    if (!newBookingTime.trim()) {
      setError("Please enter a new booking time.");
      return;
    }

    setActionLoading(`reschedule-${booking._id}`);
    setError("");
    setActionMessage("");

    try {
      const response = await api.put(
        `/api/bookings/${booking._id}/reschedule`,
        {
          bookingDate: newBookingDate,
          bookingTime: newBookingTime.trim(),
          email: email.trim().toLowerCase(),
          customerEmail:
            booking.customerEmail ||
            booking.email ||
            email.trim().toLowerCase(),
        }
      );

      if (!response.data.success) {
        throw new Error(
          response.data.message || "Failed to reschedule booking"
        );
      }

      const updatedBooking = response.data.data;

      setBookings((prev) =>
        prev.map((item) =>
          item._id === booking._id
            ? {
                ...item,
                ...(updatedBooking || {}),
                bookingDate:
                  updatedBooking?.bookingDate || newBookingDate,
                bookingTime:
                  updatedBooking?.bookingTime || newBookingTime.trim(),
              }
            : item
        )
      );

      closeReschedule();
      setActionMessage("Booking rescheduled successfully.");
    } catch (err) {
      console.error("Reschedule booking error:", err);
      setError(
        err.response?.data?.message ||
          err.message ||
          "Unable to reschedule booking. Please try again."
      );
    } finally {
      setActionLoading(null);
    }
  };


  const getTrackingCoordinates = (booking) => {
    const partnerLat = Number(
      booking?.partnerTracking?.lat
    );
    const partnerLng = Number(
      booking?.partnerTracking?.lng
    );

    const customerLat = Number(
      booking?.lat
    );
    const customerLng = Number(
      booking?.lon
    );

    return {
      partnerLat,
      partnerLng,
      customerLat,
      customerLng,
      hasPartnerLocation:
        Number.isFinite(partnerLat) &&
        Number.isFinite(partnerLng),
      hasCustomerLocation:
        Number.isFinite(customerLat) &&
        Number.isFinite(customerLng)
    };
  };

  const fetchLatestTracking = async (bookingId) => {
    try {
      const response = await api.get(
        `/api/bookings/by-email?email=${encodeURIComponent(
          email.trim().toLowerCase()
        )}`
      );

      if (response.data.success) {
        const latestBookings = response.data.data || [];

        setBookings(latestBookings);

        const latest = latestBookings.find(
          (item) => item._id === bookingId
        );

        if (
          latest?.status !== "on_the_way" &&
          latest?.status !== "arrived"
        ) {
          setTrackingBookingId(null);
        }
      }
    } catch (err) {
      console.error(
        "Tracking refresh error:",
        err
      );
    }
  };

  const startTrackingView = (booking) => {
    setTrackingError("");
    setTrackingBookingId(booking._id);
  };

  const stopTrackingView = () => {
    setTrackingBookingId(null);
    setTrackingError("");
  };

  useEffect(() => {
    if (!trackingBookingId || !email.trim()) {
      return;
    }

    let active = true;

    const refresh = async () => {
      if (!active) return;

      setTrackingLoading(true);

      try {
        await fetchLatestTracking(
          trackingBookingId
        );
      } finally {
        if (active) {
          setTrackingLoading(false);
        }
      }
    };

    refresh();

    const interval = setInterval(
      refresh,
      5000
    );

    return () => {
      active = false;
      clearInterval(interval);
    };
  }, [trackingBookingId, email]);

const normalizeStatus = (status) => {
  if (!status) return "pending";

  return String(status)
    .trim()
    .toLowerCase()
    .replace(/[-\s]+/g, "_");
};

const filteredBookings = [...bookings]
  .filter((booking) => {
    if (statusFilter === "all") {
      return true;
    }

    const bookingStatus = normalizeStatus(booking.status);

    return bookingStatus === statusFilter;
  })
  .filter((booking) => {
    if (dateFilter === "all") return true;

    if (!booking.bookingDate) return false;

    const bookingDate = new Date(booking.bookingDate);
    const today = new Date();

    bookingDate.setHours(0, 0, 0, 0);
    today.setHours(0, 0, 0, 0);

    if (dateFilter === "upcoming") {
      return bookingDate >= today;
    }

    if (dateFilter === "past") {
      return bookingDate < today;
    }

    return true;
  })
  .sort((a, b) => {
    const dateA = new Date(a.bookingDate || 0);
    const dateB = new Date(b.bookingDate || 0);

    return sortOrder === "newest"
      ? dateB - dateA
      : dateA - dateB;
  });

const totalPages = Math.max(
  1,
  Math.ceil(filteredBookings.length / itemsPerPage)
);

const paginatedBookings = filteredBookings.slice(
  (currentPage - 1) * itemsPerPage,
  currentPage * itemsPerPage
);

const resetPage = () => {
  setCurrentPage(1);
};

  const canModifyBooking = (booking) =>
    ["pending", "confirmed"].includes(booking.status);

  return (
    <div className="manage-bookings-page">
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');

        .manage-bookings-page {
          min-height: calc(100vh - 80px);
          background: #F7F8FA;
          padding: 50px 20px 70px;
          font-family: 'DM Sans', sans-serif;
          
        }

        .manage-container {
          max-width: 1100px;
          margin: 0 auto;
                    text-align: left;
                    margin-top: 70px;

        }

        .manage-header {
          text-align: center;
          margin-bottom: 32px;
        }

        .manage-header-icon {
          width: 52px;
          height: 52px;
          border-radius: 15px;
          background: #EFF4FF;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 0 auto 14px;
        }

        .manage-header h1 {
          margin: 0 0 8px;
          font-size: 28px;
          font-weight: 800;
          color: #0F172A;
          letter-spacing: -0.01em;
        }

        .manage-header p {
          margin: 0;
          color: #667085;
          font-size: 14px;
        }

        .review-modal-overlay {
  position: fixed;
  inset: 0;
  background: rgba(15, 23, 42, 0.55);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  z-index: 9999;
}

.review-modal {
  position: relative;
  width: 100%;
  max-width: 520px;
  max-height: 85vh;
  overflow-y: auto;
  background: #ffffff;
  border-radius: 20px;
  padding: 28px;
  box-shadow: 0 25px 60px rgba(15, 23, 42, 0.2);
}

.review-modal-close {
  position: absolute;
  top: 14px;
  right: 14px;
  width: 34px;
  height: 34px;
  border: none;
  border-radius: 50%;
  background: #F1F5F9;
  color: #475569;
  font-size: 22px;
  cursor: pointer;
}

.review-modal h2 {
  margin: 0 0 14px;
  color: #0F172A;
  font-size: 22px;
}

.review-rating {
  color: #F59E0B;
  font-size: 25px;
  letter-spacing: 2px;
  margin-bottom: 12px;
}

.review-modal h3 {
  margin: 0 0 8px;
  color: #111827;
  font-size: 18px;
}

.review-modal > p {
  margin: 0 0 20px;
  color: #475569;
  line-height: 1.6;
}

.review-detail {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 13px 0;
  border-top: 1px solid #EEF2F7;
}

.review-detail span {
  color: #64748B;
  font-size: 13px;
  font-weight: 600;
}

.review-detail strong {
  color: #F59E0B;
  letter-spacing: 1px;
}

.partner-reply {
  margin-top: 18px;
  padding: 15px;
  border-radius: 12px;
  background: #F0FDF4;
  border: 1px solid #BBF7D0;
}

.partner-reply h4 {
  margin: 0 0 7px;
  color: #166534;
  font-size: 13px;
}

.partner-reply p {
  margin: 0;
  color: #365314;
  font-size: 13px;
  line-height: 1.5;
}

        .search-card {
          max-width: 620px;
          margin: 0 auto 32px;
          background: #ffffff;
          border-radius: 18px;
          padding: 26px;
          box-shadow: 0 4px 20px rgba(16,24,40,0.06);
          border: 1px solid #EEF1F5;
        }

        .search-label {
          display: block;
          margin-bottom: 9px;
          font-size: 12.5px;
          font-weight: 700;
          color: #374151;
        }

        .search-row {
          display: flex;
          gap: 10px;
        }

        .email-input-wrapper {
          position: relative;
          flex: 1;
        }

        .email-icon {
          position: absolute;
          left: 14px;
          top: 50%;
          transform: translateY(-50%);
          color: #98A2B3;
        }

        .email-input {
          width: 100%;
          box-sizing: border-box;
          padding: 13px 14px 13px 42px;
          border: 1.5px solid #E4E8EE;
          border-radius: 11px;
          outline: none;
          font-size: 13.5px;
          color: #101828;
          transition: border-color 0.15s ease;
          font-family: inherit;
        }

        .email-input:focus {
          border-color: #2563EB;
        }

        .search-button {
          border: none;
          border-radius: 11px;
          padding: 0 22px;
          background: #2563EB;
          color: white;
          font-size: 13.5px;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          min-width: 145px;
          transition: background-color 0.15s ease;
          box-shadow: 0 2px 8px rgba(37,99,235,0.24);
        }

        .search-button:hover {
          background: #1D4ED8;
        }

        .search-button:disabled {
          opacity: 0.65;
          cursor: not-allowed;
        }

        .error-box {
          margin-top: 14px;
          padding: 12px 14px;
          border-radius: 11px;
          background: #FEF2F2;
          color: #DC2626;
          font-size: 13.5px;
          font-weight: 600;
          border: 1.5px solid #FCD3D3;
        }

        .results-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          margin-bottom: 16px;
        }

        .results-header h2 {
          margin: 0;
          font-size: 19px;
          font-weight: 800;
          color: #0F172A;
        }

        .booking-count {
          color: #667085;
          font-size: 13px;
          font-weight: 600;
        }

        .bookings-grid {
          display: grid;
          grid-template-columns: repeat(2, minmax(0, 1fr));
          gap: 16px;
        }

        .booking-card {
          background: white;
          border: 1px solid #EEF1F5;
          border-radius: 16px;
          padding: 20px;
          box-shadow: 0 1px 2px rgba(16,24,40,0.04);
          transition: border-color 0.2s ease, box-shadow 0.2s ease;
        }

        .booking-card:hover {
          border-color: #D6E4FF;
          box-shadow: 0 8px 20px rgba(37,99,235,0.08);
        }

        .booking-top {
          display: flex;
          justify-content: space-between;
          align-items: flex-start;
          gap: 15px;
          margin-bottom: 16px;
        }

        .partner-name {
          margin: 0 0 4px;
          font-size: 16px;
          font-weight: 800;
          color: #0F172A;
        }

        .booking-id {
          font-size: 11px;
          color: #98A2B3;
          word-break: break-all;
          font-family: monospace;
        }

        .status {
          padding: 5px 12px;
          border-radius: 50px;
          font-size: 11px;
          font-weight: 700;
          text-transform: capitalize;
          white-space: nowrap;
        }

        .status-pending {
          background: #FEF3C7;
          color: #D97706;
        }

        .status-confirmed {
          background: #DBEAFE;
          color: #2563EB;
        }

        .status-completed {
          background: #D1FAE5;
          color: #059669;
        }

        .status-cancelled {
          background: #FEE2E2;
          color: #DC2626;
        }

        .status-progress {
          background: #EDE9FE;
          color: #6D28D9;
        }

        .status-on-the-way {
          background: #DBEAFE;
          color: #2563EB;
        }

        .status-arrived {
          background: #D1FAE5;
          color: #059669;
        }

        .customer-section {
          padding: 14px;
          border-radius: 13px;
          background: #F7F8FA;
          margin-bottom: 14px;
        }

        .customer-name {
          margin: 0 0 8px;
          font-size: 14.5px;
          font-weight: 700;
          color: #0F172A;
        }

        .customer-info {
          display: flex;
          flex-direction: column;
          gap: 5px;
          font-size: 12.5px;
          color: #667085;
        }

        .info-row {
          display: flex;
          align-items: flex-start;
          gap: 8px;
        }

        .info-row svg {
          flex-shrink: 0;
          margin-top: 2px;
          color: #98A2B3;
        }

        .booking-details {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          margin-bottom: 14px;
        }

        .detail-box {
          padding: 12px;
          border: 1px solid #EEF1F5;
          border-radius: 11px;
        }

        .detail-label {
          font-size: 10.5px;
          color: #98A2B3;
          margin-bottom: 5px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.03em;
        }

        .detail-value {
          font-size: 13.5px;
          font-weight: 700;
          color: #101828;
        }

        .address-box {
          padding: 14px;
          border-radius: 13px;
          background: #F7F8FA;
          margin-bottom: 14px;
        }

        .address-title {
          display: flex;
          align-items: center;
          gap: 7px;
          font-size: 11px;
          color: #98A2B3;
          margin-bottom: 6px;
          font-weight: 700;
          text-transform: uppercase;
          letter-spacing: 0.03em;
        }

        .address-text {
          font-size: 13px;
          line-height: 1.5;
          color: #374151;
          font-weight: 600;
        }

        .amount-row {
          border-top: 1px solid #F1F4F8;
          padding-top: 14px;
          display: flex;
          justify-content: space-between;
          align-items: center;
        }

        .amount-label {
          color: #667085;
          font-size: 13px;
          font-weight: 600;
        }

        .amount {
          font-size: 19px;
          font-weight: 800;
          color: #2563EB;
        }

        .booking-actions {
          display: flex;
          gap: 9px;
          margin-top: 14px;
          padding-top: 14px;
          border-top: 1px solid #F1F4F8;
        }

        .action-button {
          flex: 1;
          min-height: 40px;
          border-radius: 10px;
          border: 1.5px solid #E4E8EE;
          background: #ffffff;
          font-size: 12.5px;
          font-weight: 700;
          cursor: pointer;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          transition: background-color 0.15s ease;
          font-family: inherit;
        }

        .action-button:disabled {
          opacity: 0.6;
          cursor: not-allowed;
        }

        .reschedule-button {
          color: #2563EB;
          border-color: #D6E4FF;
          background: #EFF4FF;
        }

        .reschedule-button:hover:not(:disabled) {
          background: #DBEAFE;
        }

        .cancel-button {
          color: #DC2626;
          border-color: #FCD3D3;
          background: #FEF2F2;
        }

        .cancel-button:hover:not(:disabled) {
          background: #FEE2E2;
        }

        .reschedule-panel {
          margin-top: 14px;
          padding: 16px;
          border-radius: 13px;
          border: 1px solid #DBEAFE;
          background: #EFF4FF;
        }

        .reschedule-panel h4 {
          margin: 0 0 14px;
          color: #1E3A8A;
          font-size: 14px;
          font-weight: 700;
        }

        .reschedule-fields {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
        }

        .reschedule-field label {
          display: block;
          margin-bottom: 6px;
          font-size: 10.5px;
          font-weight: 700;
          color: #475569;
          text-transform: uppercase;
          letter-spacing: 0.03em;
        }

        .reschedule-field input {
          width: 100%;
          box-sizing: border-box;
          padding: 10px 11px;
          border: 1.5px solid #BFDBFE;
          border-radius: 9px;
          background: #ffffff;
          color: #111827;
          font-size: 13px;
          outline: none;
          font-family: inherit;
        }

        .reschedule-panel-actions {
          display: flex;
          gap: 8px;
          margin-top: 12px;
        }

        .save-reschedule,
        .close-reschedule {
          flex: 1;
          border-radius: 9px;
          padding: 10px;
          font-weight: 700;
          cursor: pointer;
          font-size: 12.5px;
          font-family: inherit;
          transition: background-color 0.15s ease;
        }

        .save-reschedule {
          border: none;
          background: #2563EB;
          color: #ffffff;
        }

        .save-reschedule:hover {
          background: #1D4ED8;
        }

        .close-reschedule {
          border: 1.5px solid #CBD5E1;
          background: #ffffff;
          color: #475569;
        }

        .action-message {
          margin: 0 auto 18px;
          max-width: 1100px;
          padding: 12px 14px;
          border-radius: 11px;
          background: #D1FAE5;
          color: #059669;
          font-size: 13.5px;
          font-weight: 600;
          border: 1.5px solid #A7F3D0;
        }


        .tracking-section {
          margin-top: 16px;
          padding-top: 16px;
          border-top: 1px solid #F1F4F8;
        }

        .tracking-header {
          display: flex;
          justify-content: space-between;
          align-items: center;
          gap: 12px;
          margin-bottom: 12px;
        }

        .tracking-title {
          display: flex;
          align-items: center;
          gap: 8px;
          margin: 0;
          color: #0F172A;
          font-size: 14.5px;
          font-weight: 800;
        }

        .tracking-live {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 5px 10px;
          border-radius: 999px;
          background: #D1FAE5;
          color: #059669;
          font-size: 10.5px;
          font-weight: 700;
        }

        .tracking-dot {
          width: 7px;
          height: 7px;
          border-radius: 50%;
          background: #10B981;
          animation: trackingPulse 1.4s infinite;
        }

        @keyframes trackingPulse {
          0%, 100% { opacity: 1; }
          50% { opacity: .35; }
        }

        .tracking-map {
          width: 100%;
          height: 360px;
          border-radius: 14px;
          overflow: hidden;
          border: 1px solid #EEF1F5;
          background: #E5E7EB;
        }

        .tracking-map .leaflet-container {
          width: 100%;
          height: 100%;
          z-index: 1;
        }

        .tracking-info {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          margin-top: 10px;
        }

        .tracking-info-box {
          padding: 10px 12px;
          border-radius: 10px;
          background: #F7F8FA;
          border: 1px solid #EEF1F5;
          font-size: 11.5px;
          color: #667085;
          font-weight: 600;
        }

        .booking-filters {
  background: #ffffff;
  border: 1px solid #EEF1F5;
  border-radius: 16px;
  padding: 16px;
  margin-bottom: 18px;
  box-shadow: 0 2px 10px rgba(16,24,40,0.04);
}

.filter-title {
  display: flex;
  align-items: center;
  gap: 7px;
  margin-bottom: 12px;
  color: #0F172A;
  font-size: 13px;
  font-weight: 800;
}

.filter-controls {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 10px;
}

.filter-controls select {
  width: 100%;
  padding: 11px 12px;
  border: 1.5px solid #E4E8EE;
  border-radius: 10px;
  background: #ffffff;
  color: #344054;
  font-size: 12.5px;
  font-weight: 600;
  outline: none;
  cursor: pointer;
  font-family: inherit;
}

.filter-controls select:focus {
  border-color: #2563EB;
}

.pagination {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 15px;
  margin-top: 22px;
  padding: 15px 0;
}

.pagination-info {
  color: #667085;
  font-size: 12.5px;
}

.pagination-info strong {
  color: #344054;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 6px;
}

.pagination-controls button {
  min-width: 36px;
  height: 36px;
  padding: 0 11px;
  border: 1px solid #E4E8EE;
  border-radius: 9px;
  background: #ffffff;
  color: #475467;
  font-size: 12px;
  font-weight: 700;
  cursor: pointer;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 5px;
  font-family: inherit;
}

.pagination-controls button:hover:not(:disabled) {
  background: #F5F8FF;
  border-color: #C7D7FE;
  color: #2563EB;
}

.pagination-controls button.active {
  background: #2563EB;
  border-color: #2563EB;
  color: #ffffff;
}

.pagination-controls button:disabled {
  opacity: 0.45;
  cursor: not-allowed;
}

        .tracking-info-box strong {
          display: block;
          color: #0F172A;
          margin-top: 3px;
          font-size: 13px;
        }

        .tracking-warning {
          padding: 13px;
          border-radius: 11px;
          background: #FFFBEB;
          color: #92400E;
          border: 1.5px solid #FDE68A;
          font-size: 12.5px;
          line-height: 1.5;
          font-weight: 600;
        }

        .tracking-button {
          border: none;
          border-radius: 10px;
          padding: 10px 14px;
          background: #2563EB;
          color: #ffffff;
          font-size: 12.5px;
          font-weight: 700;
          cursor: pointer;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          font-family: inherit;
          transition: background-color 0.15s ease;
        }

        .tracking-button:hover {
          background: #1D4ED8;
        }

        .tracking-button.secondary {
          background: #F1F4F8;
          color: #334155;
        }

        .tracking-button.secondary:hover {
          background: #E4E8EE;
        }
@media (max-width: 768px) {
  .filter-controls {
    grid-template-columns: 1fr 1fr;
  }

  .pagination {
    flex-direction: column;
    align-items: stretch;
  }

  .pagination-controls {
    justify-content: center;
    flex-wrap: wrap;
  }
}

@media (max-width: 480px) {
  .filter-controls {
    grid-template-columns: 1fr;
  }

  .pagination-controls button {
    min-width: 34px;
  }
}
        .no-bookings {
          max-width: 620px;
          margin: 30px auto 0;
          background: white;
          border: 1.5px dashed #D6DEEB;
          border-radius: 18px;
          padding: 48px 25px;
          text-align: center;
        }

        .no-bookings-icon {
          color: #B8C4D9;
          margin-bottom: 12px;
        }

        .no-bookings h3 {
          margin: 0 0 7px;
          font-size: 17px;
          font-weight: 800;
          color: #0F172A;
        }

        .no-bookings p {
          margin: 0;
          color: #667085;
          font-size: 13.5px;
        }

        .loading-state {
          text-align: center;
          padding: 40px;
          color: #667085;
          font-size: 13.5px;
          font-weight: 600;
        }

        @media (max-width: 768px) {
          .manage-bookings-page {
            padding: 35px 15px 50px;
          }

          .manage-header h1 {
            font-size: 24px;
          }

          .search-card {
            padding: 20px;
          }

          .search-row {
            flex-direction: column;
          }

          .search-button {
            min-height: 46px;
          }

          .bookings-grid {
            grid-template-columns: 1fr;
          }

          .results-header {
            align-items: flex-start;
            gap: 8px;
            flex-direction: column;
          }
        }

        @media (max-width: 480px) {
          .booking-top {
            flex-direction: column;
          }

          .booking-details {
            grid-template-columns: 1fr;
          }


          .booking-actions,
          .reschedule-panel-actions {
            flex-direction: column;
          }

          .reschedule-fields {
            grid-template-columns: 1fr;
          }

          .tracking-info {
            grid-template-columns: 1fr;
          }

          .tracking-header {
            align-items: flex-start;
            flex-direction: column;
          }

          .tracking-map {
            height: 300px;
          }
        }
      `}</style>

      <div className="manage-container">
        {/* Header */}
        <div className="manage-header">
          {/* <div className="manage-header-icon">
            <Search size={22} color="#2563EB" />
          </div> */}
          <h1>Manage your bookings</h1>
          <p>
            Enter the email address you used when booking
            to view all your car wash bookings.
          </p>
        </div>

        {/* Search */}
<form
  className="search-card"
  onSubmit={otpSent ? handleVerifyOTP : handleSearch}
>
  {/* EMAIL */}
  <label className="search-label">
    Booking email
  </label>

  <div className="search-row">
    <div className="email-input-wrapper">
      <Mail
        size={17}
        className="email-icon"
      />

      <input
        className="email-input"
        type="email"
        value={email}
        onChange={(e) => {
          setEmail(e.target.value);
          setError("");
          setActionMessage("");

          // If customer changes email,
          // restart OTP flow
          setOtp("");
          setOtpSent(false);
          setOtpVerified(false);
          setSearched(false);
          setBookings([]);
        }}
        placeholder="Enter your booking email"
        autoComplete="email"
        disabled={otpVerified}
      />
    </div>

    {!otpSent && !otpVerified && (
      <button
        type="submit"
        className="search-button"
        disabled={loading}
      >
        <Mail size={16} />

        {loading
          ? "Sending..."
          : "Send OTP"}
      </button>
    )}
  </div>

  {/* OTP SECTION */}
  {otpSent && !otpVerified && (
    <div
      style={{
        marginTop: "18px",
        paddingTop: "18px",
        borderTop: "1px solid #EEF1F5"
      }}
    >
      <label className="search-label">
        Enter OTP
      </label>

      <div className="search-row">
        <input
          className="email-input"
          type="text"
          inputMode="numeric"
          maxLength={6}
          value={otp}
          onChange={(e) => {
            const value =
              e.target.value
                .replace(/\D/g, "")
                .slice(0, 6);

            setOtp(value);
            setError("");
          }}
          placeholder="Enter 6-digit OTP"
          autoComplete="one-time-code"
          style={{
            paddingLeft: "14px",
            letterSpacing: "4px",
            fontWeight: "700",
            textAlign: "center"
          }}
        />

        <button
          type="submit"
          className="search-button"
          disabled={
            otpLoading ||
            otp.length !== 6
          }
        >
          {otpLoading
            ? "Verifying..."
            : "Verify OTP"}
        </button>
      </div>

      <div
        style={{
          marginTop: "10px",
          fontSize: "12px",
          color: "#667085"
        }}
      >
        OTP sent to{" "}
        <strong>{email}</strong>
      </div>

      <button
        type="button"
        onClick={() => {
          setOtp("");
          setError("");
          setActionMessage("");
          setOtpSent(false);
          setOtpVerified(false);

          // Submit email again to request OTP
          setTimeout(() => {
            document
              .getElementById(
                "booking-email-form"
              )
              ?.requestSubmit();
          }, 0);
        }}
        style={{
          marginTop: "10px",
          border: "none",
          background: "transparent",
          color: "#2563EB",
          fontSize: "12.5px",
          fontWeight: "700",
          cursor: "pointer",
          padding: 0
        }}
      >
        Didn't receive OTP? Send again
      </button>
    </div>
  )}

  {/* VERIFIED MESSAGE */}
  {otpVerified && (
    <div
      style={{
        marginTop: "16px",
        padding: "12px 14px",
        borderRadius: "11px",
        background: "#ECFDF5",
        border: "1px solid #A7F3D0",
        color: "#059669",
        fontSize: "13px",
        fontWeight: "700"
      }}
    >
      ✓ Email verified successfully
    </div>
  )}

  {/* ERROR */}
  {error && (
    <div className="error-box">
      {error}
    </div>
  )}
</form>

        {actionMessage && (
          <div className="action-message">
            {actionMessage}
          </div>
        )}

        {/* Loading */}
        {loading && (
          <div className="loading-state">
            Finding your bookings...
          </div>
        )}

        {/* No bookings */}
        {!loading &&
          searched &&
          bookings.length === 0 && (
            <div className="no-bookings">
              <XCircle
                size={40}
                className="no-bookings-icon"
              />

              <h3>No bookings found</h3>

              <p>
                We couldn't find any bookings
                associated with this email address.
              </p>
            </div>
          )}

        {/* Results */}
        {!loading && bookings.length > 0 && (
          <div>
            <div className="results-header">
              <h2>Your bookings</h2>

              <span className="booking-count">
                {bookings.length}{" "}
                {bookings.length === 1
                  ? "booking"
                  : "bookings"}{" "}
                found
              </span>
            </div>

            <div className="booking-filters">
  <div className="filter-title">
    <Filter size={16} />
    <span>Filter bookings</span>
  </div>

  <div className="filter-controls">

<select
  value={statusFilter}
  onChange={(e) => {
    setStatusFilter(e.target.value);
    setCurrentPage(1);
  }}
>
  <option value="all">All Status</option>
  <option value="pending">Pending</option>
  <option value="confirmed">Confirmed</option>
  <option value="on_the_way">On the Way</option>
  <option value="arrived">Arrived</option>
  <option value="in_progress">In Progress</option>
  <option value="completed">Completed</option>
  <option value="cancelled">Cancelled</option>
</select>

    <select
      value={dateFilter}
      onChange={(e) => {
        setDateFilter(e.target.value);
        resetPage();
      }}
    >
      <option value="all">All Dates</option>
      <option value="upcoming">Upcoming</option>
      <option value="past">Past</option>
    </select>

    <select
      value={sortOrder}
      onChange={(e) => {
        setSortOrder(e.target.value);
        resetPage();
      }}
    >
      <option value="newest">Newest First</option>
      <option value="oldest">Oldest First</option>
    </select>

    <select
      value={itemsPerPage}
      onChange={(e) => {
        setItemsPerPage(Number(e.target.value));
        resetPage();
      }}
    >
      <option value={6}>6 / page</option>
      <option value={12}>12 / page</option>
      <option value={24}>24 / page</option>
    </select>

  </div>
</div>

            <div className="bookings-grid">
{paginatedBookings.map((booking) => (
                    <div
                  className="booking-card"
                  key={booking._id}
                >
                  {/* Top */}
                  <div className="booking-top">
                    <div>
                      <h3 className="partner-name">
                        {booking.partnerId
                          ?.businessName ||
                          "Car Wash"}
                      </h3>

                      <div className="booking-id">
                        #{booking._id?.slice(-8).toUpperCase()}
                      </div>
                    </div>

                    <span
                    className={`status ${getStatusClass(
  normalizeStatus(booking.status)
)}`}

                    >
                    {normalizeStatus(booking.status)
  .replace(/_/g, " ")
  .replace(/\b\w/g, (char) => char.toUpperCase())}
                    </span>
                  </div>

                  {/* Customer */}
                  <div className="customer-section">
                    <h4 className="customer-name">
                      {getCustomerName(booking)}
                    </h4>

                    <div className="customer-info">
                      <div className="info-row">
                        <Mail size={13} />
                        <span>
                          {getCustomerEmail(
                            booking
                          )}
                        </span>
                      </div>

                      <div className="info-row">
                        <Phone size={13} />
                        <span>
                          {getCustomerPhone(
                            booking
                          )}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Vehicle / Date */}
                  <div className="booking-details">
                    <div className="detail-box">
                      <div className="detail-label">
                        Vehicle
                      </div>

                      <div className="detail-value">
                        <Car
                          size={13}
                          style={{
                            marginRight: 5,
                            verticalAlign:
                              "middle",
                            color: "#2563EB"
                          }}
                        />

                        {booking.vehicleMake ||
                          "N/A"}{" "}
                        {booking.vehicleModel ||
                          ""}
                      </div>
                    </div>

                    <div className="detail-box">
                      <div className="detail-label">
                        Registration
                      </div>

                      <div className="detail-value">
                        {booking.vehicleRegistration ||
                          "N/A"}
                      </div>
                    </div>

                    <div className="detail-box">
                      <div className="detail-label">
                        Booking date
                      </div>

                      <div className="detail-value">
                        <CalendarDays
                          size={13}
                          style={{
                            marginRight: 5,
                            verticalAlign:
                              "middle",
                            color: "#98A2B3"
                          }}
                        />

                        {formatDate(
                          booking.bookingDate
                        )}
                      </div>
                    </div>

                    <div className="detail-box">
                      <div className="detail-label">
                        Booking time
                      </div>

                      <div className="detail-value">
                        <Clock
                          size={13}
                          style={{
                            marginRight: 5,
                            verticalAlign:
                              "middle",
                            color: "#98A2B3"
                          }}
                        />

                        {booking.bookingTime ||
                          "N/A"}
                      </div>
                    </div>
                  </div>

                  {/* Address */}
                  <div className="address-box">
                    <div className="address-title">
                      <MapPin size={13} />
                      Service address
                    </div>

                    <div className="address-text">
                      {booking.address ||
                        booking.address_line1 ||
                        "Address not available"}

                      {booking.postcode
                        ? `, ${booking.postcode}`
                        : ""}
                    </div>
                  </div>

                  {reviewPopupOpen && selectedReview && (
  <div className="review-modal-overlay">
    <div className="review-modal">

      <button
        className="review-modal-close"
        onClick={() => {
          setReviewPopupOpen(false);
          setSelectedReview(null);
        }}
      >
        ×
      </button>

      <h2>Your Review</h2>

      <div className="review-rating">
        {"★".repeat(selectedReview.rating)}
        {"☆".repeat(5 - selectedReview.rating)}
      </div>

      <h3>{selectedReview.title}</h3>

      <p>{selectedReview.comment}</p>

      <div className="review-detail">
        <span>Service Quality</span>
        <strong>
          {"★".repeat(selectedReview.serviceQuality || 0)}
        </strong>
      </div>

      <div className="review-detail">
        <span>Punctuality</span>
        <strong>
          {"★".repeat(selectedReview.punctuality || 0)}
        </strong>
      </div>

      <div className="review-detail">
        <span>Professionalism</span>
        <strong>
          {"★".repeat(selectedReview.professionalism || 0)}
        </strong>
      </div>

      {selectedReview.partnerReply?.comment && (
        <div className="partner-reply">
          <h4>Partner Response</h4>
          <p>
            {selectedReview.partnerReply.comment}
          </p>
        </div>
      )}

    </div>
  </div>
)}


                  {/* Live Partner Tracking */}
                  {(booking.status === "on_the_way" ||
                    booking.status === "arrived") && (
                    <div className="tracking-section">
                      <div className="tracking-header">
                        <h4 className="tracking-title">
                          <MapPin size={16} color="#2563EB" />
                          {booking.status === "arrived"
                            ? "Partner has arrived"
                            : "Partner is on the way"}
                        </h4>

                        <div className="tracking-live">
                          <span className="tracking-dot" />
                          {trackingLoading
                            ? "Updating..."
                            : "LIVE"}
                        </div>
                      </div>

                      {(() => {
                        const {
                          partnerLat,
                          partnerLng,
                          customerLat,
                          customerLng,
                          hasPartnerLocation,
                          hasCustomerLocation
                        } =
                          getTrackingCoordinates(
                            booking
                          );

                        if (
                          !hasPartnerLocation
                        ) {
                          return (
                            <div className="tracking-warning">
                              Partner has started the journey,
                              but their current location is
                              not available yet. Please wait
                              a few seconds and try again.
                            </div>
                          );
                        }

                        const centerLat =
                          hasPartnerLocation
                            ? partnerLat
                            : customerLat;

                        const centerLng =
                          hasPartnerLocation
                            ? partnerLng
                            : customerLng;

                        return (
                          <>
                            <div className="tracking-map">
                              <MapContainer
                                center={[
                                  centerLat,
                                  centerLng
                                ]}
                                zoom={14}
                                scrollWheelZoom={true}
                              >
                                <TileLayer
                                  attribution='&copy; OpenStreetMap contributors'
                                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                />

                                <FitTrackingMap
                                  partnerLat={
                                    partnerLat
                                  }
                                  partnerLng={
                                    partnerLng
                                  }
                                  customerLat={
                                    customerLat
                                  }
                                  customerLng={
                                    customerLng
                                  }
                                />

                                <Marker
                                  position={[
                                    partnerLat,
                                    partnerLng
                                  ]}
                                  icon={
                                    partnerIcon
                                  }
                                >
                                  <Popup>
                                    <strong>
                                      Partner
                                    </strong>
                                    <br />
                                    {booking
                                      .partnerId
                                      ?.businessName ||
                                      "Car Wash Partner"}
                                  </Popup>
                                </Marker>

                                {hasCustomerLocation && (
                                  <Marker
                                    position={[
                                      customerLat,
                                      customerLng
                                    ]}
                                    icon={
                                      customerIcon
                                    }
                                  >
                                    <Popup>
                                      <strong>
                                        Your Location
                                      </strong>
                                      <br />
                                      Service address
                                    </Popup>
                                  </Marker>
                                )}
                              </MapContainer>
                            </div>

                            <div className="tracking-info">
                              <div className="tracking-info-box">
                                Partner
                                <strong>
                                  {booking
                                    .partnerId
                                    ?.businessName ||
                                    "Car Wash Partner"}
                                </strong>
                              </div>

                              <div className="tracking-info-box">
                                Last updated
                                <strong>
                                  {booking
                                    .partnerTracking
                                    ?.lastUpdatedAt
                                    ? new Date(
                                        booking
                                          .partnerTracking
                                          .lastUpdatedAt
                                      ).toLocaleTimeString(
                                        "en-GB",
                                        {
                                          hour: "2-digit",
                                          minute: "2-digit",
                                          second: "2-digit"
                                        }
                                      )
                                    : "Updating..."}
                                </strong>
                              </div>
                            </div>
                          </>
                        );
                      })()}

                      <button
                        type="button"
                        className="tracking-button secondary"
                        style={{
                          marginTop: "10px"
                        }}
                        onClick={() =>
                          stopTrackingView()
                        }
                      >
                        Hide live tracking
                      </button>
                    </div>
                  )}

                  {/* Show Tracking button */}
                  {(booking.status === "on_the_way" ||
                    booking.status === "arrived") &&
                    trackingBookingId !==
                      booking._id && (
                      <button
                        type="button"
                        className="tracking-button"
                        style={{
                          width: "100%",
                          justifyContent: "center",
                          marginBottom: "4px"
                        }}
                        onClick={() =>
                          startTrackingView(
                            booking
                          )
                        }
                      >
                        <MapPin size={14} />
                        Track partner live
                      </button>
                    )}

                  {/* Amount */}
                  <div className="amount-row">
                    <span className="amount-label">
                      Total amount
                    </span>

                    <span className="amount">
                      £
                      {Number(
                        booking.totalAmount || 0
                      ).toFixed(2)}
                    </span>
                  </div>


{booking.status === "completed" && (
  <div className="booking-actions">
    {reviewedBookings[booking._id] ? (
      <button
        type="button"
        className="action-button"
          onClick={() => handleViewReview(booking._id)}
        style={{
          color: "#059669",
          borderColor: "#A7F3D0",
          background: "#ECFDF5",
          cursor: "default",
          opacity: 1
        }}
      >
        ✓ Reviewed
      </button>
    ) : (
      <button
        type="button"
        className="action-button"
        style={{
          color: "#7C3AED",
          borderColor: "#DDD6FE",
          background: "#F5F3FF"
        }}
        onClick={() => {
          navigate(`/review/${booking._id}`, {
            state: {
              bookingId: booking._id,
              customerEmail:
                booking.customerEmail ||
                booking.email ||
                email.trim().toLowerCase()
            }
          });
        }}
      >
        ⭐ Leave a Review
      </button>
    )}
  </div>
)}

                  {canModifyBooking(booking) && (
                    <>
                      <div className="booking-actions">
                        <button
                          type="button"
                          className="action-button reschedule-button"
                          disabled={!!actionLoading}
                          onClick={() => openReschedule(booking)}
                        >
                          <RefreshCw size={14} />
                          Reschedule
                        </button>

                        <button
                          type="button"
                          className="action-button cancel-button"
                          disabled={!!actionLoading}
                          onClick={() => handleCancelBooking(booking)}
                        >
                          <Ban size={14} />
                          {actionLoading === `cancel-${booking._id}`
                            ? "Cancelling..."
                            : "Cancel booking"}
                        </button>
                      </div>

                      {rescheduleBookingId === booking._id && (
                        <div className="reschedule-panel">
                          <h4>Reschedule your booking</h4>

                          <div className="reschedule-fields">
                            <div className="reschedule-field">
                              <label>New date</label>
                              <input
                                type="date"
                                value={newBookingDate}
                                min={new Date().toISOString().split("T")[0]}
                                onChange={(e) =>
                                  setNewBookingDate(e.target.value)
                                }
                              />
                            </div>

                            <div className="reschedule-field">
                              <label>New time</label>
                              <input
                                type="text"
                                value={newBookingTime}
                                placeholder="e.g. 02:00 PM"
                                onChange={(e) =>
                                  setNewBookingTime(e.target.value)
                                }
                              />
                            </div>
                          </div>

                          <div className="reschedule-panel-actions">
                            <button
                              type="button"
                              className="save-reschedule"
                              disabled={
                                actionLoading ===
                                `reschedule-${booking._id}`
                              }
                              onClick={() =>
                                handleRescheduleBooking(booking)
                              }
                            >
                              {actionLoading ===
                              `reschedule-${booking._id}`
                                ? "Saving..."
                                : "Confirm reschedule"}
                            </button>

                            <button
                              type="button"
                              className="close-reschedule"
                              disabled={!!actionLoading}
                              onClick={closeReschedule}
                            >
                              Keep current booking
                            </button>
                          </div>
                        </div>
                      )}
                    </>
                  )}
                </div>
              ))}
            </div>

{filteredBookings.length > 0 && (
  <div className="pagination">

    <div className="pagination-info">
      Showing{" "}
      <strong>
        {(currentPage - 1) * itemsPerPage + 1}
      </strong>
      {" - "}
      <strong>
        {Math.min(
          currentPage * itemsPerPage,
          filteredBookings.length
        )}
      </strong>
      {" of "}
      <strong>{filteredBookings.length}</strong>
    </div>

    <div className="pagination-controls">

      <button
        type="button"
        disabled={currentPage === 1}
        onClick={() =>
          setCurrentPage((prev) => prev - 1)
        }
      >
        <ChevronLeft size={16} />
        Previous
      </button>

      {Array.from(
        { length: totalPages },
        (_, index) => index + 1
      ).map((page) => (
        <button
          type="button"
          key={page}
          className={
            currentPage === page
              ? "active"
              : ""
          }
          onClick={() => setCurrentPage(page)}
        >
          {page}
        </button>
      ))}

      <button
        type="button"
        disabled={currentPage === totalPages}
        onClick={() =>
          setCurrentPage((prev) => prev + 1)
        }
      >
        Next
        <ChevronRight size={16} />
      </button>

    </div>
  </div>
)}

          </div>
        )}
      </div>
    </div>
  );
};

export default ManageBookings;