import React, { useState, useEffect, useContext } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import api from "../../services/api";
import {
  Mail,
  Lock,
  Eye,
  EyeOff,
  CheckCircle,
  X,
  Sparkles,
  Shield,
  Home,
  Award,
  Loader2,
  LogIn,
  Clock,
  AlertCircle,
  Key,
  Send,
  Smartphone,
} from "lucide-react";
import { FcGoogle } from "react-icons/fc";
import { AuthContext } from "../../context/AuthContext";

const Login = ({ isOpen, onClose, onSwitchToRegister }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const {
    login,
    updateUser,
    isAuthenticated,
    user
  } = useContext(AuthContext);
  
  const [formData, setFormData] = useState({
    email: "",
    rememberMe: false,
  });

  const API_URL = import.meta.env.VITE_API_URL;

  const [otp, setOtp] = useState('');
  const [otpSent, setOtpSent] = useState(false);
  const [otpTimer, setOtpTimer] = useState(0);
  const [otpLoading, setOtpLoading] = useState(false);
  const [otpError, setOtpError] = useState('');
  const [otpSuccess, setOtpSuccess] = useState('');

  const [errors, setErrors] = useState({});
  const [isLoading, setIsLoading] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");
  const [partnerStatus, setPartnerStatus] = useState(null);

  // ✅ OTP Timer
  useEffect(() => {
    let interval;
    if (otpTimer > 0) {
      interval = setInterval(() => {
        setOtpTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [otpTimer]);

  // ✅ Check partner status after login
  useEffect(() => {
    if (isAuthenticated && user?.role === 'partner') {
      checkPartnerStatus();
    }
  }, [isAuthenticated, user]);

  const checkPartnerStatus = async () => {
    try {
      const response = await api.get('/api/partner/status', {
        withCredentials: true,
        headers: {
          'Content-Type': 'application/json'
        }
      });
      const data = response.data;
      if (data.success) {
        setPartnerStatus(data.data);
      }
    } catch (error) {
      console.error('Error checking partner status:', error);
    }
  };

  // ✅ Handle authentication success with pending booking
  useEffect(() => {
    if (!isAuthenticated || !isOpen || !user) return;

    const pendingBooking = sessionStorage.getItem('pendingBookingData');
    
    if (pendingBooking) {
      try {
        const bookingData = JSON.parse(pendingBooking);
        sessionStorage.removeItem('pendingBookingData');
        onClose();
        navigate('/booking', { 
          state: bookingData,
          replace: true 
        });
        return;
      } catch (e) {
        console.error('Error parsing pending booking:', e);
      }
    }

    onClose();
    
    if (user.role === "admin") {
      navigate("/admin/dashboard", { replace: true });
    } else if (user.role === "partner") {
      if (!partnerStatus) return;
      if (partnerStatus.status === "approved") {
        navigate("/partner/dashboard", { replace: true });
      } else if (partnerStatus.status === "pending") {
        setSubmitError("⏳ Your partner application is pending approval.");
      } else {
        navigate("/dashboard", { replace: true });
      }
    } else {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, user, partnerStatus, isOpen, navigate, onClose]);

  // Animation variants
  const modalVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 20 },
    visible: { opacity: 1, scale: 1, y: 0 },
    exit: { opacity: 0, scale: 0.95, y: 20 },
  };

  const overlayVariants = {
    hidden: { opacity: 0 },
    visible: { opacity: 1 },
    exit: { opacity: 0 },
  };

  const inputVariants = {
    focus: { scale: 1.02, transition: { duration: 0.2 } },
    blur: { scale: 1, transition: { duration: 0.2 } },
  };

  // Validation
  const validateForm = () => {
    const newErrors = {};

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleGoogleLogin = () => {
    const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
    window.location.href = `${API_URL}/api/auth/google`;
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    const val = type === "checkbox" ? checked : value;

    setFormData((prev) => ({
      ...prev,
      [name]: val,
    }));

    if (errors[name]) {
      setErrors((prev) => ({
        ...prev,
        [name]: "",
      }));
    }

    if (submitError) setSubmitError("");
    if (otpError) setOtpError('');
    if (otpSuccess) setOtpSuccess('');
  };

  const handleOtpChange = (e) => {
    const value = e.target.value.replace(/\D/g, '');
    if (value.length <= 6) {
      setOtp(value);
    }
    if (otpError) setOtpError('');
    if (otpSuccess) setOtpSuccess('');
  };

const handleSendOTP = async () => {
  if (!formData.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
    setOtpError('Please enter a valid email address');
    return;
  }

  setOtpLoading(true);
  setOtpError('');
  setOtpSuccess('');

  try {
    const API_URL = import.meta.env.VITE_API_URL;

    const response = await api.post(`${API_URL}/api/auth/send-otp`, {
      email: formData.email.trim()
    });

    if (response.data.success) {
      setOtpSent(true);
      setOtpTimer(60);
      setOtpSuccess('OTP sent successfully! Check your email.');

      if (response.data.devOtp) {
        setOtp(response.data.devOtp);
        console.log('📱 Dev OTP:', response.data.devOtp);
      }
    } else {
      setOtpError(response.data.message || 'Failed to send OTP');
    }
  } catch (error) {
    console.error('Send OTP error:', error);
    setOtpError(
      error.response?.data?.message || 'Failed to send OTP. Please try again.'
    );
  } finally {
    setOtpLoading(false);
  }
};

  const handleVerifyOTP = async () => {
    if (!otp || otp.length !== 6) {
      setOtpError("Please enter a valid 6-digit OTP");
      return;
    }

    setOtpLoading(true);
    setOtpError("");
    setOtpSuccess("");

    try {
    const response = await api.post(`${API_URL}/api/auth/verify-otp`, {
  email: formData.email.trim(),
  otp: otp,
});
      if (response.data.success) {
        setSuccessMessage("Login Successful! Welcome back 👋");
        setOtpSuccess("Login successful!");

        const token = response.data.data.token;
        const refreshToken = response.data.data.refreshToken;
        const userData = response.data.data.user;

        sessionStorage.setItem("authToken", token);
        sessionStorage.setItem("refreshToken", refreshToken);
        sessionStorage.setItem("user", JSON.stringify(userData));
        sessionStorage.setItem("userRole", userData.role);

        api.defaults.headers.common[
          "Authorization"
        ] = `Bearer ${token}`;

        updateUser(userData);

        setTimeout(() => {
          setSuccessMessage("");
          setIsLoading(false);
          onClose();

          const pendingBooking = sessionStorage.getItem('pendingBookingData');
          if (pendingBooking) {
            try {
              const bookingData = JSON.parse(pendingBooking);
              sessionStorage.removeItem('pendingBookingData');
              navigate('/booking', { 
                state: bookingData,
                replace: true 
              });
            } catch (e) {
              console.error('Error parsing pending booking:', e);
              navigate("/dashboard", { replace: true });
            }
          } else if (userData.role === "admin") {
            navigate("/admin/dashboard", { replace: true });
          } else if (userData.role === "partner") {
            navigate("/partner/dashboard", { replace: true });
          } else {
            navigate("/dashboard", { replace: true });
          }
        }, 1000);

      } else {
        setOtpError(response.data.message || "Invalid OTP");
      }

    } catch (error) {
      console.error("Verify OTP error:", error);
      setOtpError(
        error.response?.data?.message || "Failed to verify OTP"
      );
    } finally {
      setOtpLoading(false);
    }
  };

  const handleResendOTP = async () => {
    setOtpLoading(true);
    setOtpError('');
    setOtpSuccess('');

    try {
      const response = await api.post(`${API_URL}/api/auth/resend-otp`, {
  email: formData.email.trim()
});

      if (response.data.success) {
        setOtpTimer(60);
        setOtpSuccess('OTP resent successfully!');
        if (response.data.devOtp) {
          setOtp(response.data.devOtp);
        }
      } else {
        setOtpError(response.data.message || 'Failed to resend OTP');
      }
    } catch (error) {
      console.error('Resend OTP error:', error);
      setOtpError(error.response?.data?.message || 'Failed to resend OTP');
    } finally {
      setOtpLoading(false);
    }
  };

  // ✅ Handle submit - Only OTP
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    if (!otpSent) {
      await handleSendOTP();
    } else {
      await handleVerifyOTP();
    }
  };

  // Close on Escape key
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === "Escape" && isOpen) {
        onClose();
      }
    };
    document.addEventListener("keydown", handleEsc);
    return () => document.removeEventListener("keydown", handleEsc);
  }, [isOpen, onClose]);

  // Prevent scroll when modal is open
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "unset";
    }
    return () => {
      document.body.style.overflow = "unset";
    };
  }, [isOpen]);

  // Add keyframes for floating animation
  useEffect(() => {
    if (isOpen) {
      const style = document.createElement("style");
      style.textContent = `
        @keyframes float {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-10px); }
        }
      `;
      document.head.appendChild(style);
      return () => {
        document.head.removeChild(style);
      };
    }
  }, [isOpen]);

  const styles = {
    overlay: {
      position: "fixed",
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: "rgba(15, 23, 42, 0.7)",
      backdropFilter: "blur(8px)",
      zIndex: 1000,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      padding: "20px",
      overflowY: "auto",
    },
    modal: {
      backgroundColor: "#ffffff",
      borderRadius: "32px",
      maxWidth: "1200px",
      width: "100%",
      maxHeight: "90vh",
      overflowY: "auto",
      boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.25)",
      position: "relative",
      textAlign: "left",
    },
    closeBtn: {
      position: "absolute",
      top: "20px",
      right: "20px",
      width: "40px",
      height: "40px",
      borderRadius: "50%",
      border: "none",
      backgroundColor: "#f1f5f9",
      color: "#475569",
      cursor: "pointer",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      transition: "all 0.2s",
      zIndex: 10,
    },
    container: {
      display: "grid",
      gridTemplateColumns: "1fr 1fr",
      minHeight: "600px",
    },
    leftSection: {
      background: "linear-gradient(135deg, #2563EB 0%, #06B6D4 100%)",
      padding: "48px",
      borderRadius: "32px 0 0 32px",
      display: "flex",
      flexDirection: "column",
      justifyContent: "center",
      color: "#ffffff",
      position: "relative",
      overflow: "hidden",
    },
    illustrationContainer: {
      position: "relative",
      marginBottom: "40px",
      display: "flex",
      justifyContent: "center",
    },
    illustration: {
      width: "100%",
      maxWidth: "400px",
      height: "auto",
    },
    floatingIcon1: {
      position: "absolute",
      top: "10%",
      right: "10%",
      animation: "float 3s ease-in-out infinite",
    },
    floatingIcon2: {
      position: "absolute",
      bottom: "20%",
      left: "5%",
      animation: "float 4s ease-in-out infinite 1s",
    },
    heading: {
      fontSize: "32px",
      fontWeight: "700",
      lineHeight: "1.2",
      marginBottom: "16px",
    },
    description: {
      fontSize: "16px",
      opacity: 0.9,
      lineHeight: "1.6",
      marginBottom: "32px",
    },
    featureGrid: {
      display: "grid",
      gap: "16px",
    },
    featureCard: {
      display: "flex",
      alignItems: "center",
      gap: "12px",
      padding: "12px 16px",
      backgroundColor: "rgba(255, 255, 255, 0.1)",
      borderRadius: "12px",
      backdropFilter: "blur(10px)",
      border: "1px solid rgba(255, 255, 255, 0.2)",
    },
    rightSection: {
      padding: "48px",
      borderRadius: "0 32px 32px 0",
      backgroundColor: "#ffffff",
    },
    formHeader: {
      marginBottom: "24px",
    },
    formTitle: {
      fontSize: "28px",
      fontWeight: "700",
      color: "#0F172A",
      marginBottom: "4px",
    },
    formSubtitle: {
      fontSize: "14px",
      color: "#64748B",
    },
    formGroup: {
      marginBottom: "16px",
    },
    label: {
      display: "block",
      fontSize: "14px",
      fontWeight: "500",
      color: "#0F172A",
      marginBottom: "4px",
    },
    inputWrapper: {
      position: "relative",
      display: "flex",
      alignItems: "center",
    },
    inputIcon: {
      position: "absolute",
      left: "14px",
      color: "#94A3B8",
      pointerEvents: "none",
    },
    input: {
      width: "100%",
      padding: "10px 44px",
      border: "2px solid #E2E8F0",
      borderRadius: "10px",
      fontSize: "14px",
      transition: "all 0.2s",
      backgroundColor: "#F8FAFC",
      color: "#0F172A",
      outline: "none",
    },
    inputError: {
      borderColor: "#EF4444",
    },
    errorText: {
      fontSize: "12px",
      color: "#EF4444",
      marginTop: "4px",
    },
    checkboxGroup: {
      display: "flex",
      alignItems: "center",
      marginTop: "4px",
    },
    checkboxWrapper: {
      display: "flex",
      alignItems: "center",
      gap: "8px",
    },
    checkbox: {
      width: "18px",
      height: "18px",
      cursor: "pointer",
    },
    checkboxLabel: {
      fontSize: "14px",
      color: "#475569",
      cursor: "pointer",
    },
    submitBtn: {
      width: "100%",
      padding: "12px",
      background: "linear-gradient(135deg, #2563EB 0%, #06B6D4 100%)",
      color: "#ffffff",
      border: "none",
      borderRadius: "10px",
      fontSize: "16px",
      fontWeight: "600",
      cursor: "pointer",
      transition: "all 0.3s",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
      marginTop: "4px",
    },
    googleBtn: {
      width: "100%",
      padding: "12px",
      backgroundColor: "#ffffff",
      color: "#0F172A",
      border: "2px solid #E2E8F0",
      borderRadius: "10px",
      fontSize: "16px",
      fontWeight: "500",
      cursor: "pointer",
      transition: "all 0.3s",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
      marginTop: "12px",
    },
    divider: {
      display: "flex",
      alignItems: "center",
      gap: "16px",
      margin: "16px 0",
    },
    dividerLine: {
      flex: 1,
      height: "1px",
      backgroundColor: "#E2E8F0",
    },
    dividerText: {
      fontSize: "14px",
      color: "#94A3B8",
    },
    footerText: {
      textAlign: "center",
      marginTop: "16px",
      fontSize: "14px",
      color: "#64748B",
    },
    registerLink: {
      color: "#2563EB",
      fontWeight: "600",
      textDecoration: "none",
      cursor: "pointer",
      transition: "color 0.2s",
    },
    successToast: {
      position: "fixed",
      top: "20px",
      right: "20px",
      backgroundColor: "#10B981",
      color: "#ffffff",
      padding: "16px 24px",
      borderRadius: "12px",
      boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
      display: "flex",
      alignItems: "center",
      gap: "12px",
      zIndex: 2000,
    },
    submitError: {
      backgroundColor: "#FEF2F2",
      border: "1px solid #FCA5A5",
      color: "#DC2626",
      padding: "10px 14px",
      borderRadius: "8px",
      fontSize: "13px",
      marginBottom: "12px",
    },
    pendingMessage: {
      backgroundColor: "#FEF3C7",
      border: "1px solid #FCD34D",
      color: "#92400E",
      padding: "10px 14px",
      borderRadius: "8px",
      fontSize: "13px",
      marginBottom: "12px",
      display: "flex",
      alignItems: "center",
      gap: "8px",
    },
    otpContainer: {
      display: "flex",
      gap: "8px",
      alignItems: "center",
      marginTop: "4px",
    },
    otpInput: {
      flex: 1,
      padding: "10px 14px",
      border: "2px solid #E2E8F0",
      borderRadius: "10px",
      fontSize: "20px",
      fontWeight: "600",
      textAlign: "center",
      letterSpacing: "8px",
      backgroundColor: "#F8FAFC",
      outline: "none",
      transition: "all 0.2s",
      color: "#0F172A",
      fontFamily: "monospace",
    },
    otpBtn: {
      padding: "10px 20px",
      backgroundColor: "#2563EB",
      color: "#ffffff",
      border: "none",
      borderRadius: "10px",
      fontSize: "14px",
      fontWeight: "500",
      cursor: "pointer",
      transition: "all 0.2s",
      display: "flex",
      alignItems: "center",
      gap: "6px",
      whiteSpace: "nowrap",
    },
    otpBtnDisabled: {
      opacity: 0.5,
      cursor: "not-allowed",
    },
    otpTimerText: {
      fontSize: "13px",
      color: "#64748B",
      textAlign: "center",
      marginTop: "6px",
    },
    otpSuccessText: {
      color: "#059669",
      fontSize: "13px",
      marginTop: "4px",
      display: "flex",
      alignItems: "center",
      gap: "4px",
    },
    otpErrorText: {
      color: "#DC2626",
      fontSize: "13px",
      marginTop: "4px",
      display: "flex",
      alignItems: "center",
      gap: "4px",
    },
    switchLink: {
      fontSize: "13px",
      color: "#2563EB",
      cursor: "pointer",
      textDecoration: "none",
      fontWeight: "500",
      display: "inline-flex",
      alignItems: "center",
      gap: "4px",
      transition: "color 0.2s",
      marginTop: "8px",
    },
    otpHeader: {
      display: "flex",
      alignItems: "center",
      gap: "8px",
      marginBottom: "16px",
      padding: "10px 14px",
      backgroundColor: "#EFF6FF",
      borderRadius: "10px",
      border: "1px solid #DBEAFE",
    },
    otpHeaderText: {
      fontSize: "13px",
      color: "#1E40AF",
      fontWeight: "500",
    },
  };

  if (!isOpen) return null;

  return (
    <>
      <AnimatePresence>
        <motion.div
          style={styles.overlay}
          variants={overlayVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          onClick={onClose}
        >
          <motion.div
            style={styles.modal}
            variants={modalVariants}
            initial="hidden"
            animate="visible"
            exit="exit"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              style={styles.closeBtn}
              onClick={onClose}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#E2E8F0";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#f1f5f9";
              }}
            >
              <X size={20} />
            </button>

            <div style={styles.container}>
              {/* Left Section */}
              <div style={styles.leftSection}>
                <motion.div
                  style={styles.illustrationContainer}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2 }}
                >
                  <div style={styles.illustration}>
                    <svg viewBox="0 0 400 300" fill="none">
                      <rect
                        x="80"
                        y="160"
                        width="240"
                        height="80"
                        rx="20"
                        fill="white"
                        opacity="0.9"
                      />
                      <rect
                        x="100"
                        y="140"
                        width="200"
                        height="30"
                        rx="8"
                        fill="white"
                        opacity="0.9"
                      />
                      <rect
                        x="110"
                        y="145"
                        width="40"
                        height="25"
                        rx="4"
                        fill="#2563EB"
                        opacity="0.6"
                      />
                      <rect
                        x="250"
                        y="145"
                        width="40"
                        height="25"
                        rx="4"
                        fill="#2563EB"
                        opacity="0.6"
                      />
                      <rect
                        x="180"
                        y="145"
                        width="50"
                        height="25"
                        rx="4"
                        fill="#2563EB"
                        opacity="0.6"
                      />
                      <circle cx="130" cy="240" r="30" fill="#1E293B" />
                      <circle cx="130" cy="240" r="15" fill="#94A3B8" />
                      <circle cx="270" cy="240" r="30" fill="#1E293B" />
                      <circle cx="270" cy="240" r="15" fill="#94A3B8" />
                      <circle cx="200" cy="120" r="4" fill="#06B6D4" opacity="0.6" />
                      <circle cx="220" cy="110" r="3" fill="#06B6D4" opacity="0.6" />
                      <circle cx="180" cy="115" r="3" fill="#06B6D4" opacity="0.6" />
                      <circle cx="210" cy="130" r="2" fill="#06B6D4" opacity="0.6" />
                      <circle cx="160" cy="135" r="8" fill="white" opacity="0.3" />
                      <circle cx="240" cy="132" r="10" fill="white" opacity="0.3" />
                      <circle cx="280" cy="138" r="6" fill="white" opacity="0.3" />
                      <text
                        x="200"
                        y="100"
                        textAnchor="middle"
                        fill="white"
                        fontSize="20"
                        fontWeight="bold"
                        opacity="0.8"
                      >
                        Welcome Back!
                      </text>
                    </svg>
                  </div>
                  <div style={styles.floatingIcon1}>
                    <Sparkles size={32} color="#FCD34D" opacity={0.8} />
                  </div>
                  <div style={styles.floatingIcon2}>
                    <Shield size={28} color="#34D399" opacity={0.8} />
                  </div>
                </motion.div>

                <motion.div
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <h2 style={styles.heading}>Welcome Back to Washora</h2>
                  <p style={styles.description}>
                    Login to book your doorstep car wash and track your orders.
                  </p>
                </motion.div>

                <motion.div
                  style={styles.featureGrid}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.4 }}
                >
                  <div style={styles.featureCard}>
                    <Award size={20} color="#FCD34D" />
                    <span>Verified Car Wash Partners</span>
                  </div>
                  <div style={styles.featureCard}>
                    <Home size={20} color="#FCD34D" />
                    <span>Doorstep Service</span>
                  </div>
                  <div style={styles.featureCard}>
                    <CheckCircle size={20} color="#FCD34D" />
                    <span>AI Quality Inspection</span>
                  </div>
                </motion.div>
              </div>

              {/* Right Section */}
              <div style={styles.rightSection}>
                <motion.div
                  style={styles.formHeader}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 }}
                >
                  <h3 style={styles.formTitle}>Login with OTP</h3>
                  <p style={styles.formSubtitle}>
                    Get a one-time password sent to your email
                  </p>
                </motion.div>

                {/* OTP Info Banner */}
                <div style={styles.otpHeader}>
                  <Smartphone size={16} color="#2563EB" />
                  <span style={styles.otpHeaderText}>
                    Secure login with one-time password
                  </span>
                </div>

                {submitError && (
                  <motion.div
                    style={submitError.includes('pending') ? styles.pendingMessage : styles.submitError}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    {submitError.includes('pending') ? <Clock size={18} /> : <AlertCircle size={18} />}
                    <span>{submitError}</span>
                  </motion.div>
                )}

                <form onSubmit={handleSubmit}>
                  {/* Email Field */}
                  <motion.div
                    style={styles.formGroup}
                    variants={inputVariants}
                    whileFocus="focus"
                  >
                    <label style={styles.label}>Email Address</label>
                    <div style={styles.inputWrapper}>
                      <Mail size={18} style={styles.inputIcon} />
                      <input
                        type="email"
                        name="email"
                        value={formData.email}
                        onChange={handleChange}
                        style={{
                          ...styles.input,
                          ...(errors.email ? styles.inputError : {}),
                        }}
                        placeholder="john@example.com"
                        autoComplete="email"
                        disabled={otpSent}
                      />
                    </div>
                    {errors.email && (
                      <span style={styles.errorText}>{errors.email}</span>
                    )}
                  </motion.div>

                  {/* OTP Login Section */}
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    {!otpSent ? (
                      <button
                        type="button"
                        style={{
                          ...styles.otpBtn,
                          width: '100%',
                          justifyContent: 'center',
                          marginTop: '4px',
                          padding: '14px',
                          fontSize: '16px',
                        }}
                        onClick={handleSendOTP}
                        disabled={otpLoading || !formData.email.trim()}
                      >
                        {otpLoading ? (
                          <Loader2 size={20} className="spinner" />
                        ) : (
                          <Send size={20} />
                        )}
                        Send OTP
                      </button>
                    ) : (
                      <>
                        <div style={styles.otpContainer}>
                          <input
                            type="text"
                            value={otp}
                            onChange={handleOtpChange}
                            style={styles.otpInput}
                            placeholder="------"
                            maxLength="6"
                            autoFocus
                          />
                          <button
                            type="button"
                            style={{
                              ...styles.otpBtn,
                              ...(otpLoading ? styles.otpBtnDisabled : {}),
                              padding: '10px 24px',
                            }}
                            onClick={handleVerifyOTP}
                            disabled={otpLoading || otp.length !== 6}
                          >
                            {otpLoading ? (
                              <Loader2 size={18} className="spinner" />
                            ) : (
                              <CheckCircle size={18} />
                            )}
                            Verify
                          </button>
                        </div>

                        <div style={styles.otpTimerText}>
                          {otpTimer > 0 ? (
                            `Resend OTP in ${otpTimer}s`
                          ) : (
                            <button
                              type="button"
                              style={{
                                color: '#2563EB',
                                background: 'none',
                                border: 'none',
                                cursor: 'pointer',
                                fontSize: '13px',
                                fontWeight: '500',
                                textDecoration: 'underline',
                              }}
                              onClick={handleResendOTP}
                              disabled={otpLoading}
                            >
                              Resend OTP
                            </button>
                          )}
                        </div>

                        {otpError && (
                          <div style={styles.otpErrorText}>
                            <AlertCircle size={14} />
                            {otpError}
                          </div>
                        )}

                        {otpSuccess && (
                          <div style={styles.otpSuccessText}>
                            <CheckCircle size={14} />
                            {otpSuccess}
                          </div>
                        )}

                        <button
                          type="button"
                          style={styles.switchLink}
                          onClick={() => {
                            setOtpSent(false);
                            setOtp('');
                            setOtpError('');
                            setOtpSuccess('');
                            setOtpTimer(0);
                          }}
                        >
                          <X size={14} />
                          Cancel
                        </button>
                      </>
                    )}
                  </motion.div>

                  <div style={styles.checkboxGroup}>
                    <div style={styles.checkboxWrapper}>
                      <input
                        type="checkbox"
                        name="rememberMe"
                        checked={formData.rememberMe}
                        onChange={handleChange}
                        style={styles.checkbox}
                      />
                      <label style={styles.checkboxLabel}>Remember me</label>
                    </div>
                  </div>

                  <div style={styles.divider}>
                    <div style={styles.dividerLine} />
                    <span style={styles.dividerText}>or continue with</span>
                    <div style={styles.dividerLine} />
                  </div>

                  <motion.button
                    type="button"
                    style={styles.googleBtn}
                    whileHover={{
                      backgroundColor: "#F8FAFC",
                      borderColor: "#2563EB",
                    }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleGoogleLogin}
                  >
                    <FcGoogle size={20} />
                    Continue with Google
                  </motion.button>

                  {/* <div style={styles.footerText}>
                    Don't have an account?{" "}
                    <span
                      style={styles.registerLink}
                      onClick={() => {
                        onClose();
                        if (onSwitchToRegister) {
                          onSwitchToRegister();
                        }
                      }}
                    >
                      Register
                    </span>
                  </div> */}
                </form>
              </div>
            </div>
          </motion.div>
        </motion.div>
      </AnimatePresence>

      {/* Success Toast */}
      {successMessage && (
        <motion.div
          style={styles.successToast}
          initial={{ opacity: 0, x: 100 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: 100 }}
        >
          <CheckCircle size={24} />
          <span>{successMessage}</span>
        </motion.div>
      )}

      <style>
        {`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          .spinner {
            animation: spin 1s linear infinite;
          }
        `}
      </style>
    </>
  );
};

export default Login;