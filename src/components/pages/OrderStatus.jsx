import React, { useContext, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Search,
  MapPin,
  Navigation,
  Clock,
  CheckCircle,
  XCircle,
  Car,
  RefreshCw,
  AlertCircle
} from "lucide-react";

import api from "../../services/api";
import { AuthContext } from "../../context/AuthContext";
import TrackPartner from "../Customer/TrackPartner";
import TrackPartnerPage from "./TrackPartner";
const OrderStatus = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useContext(AuthContext);

  const [email, setEmail] = useState(user?.email || "");
  const [bookings, setBookings] = useState([]);
  const [selectedBooking, setSelectedBooking] = useState(null);
  const [loading, setLoading] = useState(false);
  const [trackingLoading, setTrackingLoading] = useState(false);
  const [error, setError] = useState("");
  const [searched, setSearched] = useState(false);

  useEffect(() => {
    if (user?.email) setEmail((current) => current || user.email);
  }, [user]);

  const getStatus = (booking) =>
    String(
      booking?.status ||
      booking?.bookingStatus ||
      booking?.journeyStatus ||
      "pending"
    ).toLowerCase();

  const getStatusLabel = (status) => ({
    pending: "Booking Pending",
    confirmed: "Confirmed",
    accepted: "Partner Accepted",
    "en-route": "Partner On The Way",
    enroute: "Partner On The Way",
    started: "Journey Started",
    arrived: "Partner Arrived",
    washing: "Service In Progress",
    "in-progress": "Service In Progress",
    completed: "Completed",
    cancelled: "Cancelled",
    canceled: "Cancelled",
    rejected: "Rejected"
  }[status] || status.replace(/-/g, " "));

  const getBookingId = (booking) =>
    booking?._id || booking?.id || booking?.bookingId;

  const getPartnerName = (booking) =>
    booking?.partner?.businessName ||
    booking?.partner?.name ||
    booking?.partnerName ||
    booking?.partner?.firstName ||
    "Partner";

  const getDestinationAddress = (booking) =>
    booking?.address ||
    booking?.address_line1 ||
    booking?.serviceAddress ||
    booking?.customerAddress ||
    [
      booking?.addressLine1,
      booking?.addressLine2,
      booking?.city,
      booking?.postcode
    ].filter(Boolean).join(", ") ||
    "Your location";

  const getDestinationCoords = (booking) => {
    const candidates = [
      booking?.destinationCoords,
      booking?.customerLocation,
      booking?.serviceLocation,
      booking?.location,
      booking?.addressCoordinates,
      booking?.coordinates,
      booking?.customerCoordinates
    ];

    for (const item of candidates) {
      if (!item) continue;
      const lat = Number(item.lat ?? item.latitude);
      const lng = Number(item.lng ?? item.longitude);
      if (Number.isFinite(lat) && Number.isFinite(lng)) {
        return { lat, lng };
      }
    }

    const lat = Number(
      booking?.latitude ??
      booking?.customerLatitude ??
      booking?.serviceLatitude
    );
    const lng = Number(
      booking?.longitude ??
      booking?.customerLongitude ??
      booking?.serviceLongitude
    );

    return Number.isFinite(lat) && Number.isFinite(lng)
      ? { lat, lng }
      : null;
  };

  const getStatusIcon = (status) => {
    if (status === "completed") return <CheckCircle size={17} />;
    if (["cancelled", "canceled", "rejected"].includes(status)) {
      return <XCircle size={17} />;
    }
    if (
      ["en-route", "enroute", "started", "arrived", "washing", "in-progress"]
        .includes(status)
    ) {
      return <Navigation size={17} />;
    }
    return <Clock size={17} />;
  };

  const getStatusStyle = (status) => {
    if (status === "completed") {
      return { background: "#ECFDF5", color: "#059669", borderColor: "#A7F3D0" };
    }
    if (["cancelled", "canceled", "rejected"].includes(status)) {
      return { background: "#FEF2F2", color: "#DC2626", borderColor: "#FECACA" };
    }
    if (
      ["en-route", "enroute", "started", "arrived", "washing", "in-progress"]
        .includes(status)
    ) {
      return { background: "#EFF6FF", color: "#2563EB", borderColor: "#BFDBFE" };
    }
    return { background: "#FFF7ED", color: "#D97706", borderColor: "#FED7AA" };
  };

  const activeBookings = useMemo(
    () =>
      bookings.filter(
        (booking) =>
          !["completed", "cancelled", "canceled", "rejected"].includes(
            getStatus(booking)
          )
      ),
    [bookings]
  );

  const handleSearch = async (e) => {
    if (e?.preventDefault) e.preventDefault();

    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedEmail) {
      setError("Please enter the email address used for your booking.");
      return;
    }

    setLoading(true);
    setError("");
    setSearched(false);
    setBookings([]);
    setSelectedBooking(null);

    try {
      const response = await api.get(
        `/api/bookings/by-email?email=${encodeURIComponent(trimmedEmail)}`
      );

      if (!response.data?.success) {
        setError(
          response.data?.message || "Unable to find bookings for this email."
        );
        return;
      }

      const data = response.data?.data || [];
      setBookings(data);
      setSearched(true);

      const firstActive = data.find((booking) =>
        !["completed", "cancelled", "canceled", "rejected"].includes(
          getStatus(booking)
        )
      );

      setSelectedBooking(firstActive || data[0] || null);
    } catch (err) {
      console.error("Order status search error:", err);
      setError(
        err.response?.data?.message ||
        "Unable to find bookings. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSelectBooking = (booking) => {
    setTrackingLoading(true);
    setSelectedBooking(booking);
    window.setTimeout(() => setTrackingLoading(false), 150);
  };

  const selectedBookingId = selectedBooking
    ? getBookingId(selectedBooking)
    : null;

  const selectedStatus = selectedBooking
    ? getStatus(selectedBooking)
    : null;

  const destinationCoords = selectedBooking
    ? getDestinationCoords(selectedBooking)
    : null;

  const destinationAddress = selectedBooking
    ? getDestinationAddress(selectedBooking)
    : "Your location";

  return (
    <div style={styles.page}>
      <div style={styles.container}>
        <div style={styles.header}>
          <div>
            <div style={styles.eyebrow}>
              <MapPin size={14} />
              LIVE ORDER TRACKING
            </div>
            <h1 style={styles.title}>Order Status</h1>
            <p style={styles.subtitle}>
              Enter the email used for your booking to view your current
              booking status and track your partner.
            </p>
          </div>

          {searched && (
            <button
              type="button"
              onClick={() => handleSearch()}
              disabled={loading}
              style={styles.refreshButton}
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          )}
        </div>

        <form onSubmit={handleSearch} style={styles.searchCard}>
          <div style={styles.searchLabel}>Booking Email</div>

          <div className="order-status-search-row" style={styles.searchRow}>
            <div style={styles.inputWrapper}>
              <Search size={18} color="#64748B" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter booking email"
                style={styles.input}
                disabled={loading}
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="order-status-search-button"
              style={styles.searchButton}
            >
              {loading ? "Searching..." : "Check Order Status"}
            </button>
          </div>

          {!isAuthenticated && (
            <div style={styles.guestNote}>
              <AlertCircle size={15} />
              <span>
                Your bookings can be searched by email. Login is required
                for live partner location tracking.
              </span>
            </div>
          )}
        </form>

        {error && (
          <div style={styles.errorBox}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        {searched && bookings.length === 0 && !loading && !error && (
          <div style={styles.emptyCard}>
            <Car size={38} color="#94A3B8" />
            <h3>No bookings found</h3>
            <p>No bookings were found for this email address.</p>
          </div>
        )}

        {bookings.length > 0 && (
          <div className="order-status-grid" style={styles.contentGrid}>
            <div style={styles.bookingListCard}>
              <div style={styles.sectionHeader}>
                <h2 style={styles.sectionTitle}>Your Bookings</h2>
                <p style={styles.sectionSubtitle}>
                  {bookings.length} booking{bookings.length !== 1 ? "s" : ""} found
                </p>
              </div>

              <div style={styles.bookingList}>
                {bookings.map((booking) => {
                  const id = getBookingId(booking);
                  const status = getStatus(booking);
                  const isSelected =
                    String(selectedBookingId) === String(id);

                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => handleSelectBooking(booking)}
                      style={{
                        ...styles.bookingItem,
                        ...(isSelected ? styles.bookingItemSelected : {})
                      }}
                    >
                      <div style={styles.bookingItemTop}>
                        <div>
                          <div style={styles.bookingId}>
                            Booking #{String(id || "").slice(-8).toUpperCase()}
                          </div>
                          <div style={styles.bookingDate}>
                            {booking?.bookingDate
                              ? new Date(
                                  booking.bookingDate
                                ).toLocaleDateString()
                              : "Date not available"}
                            {booking?.bookingTime
                              ? ` • ${booking.bookingTime}`
                              : ""}
                          </div>
                        </div>

                        <span
                          style={{
                            ...styles.statusBadge,
                            ...getStatusStyle(status)
                          }}
                        >
                          {getStatusIcon(status)}
                          {getStatusLabel(status)}
                        </span>
                      </div>

                      <div style={styles.bookingItemDetails}>
                        <span>
                          <Car size={14} />
                          {[
                            booking?.vehicleMake,
                            booking?.vehicleModel
                          ].filter(Boolean).join(" ") || "Vehicle"}
                        </span>
                        <span>
                          <Navigation size={14} />
                          {getPartnerName(booking)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div style={styles.trackingCard}>
              {selectedBooking ? (
                <>
                  <div style={styles.selectedHeader}>
                    <div>
                      <div style={styles.selectedEyebrow}>
                        SELECTED BOOKING
                      </div>
                      <h2 style={styles.selectedTitle}>
                        Booking #
                        {String(selectedBookingId || "")
                          .slice(-8)
                          .toUpperCase()}
                      </h2>
                    </div>

                    <span
                      style={{
                        ...styles.statusBadge,
                        ...getStatusStyle(selectedStatus)
                      }}
                    >
                      {getStatusIcon(selectedStatus)}
                      {getStatusLabel(selectedStatus)}
                    </span>
                  </div>

                  {["en-route", "enroute", "started", "arrived"].includes(
                    selectedStatus
                  ) ? (
                    isAuthenticated ? (
                      trackingLoading ? (
                        <div style={styles.loadingBox}>
                          <RefreshCw size={24} />
                          Loading live tracking...
                        </div>
                      ) : (
                        <TrackPartner
                          key={selectedBookingId}
                          bookingId={selectedBookingId}
                          partnerName={getPartnerName(selectedBooking)}
                          destinationAddress={destinationAddress}
                          destinationCoords={destinationCoords}
                        />
                      )
                    ) : (
                      <div style={styles.loginTrackingBox}>
                        <Navigation size={36} color="#2563EB" />
                        <h3>Live tracking is ready</h3>
                        <p>
                          Please login with the customer account associated
                          with this booking to view the partner&apos;s live
                          location.
                        </p>
                        <button
                          type="button"
                          onClick={() => navigate("/login")}
                          style={styles.loginButton}
                        >
                          Login to Track
                        </button>
                      </div>
                    )
                  ) : (
                    <div style={styles.statusOnlyBox}>
                      <div style={styles.largeStatusIcon}>
                        {getStatusIcon(selectedStatus)}
                      </div>
                      <h3>{getStatusLabel(selectedStatus)}</h3>
                      <p>
                        {selectedStatus === "completed"
                          ? "This service has been completed."
                          : selectedStatus === "cancelled" ||
                            selectedStatus === "canceled"
                          ? "This booking has been cancelled."
                          : "Live tracking will appear here when your partner starts the journey."}
                      </p>

                      {![
                        "completed",
                        "cancelled",
                        "canceled",
                        "rejected"
                      ].includes(selectedStatus) && (
                        <button
                          type="button"
                          onClick={() => handleSearch()}
                          style={styles.secondaryButton}
                        >
                          <RefreshCw size={15} />
                          Refresh Status
                        </button>
                      )}
                    </div>
                  )}

                  <div style={styles.summary}>
                    <h3 style={styles.summaryTitle}>
                      Booking Information
                    </h3>

                    <div style={styles.summaryGrid}>
                      <div>
                        <span style={styles.summaryLabel}>Partner</span>
                        <strong style={styles.summaryValue}>
                          {getPartnerName(selectedBooking)}
                        </strong>
                      </div>

                      <div>
                        <span style={styles.summaryLabel}>Vehicle</span>
                        <strong style={styles.summaryValue}>
                          {[
                            selectedBooking?.vehicleMake,
                            selectedBooking?.vehicleModel
                          ].filter(Boolean).join(" ") || "Vehicle"}
                        </strong>
                      </div>

                      <div>
                        <span style={styles.summaryLabel}>Date</span>
                        <strong style={styles.summaryValue}>
                          {selectedBooking?.bookingDate
                            ? new Date(
                                selectedBooking.bookingDate
                              ).toLocaleDateString()
                            : "N/A"}
                        </strong>
                      </div>

                      <div>
                        <span style={styles.summaryLabel}>Time</span>
                        <strong style={styles.summaryValue}>
                          {selectedBooking?.bookingTime || "N/A"}
                        </strong>
                      </div>

                      <div style={{ gridColumn: "1 / -1" }}>
                        <span style={styles.summaryLabel}>Address</span>
                        <strong style={styles.summaryValue}>
                          {destinationAddress}
                        </strong>
                      </div>
                    </div>
                  </div>
                </>
              ) : (
                <div style={styles.selectPrompt}>
                  <Navigation size={42} color="#94A3B8" />
                  <h3>Select a booking</h3>
                  <p>
                    Select a booking to view its current status and tracking.
                  </p>
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @media (max-width: 900px) {
          .order-status-grid {
            grid-template-columns: 1fr !important;
          }
        }

        @media (max-width: 640px) {
          .order-status-search-row {
            flex-direction: column !important;
          }

          .order-status-search-button {
            width: 100% !important;
          }
        }
      `}</style>
    </div>
  );
};

const styles = {
  page: {
    minHeight: "100vh",
    background: "#F8FAFC",
    padding: "110px 20px 50px",
    fontFamily: "'DM Sans', Arial, sans-serif"
  },
  container: { maxWidth: "1250px", margin: "0 auto" },
  header: {
    display: "flex",
    alignItems: "flex-end",
    justifyContent: "space-between",
    gap: "20px",
    marginBottom: "24px"
  },
  eyebrow: {
    display: "flex",
    alignItems: "center",
    gap: "6px",
    color: "#2563EB",
    fontSize: "11px",
    fontWeight: "800",
    letterSpacing: "0.08em",
    marginBottom: "8px"
  },
  title: {
    margin: 0,
    fontSize: "32px",
    lineHeight: 1.15,
    color: "#0F172A",
    fontWeight: "800"
  },
  subtitle: {
    margin: "8px 0 0",
    maxWidth: "650px",
    color: "#64748B",
    fontSize: "14px",
    lineHeight: 1.6
  },
  refreshButton: {
    display: "flex",
    alignItems: "center",
    gap: "7px",
    border: "1px solid #E2E8F0",
    background: "#FFFFFF",
    color: "#334155",
    borderRadius: "10px",
    padding: "10px 15px",
    fontWeight: "700",
    cursor: "pointer"
  },
  searchCard: {
    background: "#FFFFFF",
    border: "1px solid #E2E8F0",
    borderRadius: "16px",
    padding: "20px",
    marginBottom: "20px",
    boxShadow: "0 4px 16px rgba(15,23,42,0.04)"
  },
  searchLabel: {
    fontSize: "12px",
    fontWeight: "800",
    color: "#334155",
    marginBottom: "9px"
  },
  searchRow: {
    display: "flex",
    alignItems: "center",
    gap: "10px"
  },
  inputWrapper: {
    flex: 1,
    minWidth: 0,
    display: "flex",
    alignItems: "center",
    gap: "9px",
    border: "1px solid #CBD5E1",
    borderRadius: "10px",
    padding: "0 13px",
    height: "46px",
    background: "#FFFFFF"
  },
  input: {
    width: "100%",
    border: "none",
    outline: "none",
    fontSize: "14px",
    color: "#0F172A",
    background: "transparent"
  },
  searchButton: {
    height: "46px",
    padding: "0 20px",
    border: "none",
    borderRadius: "10px",
    background: "#2563EB",
    color: "#FFFFFF",
    fontWeight: "800",
    cursor: "pointer",
    whiteSpace: "nowrap"
  },
  guestNote: {
    display: "flex",
    alignItems: "flex-start",
    gap: "7px",
    marginTop: "12px",
    color: "#64748B",
    fontSize: "12px",
    lineHeight: 1.5
  },
  errorBox: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    background: "#FEF2F2",
    border: "1px solid #FECACA",
    color: "#B91C1C",
    borderRadius: "12px",
    padding: "13px 15px",
    marginBottom: "20px",
    fontSize: "13px"
  },
  emptyCard: {
    background: "#FFFFFF",
    border: "1px solid #E2E8F0",
    borderRadius: "16px",
    padding: "60px 20px",
    textAlign: "center",
    color: "#64748B"
  },
  contentGrid: {
    display: "grid",
    gridTemplateColumns: "360px minmax(0, 1fr)",
    gap: "20px"
  },
  bookingListCard: {
    background: "#FFFFFF",
    border: "1px solid #E2E8F0",
    borderRadius: "16px",
    overflow: "hidden",
    minWidth: 0
  },
  trackingCard: {
    background: "#FFFFFF",
    border: "1px solid #E2E8F0",
    borderRadius: "16px",
    padding: "20px",
    minWidth: 0
  },
  sectionHeader: {
    padding: "18px 18px 14px",
    borderBottom: "1px solid #F1F5F9"
  },
  sectionTitle: {
    margin: 0,
    color: "#0F172A",
    fontSize: "17px",
    fontWeight: "800"
  },
  sectionSubtitle: {
    margin: "4px 0 0",
    color: "#94A3B8",
    fontSize: "12px"
  },
  bookingList: { padding: "10px" },
  bookingItem: {
    width: "100%",
    textAlign: "left",
    border: "1px solid transparent",
    background: "#FFFFFF",
    borderRadius: "12px",
    padding: "14px",
    marginBottom: "7px",
    cursor: "pointer"
  },
  bookingItemSelected: {
    borderColor: "#BFDBFE",
    background: "#EFF6FF"
  },
  bookingItemTop: {
    display: "flex",
    justifyContent: "space-between",
    gap: "10px",
    alignItems: "flex-start"
  },
  bookingId: {
    color: "#0F172A",
    fontSize: "13px",
    fontWeight: "800"
  },
  bookingDate: {
    color: "#64748B",
    fontSize: "11px",
    marginTop: "4px"
  },
  statusBadge: {
    display: "inline-flex",
    alignItems: "center",
    gap: "5px",
    border: "1px solid",
    borderRadius: "999px",
    padding: "5px 8px",
    fontSize: "10px",
    fontWeight: "800",
    whiteSpace: "nowrap"
  },
  bookingItemDetails: {
    display: "flex",
    flexWrap: "wrap",
    gap: "12px",
    marginTop: "12px",
    color: "#64748B",
    fontSize: "11px"
  },
  selectedHeader: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    gap: "12px",
    marginBottom: "18px"
  },
  selectedEyebrow: {
    color: "#94A3B8",
    fontSize: "10px",
    fontWeight: "800",
    letterSpacing: "0.08em"
  },
  selectedTitle: {
    margin: "4px 0 0",
    color: "#0F172A",
    fontSize: "20px",
    fontWeight: "800"
  },
  loadingBox: {
    minHeight: "430px",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    gap: "10px",
    color: "#64748B"
  },
  loginTrackingBox: {
    minHeight: "390px",
    border: "1px dashed #CBD5E1",
    borderRadius: "14px",
    background: "#F8FAFC",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    padding: "30px"
  },
  loginButton: {
    marginTop: "10px",
    border: "none",
    borderRadius: "9px",
    background: "#2563EB",
    color: "#FFFFFF",
    padding: "10px 18px",
    fontWeight: "800",
    cursor: "pointer"
  },
  statusOnlyBox: {
    minHeight: "390px",
    border: "1px dashed #CBD5E1",
    borderRadius: "14px",
    background: "#F8FAFC",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    padding: "30px"
  },
  largeStatusIcon: {
    width: "58px",
    height: "58px",
    borderRadius: "50%",
    background: "#EFF6FF",
    color: "#2563EB",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    marginBottom: "12px"
  },
  secondaryButton: {
    display: "inline-flex",
    alignItems: "center",
    gap: "7px",
    marginTop: "10px",
    border: "1px solid #CBD5E1",
    background: "#FFFFFF",
    color: "#334155",
    borderRadius: "9px",
    padding: "9px 14px",
    fontWeight: "700",
    cursor: "pointer"
  },
  summary: {
    marginTop: "20px",
    paddingTop: "18px",
    borderTop: "1px solid #E2E8F0"
  },
  summaryTitle: {
    margin: "0 0 13px",
    color: "#0F172A",
    fontSize: "15px",
    fontWeight: "800"
  },
  summaryGrid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, minmax(0, 1fr))",
    gap: "14px"
  },
  summaryLabel: {
    display: "block",
    color: "#94A3B8",
    fontSize: "10px",
    fontWeight: "800",
    textTransform: "uppercase",
    letterSpacing: "0.05em",
    marginBottom: "3px"
  },
  summaryValue: {
    display: "block",
    color: "#334155",
    fontSize: "13px",
    lineHeight: 1.5
  },
  selectPrompt: {
    minHeight: "500px",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    textAlign: "center",
    color: "#64748B"
  }
};

export default OrderStatus;