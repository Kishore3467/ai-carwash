import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import api from "../../services/api";
import {
  MapPin,
  Calendar,
  Clock,
  Search,
  Loader2,
  AlertCircle,
  Star,
  Car,
  Sparkles,
  CheckCircle,
  ShieldCheck,
  Wallet,
  Store,
  ArrowRight,
  Pencil,
} from "lucide-react";
import Navbar from "../Navbar/Navbar";
import AddressAutocomplete from "../AddressAutocomplete";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";

/* ============================================================
   Design tokens
   Navy  #0B1E3D / #12305C   — night-wash backdrop
   Blue  #2563EB / #1D4ED8   — Station 1 · Location
   Violet #7C3AED            — Station 2 · Wash bay
   Teal  #0D9488             — Station 3 · Schedule
   Aqua  #4FC3F7             — water / spray
   Amber #F59E0B             — rating / warmth accent
   ============================================================ */

// ✅ Each station gets its own color + icon identity so the three steps
// read as distinct moments in the flow, not three copies of one box.
const STATIONS = {
  1: {
    accent: "#2563EB",
    accentDark: "#1D4ED8",
    tint: "#EFF6FF",
    tintBorder: "#DBEAFE",
    icon: MapPin,
    eyebrow: "Station 1",
    label: "Location",
  },
  2: {
    accent: "#7C3AED",
    accentDark: "#6D28D9",
    tint: "#F5F3FF",
    tintBorder: "#E9D5FF",
    icon: Store,
    eyebrow: "Station 2",
    label: "Wash bay",
  },
  3: {
    accent: "#0D9488",
    accentDark: "#0F766E",
    tint: "#F0FDFA",
    tintBorder: "#CCFBF1",
    icon: Calendar,
    eyebrow: "Station 3",
    label: "Schedule",
  },
};

// ✅ Partner Card Component
const PartnerCard = ({ partner, onSelect, isSelected, topRated }) => {
  const renderStars = (rating) => {
    const fullStars = Math.floor(rating || 0);
    return "★".repeat(fullStars) + "☆".repeat(5 - fullStars);
  };

  const initials = (partner.businessName || "CW")
    .split(" ")
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();

  return (
    <div
      onClick={() => onSelect(partner)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") onSelect(partner);
      }}
      style={{
        position: "relative",
        display: "flex",
        alignItems: "center",
        gap: 14,
        padding: "16px 18px",
        borderRadius: 16,
        border: isSelected ? "1.5px solid #7C3AED" : "1px solid #E7EBF0",
        cursor: "pointer",
        transition:
          "border-color 0.15s ease, background 0.15s ease, box-shadow 0.15s ease, transform 0.15s ease",
        background: isSelected ? "#FAF8FF" : "#FFFFFF",
        boxShadow: isSelected
          ? "0 0 0 3px rgba(124,58,237,0.10)"
          : "0 1px 2px rgba(16,24,40,0.04)",
      }}
      onMouseEnter={(e) => {
        if (!isSelected) {
          e.currentTarget.style.borderColor = "#C7D2E0";
          e.currentTarget.style.background = "#FAFBFC";
          e.currentTarget.style.transform = "translateY(-1px)";
          e.currentTarget.style.boxShadow = "0 6px 16px rgba(16,24,40,0.08)";
        }
      }}
      onMouseLeave={(e) => {
        if (!isSelected) {
          e.currentTarget.style.borderColor = "#E7EBF0";
          e.currentTarget.style.background = "#FFFFFF";
          e.currentTarget.style.transform = "translateY(0)";
          e.currentTarget.style.boxShadow = "0 1px 2px rgba(16,24,40,0.04)";
        }
      }}
    >
      {topRated && (
        <div
          style={{
            position: "absolute",
            top: -9,
            left: 14,
            fontSize: 10.5,
            fontWeight: 700,
            letterSpacing: "0.02em",
            color: "#7A4A00",
            background: "linear-gradient(135deg,#FFDE8A,#F5B93D)",
            padding: "2.5px 9px",
            borderRadius: 20,
            boxShadow: "0 2px 6px rgba(245,185,61,0.45)",
          }}
        >
          Top rated
        </div>
      )}

      <div
        style={{
          flexShrink: 0,
          width: 44,
          height: 44,
          borderRadius: 12,
          background: isSelected
            ? "#7C3AED"
            : "linear-gradient(135deg, #EEF2F8, #E4EBF5)",
          color: isSelected ? "#FFFFFF" : "#3E4C63",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 13.5,
          fontWeight: 700,
          letterSpacing: "0.02em",
          transition: "background 0.15s ease, color 0.15s ease",
        }}
      >
        {initials}
      </div>

      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 14.5,
            fontWeight: 700,
            color: "#101828",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {partner.businessName}
        </div>
        <div
          style={{
            fontSize: 12.5,
            color: "#667085",
            marginTop: 2,
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
            display: "flex",
            alignItems: "center",
            gap: 4,
          }}
        >
          <MapPin size={11} style={{ flexShrink: 0 }} />
          {partner.businessAddress?.street}, {partner.businessAddress?.city}
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 6, marginTop: 5 }}>
          <span style={{ color: "#F59E0B", fontSize: 12.5, letterSpacing: "-1px" }}>
            {renderStars(partner.averageRating || 0)}
          </span>
          <span style={{ fontSize: 12, color: "#98A2B3" }}>
            ({partner.totalReviews || 0})
          </span>
        </div>
      </div>

      <div
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "flex-end",
          gap: 7,
          flexShrink: 0,
        }}
      >
        <div
          style={{
            fontSize: 11.5,
            color: "#7C3AED",
            fontWeight: 700,
            background: "#F5F3FF",
            padding: "4px 10px",
            borderRadius: 20,
          }}
        >
          {partner.distance} km
        </div>
        {isSelected && <CheckCircle size={17} color="#7C3AED" />}
      </div>
    </div>
  );
};

// ✅ Station header — icon badge + eyebrow + title, colored per station so
// each step reads as its own designed moment instead of a repeated block.
const StationHeader = ({ station, title, subtitle }) => {
  const s = STATIONS[station];
  const Icon = s.icon;
  return (
    <div style={{ display: "flex", alignItems: "flex-start", gap: 12, marginBottom: subtitle ? 14 : 4 }}>
      <div
        style={{
          flexShrink: 0,
          width: 36,
          height: 36,
          borderRadius: 11,
          background: `linear-gradient(135deg, ${s.accent}, ${s.accentDark})`,
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          boxShadow: `0 4px 10px ${s.accent}55`,
        }}
      >
        <Icon size={17} />
      </div>
      <div style={{ minWidth: 0 }}>
        <span
          style={{
            fontSize: 10.5,
            fontWeight: 700,
            letterSpacing: "0.08em",
            color: s.accent,
            textTransform: "uppercase",
          }}
        >
          {s.eyebrow}
        </span>
        <div style={{ fontSize: 16.5, fontWeight: 700, color: "#101828", marginTop: 1 }}>
          {title}
        </div>
        {subtitle && (
          <p style={{ fontSize: 12.5, color: "#7A8699", margin: "4px 0 0 0" }}>{subtitle}</p>
        )}
      </div>
    </div>
  );
};

// ✅ Collapsed summary row — what a *completed* station shrinks down to.
// Fixed, compact height regardless of how much content lives inside the
// expanded version, so the card never keeps growing as steps finish.
const CollapsedRow = ({ station, value, meta, onEdit }) => {
  const s = STATIONS[station];
  const Icon = s.icon;
  return (
    <motion.button
      type="button"
      layout
      initial={{ opacity: 0, y: -6 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -6, transition: { duration: 0.15 } }}
      onClick={onEdit}
      style={{
        width: "100%",
        display: "flex",
        alignItems: "center",
        gap: 12,
        padding: "11px 14px",
        borderRadius: 14,
        border: `1px solid ${s.tintBorder}`,
        background: s.tint,
        cursor: "pointer",
        textAlign: "left",
        transition: "filter 0.15s ease",
      }}
      onMouseEnter={(e) => (e.currentTarget.style.filter = "brightness(0.98)")}
      onMouseLeave={(e) => (e.currentTarget.style.filter = "brightness(1)")}
    >
      <div
        style={{
          flexShrink: 0,
          width: 30,
          height: 30,
          borderRadius: 9,
          background: s.accent,
          color: "#fff",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Icon size={14} />
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 10.5, fontWeight: 700, color: s.accent, textTransform: "uppercase", letterSpacing: "0.06em" }}>
          {s.label}
        </div>
        <div
          style={{
            fontSize: 13.5,
            fontWeight: 600,
            color: "#101828",
            whiteSpace: "nowrap",
            overflow: "hidden",
            textOverflow: "ellipsis",
          }}
        >
          {value}
          {meta && <span style={{ color: "#7A8699", fontWeight: 500 }}> · {meta}</span>}
        </div>
      </div>
      <div
        style={{
          flexShrink: 0,
          display: "flex",
          alignItems: "center",
          gap: 5,
          fontSize: 12,
          fontWeight: 600,
          color: s.accent,
        }}
      >
        <Pencil size={12} />
        Change
      </div>
    </motion.button>
  );
};

// ✅ Wash Lane — the booking flow reimagined as a car moving through three
// stations, rather than generic numbered dots. The car glides to the
// station that matches current progress.
const WashLane = ({ currentStep }) => {
  const stations = [
    { label: "Location", icon: MapPin, color: STATIONS[1].accent },
    { label: "Wash bay", icon: Store, color: STATIONS[2].accent },
    { label: "Schedule", icon: Calendar, color: STATIONS[3].accent },
  ];

  const positions = [7, 50, 93]; // percentage along the lane
  const carLeft = positions[currentStep - 1] ?? positions[0];
  const fillWidth = `${positions[currentStep - 1] - positions[0]}%`;
  const activeColor = stations[currentStep - 1]?.color || STATIONS[1].accent;

  return (
    <div style={{ position: "relative", height: 78, marginBottom: 22 }}>
      {/* dashed lane */}
      <div
        style={{
          position: "absolute",
          top: 40,
          left: "7%",
          right: "7%",
          height: 3,
          background:
            "repeating-linear-gradient(90deg, #DCE2EA 0 9px, transparent 9px 18px)",
          borderRadius: 2,
        }}
      />
      {/* travelled portion */}
      <div
        style={{
          position: "absolute",
          top: 40,
          left: "7%",
          height: 3,
          width: fillWidth,
          background: `linear-gradient(90deg, ${STATIONS[1].accent}, ${activeColor})`,
          borderRadius: 2,
          transition: "width 0.45s cubic-bezier(.4,0,.2,1)",
        }}
      />

      {/* car marker driving along the lane */}
      <div
        style={{
          position: "absolute",
          top: 6,
          left: `${carLeft}%`,
          transform: "translateX(-50%)",
          transition: "left 0.55s cubic-bezier(.4,0,.2,1)",
          filter: `drop-shadow(0 3px 5px ${activeColor}59)`,
        }}
      >
        <svg width="30" height="18" viewBox="0 0 30 18" fill="none">
          <path
            d="M2.5 8.7C2.5 5.4 6.2 5 6.2 5L8.7 2.5C9.9 1.7 11.4 1.3 13.3 1.3L18.6 1.3C20.6 1.3 21.7 2.1 22.5 3.7L24.7 5C27 5.4 27.7 6.2 27.7 8.4L27.7 9.3C27.7 10.3 27 10.3 26 10.3L24.8 10.3C24.8 8.6 23.4 7.9 22.1 7.9C20.9 7.9 19.5 8.6 19.5 10.3L9.8 10.3C9.8 8.6 8.4 7.9 7.1 7.9C5.9 7.9 4.5 8.6 4.5 10.3L3.7 10.3C2.9 10.3 2.5 9.9 2.5 8.7Z"
            fill={activeColor}
          />
          <circle cx="7.1" cy="10.3" r="1.7" fill="#0B1E3D" />
          <circle cx="22.1" cy="10.3" r="1.7" fill="#0B1E3D" />
        </svg>
      </div>

      {/* stations */}
      {stations.map((s, i) => {
        const stepNum = i + 1;
        const done = currentStep > stepNum;
        const active = currentStep === stepNum;
        const Icon = s.icon;
        const justify =
          i === 0 ? "flex-start" : i === stations.length - 1 ? "flex-end" : "center";
        const textAlign = i === 0 ? "left" : i === stations.length - 1 ? "right" : "center";

        return (
          <div
            key={s.label}
            style={{
              position: "absolute",
              top: 30,
              left: `${positions[i]}%`,
              transform:
                i === 0
                  ? "translateX(0)"
                  : i === stations.length - 1
                  ? "translateX(-100%)"
                  : "translateX(-50%)",
              display: "flex",
              flexDirection: "column",
              alignItems: justify === "flex-start" ? "flex-start" : justify === "flex-end" ? "flex-end" : "center",
              gap: 6,
            }}
          >
            <div
              style={{
                width: 26,
                height: 26,
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                background: done ? s.color : active ? "#FFFFFF" : "#EEF1F5",
                color: done ? "#FFFFFF" : active ? s.color : "#98A2B3",
                border: active ? `2px solid ${s.color}` : "2px solid transparent",
                boxShadow: active ? `0 0 0 4px ${s.color}20` : "none",
                transition: "all 0.25s ease",
              }}
            >
              {done ? <CheckCircle size={13} /> : <Icon size={12.5} />}
            </div>
            <span
              style={{
                fontSize: 11,
                fontWeight: active ? 700 : 500,
                color: active ? s.color : done ? "#101828" : "#98A2B3",
                whiteSpace: "nowrap",
                textAlign,
              }}
            >
              {s.label}
            </span>
          </div>
        );
      })}
    </div>
  );
};

// ✅ Car-wash themed hero backdrop — rising soap suds, falling spray
// droplets, pulsing jet-wash rings, and a car gliding through the foam.
const CarWashBackdrop = () => {
  const suds = [
    { left: "6%", size: 14, delay: 0, duration: 12 },
    { left: "18%", size: 8, delay: 2.6, duration: 10 },
    { left: "32%", size: 12, delay: 1.2, duration: 11.5 },
    { left: "58%", size: 9, delay: 4, duration: 9.5 },
    { left: "76%", size: 15, delay: 2, duration: 12.5 },
    { left: "90%", size: 8, delay: 0.6, duration: 10.5 },
  ];

  return (
    <div
      aria-hidden="true"
      style={{ position: "absolute", inset: 0, overflow: "hidden", zIndex: 0 }}
    >
      <video
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          width: "100%",
          height: "100%",
          objectFit: "cover",
        }}
      >
        <source src="/images/vid1.mp4" type="video/mp4" />
      </video>

      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "linear-gradient(180deg, rgba(5,13,30,0.86) 0%, rgba(9,24,50,0.72) 42%, rgba(6,15,34,0.92) 100%)",
        }}
      />
      <div
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(ellipse 80% 55% at 50% 0%, rgba(37,99,235,0.22) 0%, rgba(11,30,61,0) 60%)",
        }}
      />

      {[0, 1].map((i) => (
        <span key={`ring-${i}`} className="gwmc-spray-ring" style={{ animationDelay: `${i * 2.6}s` }} />
      ))}

      {suds.map((b, i) => (
        <span
          key={`suds-${i}`}
          className="gwmc-suds"
          style={{
            left: b.left,
            width: b.size,
            height: b.size,
            animationDelay: `${b.delay}s`,
            animationDuration: `${b.duration}s`,
          }}
        />
      ))}
    </div>
  );
};

// ✅ Main Home Component
const Home = () => {
  const navigate = useNavigate();

  const [searchAddress, setSearchAddress] = useState("");
  const [searchCoordinates, setSearchCoordinates] = useState(null);
  const [partners, setPartners] = useState([]);
  const [selectedPartner, setSelectedPartner] = useState(null);
  const [searching, setSearching] = useState(false);
  const [searchError, setSearchError] = useState(null);
  const [bookingDate, setBookingDate] = useState("");
  const [bookingTime, setBookingTime] = useState("");
  const [showPartners, setShowPartners] = useState(false);
  const [selectedAddressData, setSelectedAddressData] = useState(null);
  const [addressSelected, setAddressSelected] = useState(false);
  const [showMap, setShowMap] = useState(false);
  // Which station is currently expanded. null = follow the natural flow
  // automatically; a number means the user clicked "Change" on a
  // completed station and wants to edit it directly.
  const [manualStation, setManualStation] = useState(null);

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const getTomorrowDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    return date.toISOString().split("T")[0];
  };

  const timeSlots = [
    "08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM",
    "12:00 PM", "01:00 PM", "02:00 PM", "03:00 PM",
    "04:00 PM", "05:00 PM", "06:00 PM",
  ];

  const timeGroups = [
    { label: "Morning", slots: timeSlots.filter((t) => t.endsWith("AM")) },
    { label: "Afternoon", slots: ["12:00 PM", "01:00 PM", "02:00 PM", "03:00 PM"] },
    { label: "Evening", slots: ["04:00 PM", "05:00 PM", "06:00 PM"] },
  ];

  // ✅ Handle Address Selection from Autocomplete
  const handleAddressSelect = (addressData) => {
    if (!addressData) {
      setSearchAddress("");
      setSearchCoordinates(null);
      setSelectedAddressData(null);
      setPartners([]);
      setShowPartners(false);
      setAddressSelected(false);
      setSearchError(null);
      setShowMap(false);
      setManualStation(null);
      return;
    }

    setSelectedAddressData(addressData);
    setAddressSelected(true);
    setShowMap(true);
    setManualStation(null); // hand control back to the auto flow

    let fullAddress = addressData.formatted || addressData.address_line1 || "";
    const parts = [];
    if (addressData.address_line1) parts.push(addressData.address_line1);
    if (addressData.city) parts.push(addressData.city);
    if (addressData.postcode) parts.push(addressData.postcode);

    if (parts.length > 0) {
      fullAddress = parts.join(", ");
    }

    setSearchAddress(fullAddress);

    const lat = addressData.lat;
    const lon = addressData.lon;

    if (lat && lon) {
      const coords = {
        lat,
        lon,
        city: addressData.city || "",
        postcode: addressData.postcode || "",
        formatted: fullAddress,
        street: addressData.address_line1 || addressData.street || "",
      };
      setSearchCoordinates(coords);
      searchNearbyPartnersWithCoords(lat, lon);
    } else if (addressData.postcode) {
      searchNearbyPartners(addressData.postcode);
    } else {
      searchNearbyPartners(fullAddress);
    }
  };

  // ✅ Search with coordinates
  const searchNearbyPartnersWithCoords = async (lat, lon) => {
    setSearching(true);
    setSearchError(null);
    setShowPartners(false);

    try {
      const response = await api.get(`${API_URL}/api/partner/nearby`, {
        params: { lat, lng: lon, radius: 10 },
      });

      if (response.data.success) {
        const results = response.data.data || [];
        setPartners(results);
        setShowPartners(true);
        if (results.length === 0) {
          setSearchError("No car wash partners found nearby. Try a different location.");
        }
      }
    } catch (error) {
      console.error("Search error:", error);
      setSearchError("Failed to find nearby partners. Please try again.");
    } finally {
      setSearching(false);
    }
  };

  // ✅ Search by address (geocoding)
  const searchNearbyPartners = async (address) => {
    setSearching(true);
    setSearchError(null);
    setShowPartners(false);

    try {
      const geoResponse = await api.get(`${API_URL}/api/places/geocode`, {
        params: { address: address },
      });

      if (!geoResponse.data.success || !geoResponse.data.data) {
        setSearchError("Could not find location. Please enter a valid address.");
        setSearching(false);
        return;
      }

      const { lat, lon, city, postcode } = geoResponse.data.data;

      if (!lat || !lon) {
        setSearchError("Could not find location. Please enter a valid address.");
        setSearching(false);
        return;
      }

      const coords = {
        lat,
        lon,
        city: city || "",
        postcode: postcode || "",
        formatted: address,
      };
      setSearchCoordinates(coords);
      setShowMap(true);
      await searchNearbyPartnersWithCoords(lat, lon);
    } catch (error) {
      console.error("Search error:", error);
      setSearchError("Unable to find location. Please try again.");
      setSearching(false);
    }
  };

  // ✅ Handle Search Button Click
  const handleSearch = () => {
    setManualStation(null);
    if (addressSelected && searchCoordinates?.lat && searchCoordinates?.lon) {
      setShowMap(true);
      searchNearbyPartnersWithCoords(searchCoordinates.lat, searchCoordinates.lon);
      return;
    }

    if (searchCoordinates?.lat && searchCoordinates?.lon) {
      setShowMap(true);
      searchNearbyPartnersWithCoords(searchCoordinates.lat, searchCoordinates.lon);
      return;
    }

    if (searchAddress.trim()) {
      setShowMap(true);
      searchNearbyPartners(searchAddress.trim());
    } else {
      setSearchError("Please enter a postcode or select an address from the dropdown");
    }
  };

  // ✅ Handle Partner Select
  const handlePartnerSelect = (partner) => {
    setSelectedPartner(partner);
    setManualStation(null); // auto-advance to Station 3
  };

  // ✅ Handle Book Now - Navigate to booking page with data
  const handleBookNow = () => {
  if (!selectedPartner) {
    toast.error("Please select a car wash partner");
    return;
  }

  if (!bookingDate) {
    toast.error("Please select a date");
    return;
  }

  if (!bookingTime) {
    toast.error("Please select a time");
    return;
  }

    const addressData = {
      address: searchAddress,
      address_line1: selectedAddressData?.address_line1 || searchAddress,
      address_line2: selectedAddressData?.address_line2 || "",
      city: selectedAddressData?.city || searchCoordinates?.city || "",
      postcode: selectedAddressData?.postcode || searchCoordinates?.postcode || "",
      country: selectedAddressData?.country || "United Kingdom",
      lat: searchCoordinates?.lat || selectedAddressData?.lat || null,
      lon: searchCoordinates?.lon || selectedAddressData?.lon || null,
      formatted: searchAddress,
    };

    const bookingInfo = {
      partner: selectedPartner,
      address: searchAddress,
      addressData: addressData,
      coordinates: {
        lat: addressData.lat,
        lon: addressData.lon,
        city: addressData.city,
        postcode: addressData.postcode,
        formatted: searchAddress,
      },
      bookingDate: bookingDate,
      bookingTime: bookingTime,
    };

    sessionStorage.setItem("pendingBookingData", JSON.stringify(bookingInfo));

    navigate("/booking", {
      state: bookingInfo,
    });
  };

  // ---- Derived flow state --------------------------------------------
  const autoStation = selectedPartner ? 3 : showPartners && partners.length > 0 ? 2 : 1;
  const activeStation = manualStation ?? autoStation;

  const station2Available = (showPartners && partners.length > 0) || !!selectedPartner;
  const station3Available = !!selectedPartner;

  const topRatedId =
    partners.length > 1
      ? partners.reduce((best, p) =>
          (p.averageRating || 0) > (best.averageRating || 0) ? p : best
        )._id
      : null;

  const readyToBook = !!selectedPartner && !!bookingDate && !!bookingTime;

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", minHeight: "100vh", background: "#0B1E3D" }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
        * { font-family: 'DM Sans', sans-serif; box-sizing: border-box; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(8px); } to { opacity: 1; transform: translateY(0); } }
        .fade-in { animation: fadeIn 0.4s ease-out; }
        .gwmc-input:focus { border-color: #0D9488 !important; background: #FFFFFF !important; }
        button:focus-visible, [role="button"]:focus-visible, input:focus-visible {
          outline: 2.5px solid #2563EB;
          outline-offset: 2px;
        }

        /* ---------- Car-wash backdrop animations ---------- */
        .gwmc-suds {
          position: absolute;
          bottom: -24px;
          border-radius: 50%;
          background: radial-gradient(circle at 30% 28%, rgba(255,255,255,0.9), rgba(191,228,255,0.25) 55%, rgba(191,228,255,0.05) 100%);
          border: 1px solid rgba(255,255,255,0.35);
          animation: gwmcRise linear infinite;
        }
        @keyframes gwmcRise {
          0%   { transform: translate(0, 0) scale(0.75); opacity: 0; }
          8%   { opacity: 0.9; }
          85%  { opacity: 0.45; }
          100% { transform: translate(14px, -640px) scale(1.1); opacity: 0; }
        }
        .gwmc-spray-ring {
          position: absolute;
          top: 7%;
          left: 50%;
          width: 44px;
          height: 44px;
          border: 2px solid rgba(191,228,255,0.32);
          border-radius: 50%;
          transform: translate(-50%, -50%) scale(0.3);
          opacity: 0;
          animation: gwmcSprayPulse 5.7s ease-out infinite;
        }
        @keyframes gwmcSprayPulse {
          0%   { transform: translate(-50%, -50%) scale(0.2); opacity: 0; }
          14%  { opacity: 0.6; }
          100% { transform: translate(-50%, -50%) scale(10); opacity: 0; }
        }
        .gwmc-time-chip { transition: border-color 0.15s ease, background 0.15s ease, color 0.15s ease, transform 0.1s ease; }
        .gwmc-time-chip:hover { transform: translateY(-1px); }
        .gwmc-trust-chip { transition: transform 0.15s ease, background 0.15s ease; }
        .gwmc-trust-chip:hover { transform: translateY(-1px); background: rgba(255,255,255,0.14); }
        .gwmc-loading-row {
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 14px 16px;
          border-radius: 14px;
          background: #F5F3FF;
          border: 1px solid #E9D5FF;
          color: #6D28D9;
          font-size: 13px;
          font-weight: 600;
        }

        @media (prefers-reduced-motion: reduce) {
          .gwmc-suds, .gwmc-spray-ring, .fade-in { animation: none !important; }
        }
        @media (max-width: 560px) {
          .gwmc-features { gap: 16px !important; }
          .gwmc-time-grid { grid-template-columns: repeat(2, 1fr) !important; }
          .gwmc-card { padding: 28px 22px 24px !important; }
        }
      `}</style>

      <ToastContainer
  position="top-right"
  autoClose={3000}
  hideProgressBar={false}
  newestOnTop
  closeOnClick
  pauseOnHover
  draggable
  theme="light"
/>

      <Navbar />

      <div
        style={{
          position: "relative",
          minHeight: "100vh",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          padding: readyToBook ? "96px 20px 120px" : "96px 20px 56px",
          transition: "padding 0.3s ease",
        }}
      >
        <CarWashBackdrop />

        <div style={{ position: "relative", zIndex: 1, maxWidth: 1260, width: "100%", margin: "0 auto" }}>
          {/* Hero */}
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            style={{ textAlign: "center", marginBottom: 26 }}
          >
            <div
              style={{
                display: "inline-flex",
                alignItems: "center",
                gap: 6,
                background: "rgba(255,255,255,0.1)",
                border: "1px solid rgba(255,255,255,0.18)",
                padding: "5px 14px",
                borderRadius: 20,
                fontSize: 12.5,
                fontWeight: 600,
                color: "#BFE4FF",
                marginBottom: 16,
                letterSpacing: "0.01em",
                backdropFilter: "blur(6px)",
              }}
            >
              <ShieldCheck size={14} />
              Verified local partners
            </div>
            <h1
              style={{
                fontSize: "clamp(30px, 4.6vw, 48px)",
                fontWeight: 800,
                color: "#ffffff",
                margin: 0,
                lineHeight: 1.12,
                letterSpacing: "-0.02em",
              }}
            >
              Your car, washed&nbsp;
              <span style={{ color: "#4fc3f7" }}>at your doorstep</span>
            </h1>
            <p
              style={{
                fontSize: "clamp(13.5px, 1.1vw, 16px)",
                color: "rgba(255,255,255,0.72)",
                marginTop: 10,
                maxWidth: 460,
                marginLeft: "auto",
                marginRight: "auto",
                lineHeight: 1.5,
              }}
            >
              Enter your postcode, pick a verified shop nearby, and book a slot.
              No driving in, no queueing — the wash comes to you.
            </p>

            <div
              style={{
                display: "flex",
                justifyContent: "center",
                flexWrap: "wrap",
                gap: 8,
                marginTop: 18,
              }}
            >
              {[
                { icon: ShieldCheck, label: "Verified partners only" },
                { icon: Store, label: "Free cancellation" },
                { icon: Wallet, label: "Pay after the wash" },
              ].map(({ icon: Icon, label }) => (
                <div
                  key={label}
                  className="gwmc-trust-chip"
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 6,
                    fontSize: 12,
                    fontWeight: 600,
                    color: "rgba(255,255,255,0.82)",
                    background: "rgba(255,255,255,0.07)",
                    border: "1px solid rgba(255,255,255,0.12)",
                    padding: "6px 12px",
                    borderRadius: 20,
                  }}
                >
                  <Icon size={13} color="#4fc3f7" />
                  {label}
                </div>
              ))}
            </div>
          </motion.div>

          {/* Search Card */}
          <motion.div
            className="gwmc-card"
            layout
            initial={{ opacity: 0, y: 24 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.15 }}
            style={{
              position: "relative",
              background: "#ffffff",
              borderRadius: 30,
              padding: "36px 42px 32px",
              boxShadow: "0 34px 80px rgba(2,12,40,0.42)",
              border: "1px solid rgba(255,255,255,0.6)",
              overflow: "visible",
            }}
          >
            <div
              aria-hidden="true"
              style={{
                position: "absolute",
                inset: 0,
                borderRadius: 30,
                overflow: "hidden",
                pointerEvents: "none",
                zIndex: 0,
              }}
            >
              <div
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  right: 0,
                  height: 6,
                  background: "linear-gradient(90deg, #2563EB 0%, #7C3AED 50%, #0D9488 100%)",
                }}
              />
              <Car
                size={200}
                strokeWidth={1}
                style={{
                  position: "absolute",
                  top: -30,
                  right: -46,
                  color: "#2563EB",
                  opacity: 0.035,
                  transform: "rotate(-14deg)",
                }}
              />
            </div>

            <div style={{ position: "relative", zIndex: 1 }}>
              <WashLane currentStep={autoStation} />

              <motion.div layout style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                {/* ---------------- Station 1 — Location ---------------- */}
                <AnimatePresence mode="wait" initial={false}>
                  {activeStation === 1 ? (
                    <motion.div
                      key="station1-expanded"
                      layout
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22 }}
                      style={{
                        padding: "18px 18px 20px",
                        borderRadius: 20,
                        background: STATIONS[1].tint,
                        border: `1px solid ${STATIONS[1].tintBorder}`,
                      }}
                    >
                      <StationHeader
                        station={1}
                        title="Where should we wash it?"
                        subtitle="Enter a postcode or address to find car wash partners near you."
                      />
                      <div
                        style={{
                          padding: 14,
                          borderRadius: 16,
                          border: "1px solid #E4E8EE",
                          background: "#FFFFFF",
                        }}
                      >
                        <div style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                          <div style={{ flex: 1, minWidth: 0 }}>
                            <AddressAutocomplete
                              value={searchAddress}
                              onChange={setSearchAddress}
                              onAddressSelect={handleAddressSelect}
                              placeholder="e.g. SW1A 1AA or Manchester"
                              showMap={showMap}
                              mapHeight="350px"
                            />
                          </div>
                          <button
                            onClick={handleSearch}
                            disabled={searching}
                            style={{
                              flexShrink: 0,
                              height: 48,
                              padding: "0 18px",
                              background: STATIONS[1].accent,
                              color: "#fff",
                              border: "none",
                              borderRadius: 10,
                              fontSize: 13.5,
                              fontWeight: 600,
                              cursor: searching ? "default" : "pointer",
                              opacity: searching ? 0.85 : 1,
                              transition: "background 0.15s ease",
                              display: "flex",
                              alignItems: "center",
                              gap: 7,
                              whiteSpace: "nowrap",
                              boxShadow: "0 2px 8px rgba(37,99,235,0.28)",
                            }}
                            onMouseEnter={(e) => {
                              if (!searching) e.currentTarget.style.background = STATIONS[1].accentDark;
                            }}
                            onMouseLeave={(e) => {
                              if (!searching) e.currentTarget.style.background = STATIONS[1].accent;
                            }}
                          >
                            {searching ? (
                              <Loader2 size={16} style={{ animation: "spin 1s linear infinite" }} />
                            ) : (
                              <Search size={16} />
                            )}
                            Search
                          </button>
                        </div>
                      </div>
                      {searchError && (
                        <div
                          style={{
                            fontSize: 12.5,
                            color: "#D92D20",
                            marginTop: 8,
                            display: "flex",
                            alignItems: "center",
                            gap: 5,
                          }}
                        >
                          <AlertCircle size={13} /> {searchError}
                        </div>
                      )}
                    </motion.div>
                  ) : (
                    <CollapsedRow
                      key="station1-collapsed"
                      station={1}
                      value={searchAddress || "No address set"}
                      onEdit={() => setManualStation(1)}
                    />
                  )}
                </AnimatePresence>

                {/* Loading state while wash bays are being fetched */}
                {searching && activeStation !== 1 && (
                  <motion.div
                    layout
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="gwmc-loading-row"
                  >
                    <Loader2 size={15} style={{ animation: "spin 1s linear infinite" }} />
                    Finding wash bays near you…
                  </motion.div>
                )}

                {/* ---------------- Station 2 — Wash bay ---------------- */}
                <AnimatePresence mode="wait" initial={false}>
                  {station2Available && activeStation === 2 && (
                    <motion.div
                      key="station2-expanded"
                      layout
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22 }}
                      style={{
                        padding: "18px 18px 20px",
                        borderRadius: 20,
                        background: STATIONS[2].tint,
                        textAlign: "left",
                        border: `1px solid ${STATIONS[2].tintBorder}`,
                      }}
                    >
                      <StationHeader
                        station={2}
                        title="Choose a wash bay"
                        subtitle={`${partners.length} verified partner${partners.length === 1 ? "" : "s"} near you, ranked by distance.`}
                      />
                      <div
                        style={{
                          maxHeight: 300,
                          overflowY: "auto",
                          display: "flex",
                          flexDirection: "column",
                          gap: 9,
                          paddingRight: 4,
                          paddingTop: 2,
                        }}
                      >
                        {partners.map((partner) => (
                          <PartnerCard
                            key={partner._id}
                            partner={partner}
                            onSelect={handlePartnerSelect}
                            isSelected={selectedPartner?._id === partner._id}
                            topRated={partner._id === topRatedId}
                          />
                        ))}
                      </div>
                    </motion.div>
                  )}
                  {station2Available && activeStation !== 2 && selectedPartner && (
                    <CollapsedRow
                      key="station2-collapsed"
                      station={2}
                      value={selectedPartner.businessName}
                      meta={`${selectedPartner.distance} km away`}
                      onEdit={() => setManualStation(2)}
                    />
                  )}
                </AnimatePresence>

                {/* ---------------- Station 3 — Schedule ---------------- */}
                <AnimatePresence mode="wait" initial={false}>
                  {station3Available && activeStation === 3 && (
                    <motion.div
                      key="station3-expanded"
                      layout
                      initial={{ opacity: 0, y: -6 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -6 }}
                      transition={{ duration: 0.22 }}
                      style={{
                        padding: "18px 18px 20px",
                        borderRadius: 20,
                        background: STATIONS[3].tint,
                        textAlign: "left",
                        border: `1px solid ${STATIONS[3].tintBorder}`,
                      }}
                    >
                      <StationHeader
                        station={3}
                        title="Pick a date and time"
                        subtitle={`${selectedPartner.businessName} will come to your location.`}
                      />

                      <label
                        style={{
                          fontSize: 12.5,
                          fontWeight: 600,
                          color: "#0F766E",
                          display: "flex",
                          alignItems: "center",
                          gap: 5,
                          marginBottom: 6,
                        }}
                      >
                        <Calendar size={13} />
                        Date
                      </label>
                      <input
                        className="gwmc-input"
                        type="date"
                        value={bookingDate}
                        onChange={(e) => setBookingDate(e.target.value)}
                        min={getTomorrowDate()}
                        style={{
                          width: "100%",
                          padding: "11px 14px",
                          border: "1.5px solid #CCFBF1",
                          borderRadius: 10,
                          fontSize: 13.5,
                          backgroundColor: "#FFFFFF",
                          outline: "none",
                          transition: "border-color 0.15s ease, background 0.15s ease",
                        }}
                      />

                      <label
                        style={{
                          fontSize: 12.5,
                          fontWeight: 600,
                          color: "#0F766E",
                          display: "flex",
                          alignItems: "center",
                          gap: 5,
                          margin: "16px 0 8px",
                        }}
                      >
                        <Clock size={13} />
                        Time
                      </label>

                      {timeGroups.map((group) => (
                        <div key={group.label} style={{ marginBottom: 12 }}>
                          <span
                            style={{
                              fontSize: 10.5,
                              fontWeight: 700,
                              color: "#5EAAA0",
                              letterSpacing: "0.05em",
                              textTransform: "uppercase",
                            }}
                          >
                            {group.label}
                          </span>
                          <div
                            className="gwmc-time-grid"
                            style={{
                              display: "grid",
                              gridTemplateColumns: "repeat(4, 1fr)",
                              gap: 8,
                              marginTop: 6,
                            }}
                          >
                            {group.slots.map((time) => {
                              const active = bookingTime === time;
                              return (
                                <button
                                  key={time}
                                  type="button"
                                  className="gwmc-time-chip"
                                  onClick={() => setBookingTime(time)}
                                  style={{
                                    padding: "9px 6px",
                                    borderRadius: 9,
                                    border: active ? "1.5px solid #0D9488" : "1.5px solid #CCFBF1",
                                    background: active ? "#0D9488" : "#FFFFFF",
                                    color: active ? "#FFFFFF" : "#344054",
                                    fontSize: 12,
                                    fontWeight: 600,
                                    cursor: "pointer",
                                  }}
                                >
                                  {time}
                                </button>
                              );
                            })}
                          </div>
                        </div>
                      ))}

                      <button
                        onClick={handleBookNow}
                        style={{
                          width: "100%",
                          padding: "14px",
                          marginTop: 6,
                          background: `linear-gradient(135deg, ${STATIONS[3].accent}, ${STATIONS[3].accentDark})`,
                          color: "#fff",
                          border: "none",
                          borderRadius: 12,
                          fontSize: 15,
                          fontWeight: 700,
                          cursor: "pointer",
                          transition: "filter 0.15s ease, transform 0.1s ease",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          gap: 8,
                          boxShadow: "0 8px 20px rgba(13,148,136,0.32)",
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.filter = "brightness(1.08)")}
                        onMouseLeave={(e) => (e.currentTarget.style.filter = "brightness(1)")}
                      >
                        <Car size={17} />
                        Book now
                        <ArrowRight size={16} />
                      </button>
                    </motion.div>
                  )}
                  {station3Available && activeStation !== 3 && bookingDate && bookingTime && (
                    <CollapsedRow
                      key="station3-collapsed"
                      station={3}
                      value={bookingDate}
                      meta={bookingTime}
                      onEdit={() => setManualStation(3)}
                    />
                  )}
                </AnimatePresence>
              </motion.div>

              {/* Features */}
              <div
                className="gwmc-features"
                style={{
                  display: "flex",
                  justifyContent: "center",
                  gap: 22,
                  marginTop: 22,
                  paddingTop: 20,
                  borderTop: "1px solid #EEF1F5",
                  flexWrap: "wrap",
                }}
              >
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, color: "#667085" }}>
                  <Sparkles size={15} color="#2563EB" />
                  AI-powered matching
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, color: "#667085" }}>
                  <Star size={15} color="#F59E0B" />
                  4.9 average rating
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 12.5, color: "#667085" }}>
                  <Clock size={15} color="#0D9488" />
                  Quick service
                </div>
              </div>
            </div>
          </motion.div>

          <p
            style={{
              textAlign: "center",
              color: "rgba(255,255,255,0.5)",
              fontSize: 12.5,
              marginTop: 22,
            }}
          >
            © 2026 Washora • Smart car wash at your doorstep
          </p>
        </div>
      </div>

      {/* Sticky booking summary bar — appears once every station is complete */}
      <AnimatePresence>
        {readyToBook && (
          <motion.div
            initial={{ opacity: 0, y: 20, x: "-50%" }}
            animate={{ opacity: 1, y: 0, x: "-50%" }}
            exit={{ opacity: 0, y: 20, x: "-50%" }}
            transition={{ duration: 0.3 }}
            style={{
              position: "fixed",
              bottom: 20,
              left: "50%",
              zIndex: 50,
              width: "min(560px, calc(100% - 32px))",
              background: "#0B1E3D",
              border: "1px solid rgba(255,255,255,0.12)",
              borderRadius: 18,
              padding: "14px 16px 14px 20px",
              display: "flex",
              alignItems: "center",
              justifyContent: "space-between",
              gap: 14,
              boxShadow: "0 20px 50px rgba(2,12,40,0.55)",
            }}
          >
            <div style={{ minWidth: 0 }}>
              <div
                style={{
                  fontSize: 13,
                  fontWeight: 700,
                  color: "#fff",
                  whiteSpace: "nowrap",
                  overflow: "hidden",
                  textOverflow: "ellipsis",
                }}
              >
                {selectedPartner.businessName}
              </div>
              <div style={{ fontSize: 11.5, color: "#8FB3E0" }}>
                {bookingDate} • {bookingTime}
              </div>
            </div>
            <button
              onClick={handleBookNow}
              style={{
                flexShrink: 0,
                background: "linear-gradient(135deg, #4fc3f7, #0D9488)",
                color: "#fff",
                border: "none",
                borderRadius: 12,
                padding: "11px 18px",
                fontSize: 13.5,
                fontWeight: 700,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 6,
                whiteSpace: "nowrap",
              }}
            >
              Book now
              <ArrowRight size={15} />
            </button>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default Home;