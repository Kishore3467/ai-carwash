import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import api from "../../services/api";
import {
  User,
  Mail,
  Phone,
  Lock,
  Eye,
  EyeOff,
  CheckCircle,
  X,
  Car,
  Sparkles,
  Shield,
  Home,
  Award,
  Loader2,
} from "lucide-react";
import { FcGoogle } from "react-icons/fc";

const Register = ({ 
  isOpen, 
  onClose, 
  onSwitchToLogin,  // ✅ NEW: Switch to login modal
  onRegisterSuccess // ✅ NEW: Callback on successful registration
}) => {
  const navigate = useNavigate();
  const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
  
  const [formData, setFormData] = useState({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    password: "",
    confirmPassword: "",
    terms: false,
  });

  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [passwordStrength, setPasswordStrength] = useState(0);
  const [submitError, setSubmitError] = useState("");
  const [successMessage, setSuccessMessage] = useState("");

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

  // Password strength checker
  const checkPasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength++;
    if (password.match(/[a-z]+/)) strength++;
    if (password.match(/[A-Z]+/)) strength++;
    if (password.match(/[0-9]+/)) strength++;
    if (password.match(/[$@#&!]+/)) strength++;
    setPasswordStrength(strength);
    return strength;
  };

  // Validation
  const validateForm = () => {
    const newErrors = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = "First name is required";
    } else if (formData.firstName.length < 2) {
      newErrors.firstName = "First name must be at least 2 characters";
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = "Last name is required";
    } else if (formData.lastName.length < 2) {
      newErrors.lastName = "Last name must be at least 2 characters";
    }

    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Please enter a valid email address";
    }

    if (!formData.phone.trim()) {
      newErrors.phone = "Phone number is required";
    } else if (!/^[0-9]{10}$/.test(formData.phone.replace(/\s/g, ""))) {
      newErrors.phone = "Please enter a valid 10-digit phone number";
    }

    if (!formData.password) {
      newErrors.password = "Password is required";
    } else if (formData.password.length < 8) {
      newErrors.password = "Password must be at least 8 characters";
    } else if (passwordStrength < 3) {
      newErrors.password = "Password is too weak";
    }

    if (!formData.confirmPassword) {
      newErrors.confirmPassword = "Please confirm your password";
    } else if (formData.confirmPassword !== formData.password) {
      newErrors.confirmPassword = "Passwords do not match";
    }

    if (!formData.terms) {
      newErrors.terms = "You must agree to the Terms & Conditions";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  // Handle input changes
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

    if (name === "password") {
      checkPasswordStrength(value);
    }

    if (submitError) setSubmitError("");
  };


  const handleGoogleLogin = () => {
  window.location.href = `${API_URL}/api/auth/google`;
};

  // ✅ Handle submit - Updated to use relative URL
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    setIsLoading(true);
    setSubmitError("");

    try {
      const response = await api.post(
        `${API_URL}/api/auth/register`,
        {
          firstName: formData.firstName,
          lastName: formData.lastName,
          email: formData.email,
          phone: formData.phone,
          password: formData.password,
        },
        {
          withCredentials: true,
        }
      );

      if (response.data.success) {
        setSuccessMessage("Registration Successful! 🎉");
        setIsLoading(false);

        setFormData({
          firstName: "",
          lastName: "",
          email: "",
          phone: "",
          password: "",
          confirmPassword: "",
          terms: false,
        });
        setPasswordStrength(0);

        // ✅ Call onRegisterSuccess if provided
        setTimeout(() => {
          setSuccessMessage("");
          onClose();
          
          if (onRegisterSuccess) {
            onRegisterSuccess();
          } else {
            // Fallback: Navigate to login
            navigate("/login");
          }
        }, 1500);
      }
    } catch (error) {
      setIsLoading(false);
      console.error('Registration error:', error);
      
      if (error.response && error.response.data) {
        setSubmitError(
          error.response.data.message || "Registration failed. Please try again."
        );
      } else if (error.request) {
        setSubmitError("Network error. Please check your connection.");
      } else {
        setSubmitError("An unexpected error occurred. Please try again.");
      }
    }
  };

  // ✅ Handle switch to login
  const handleSwitchToLogin = () => {
    onClose();
    if (onSwitchToLogin) {
      onSwitchToLogin();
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

  // Styles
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
      marginBottom: "32px",
    },
    formTitle: {
      fontSize: "28px",
      fontWeight: "700",
      color: "#0F172A",
      marginBottom: "8px",
    },
    formSubtitle: {
      fontSize: "14px",
      color: "#64748B",
    },
    formGroup: {
      marginBottom: "20px",
    },
    label: {
      display: "block",
      fontSize: "14px",
      fontWeight: "500",
      color: "#0F172A",
      marginBottom: "6px",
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
      padding: "12px 44px",
      border: "2px solid #E2E8F0",
      borderRadius: "12px",
      fontSize: "14px",
      transition: "all 0.2s",
      backgroundColor: "#F8FAFC",
      color: "#0F172A",
      outline: "none",
    },
    inputError: {
      borderColor: "#EF4444",
    },
    passwordToggle: {
      position: "absolute",
      right: "14px",
      background: "none",
      border: "none",
      color: "#94A3B8",
      cursor: "pointer",
    },
    errorText: {
      fontSize: "12px",
      color: "#EF4444",
      marginTop: "4px",
    },
    passwordStrength: {
      marginTop: "6px",
      display: "flex",
      gap: "6px",
    },
    strengthBar: {
      flex: 1,
      height: "4px",
      borderRadius: "4px",
      backgroundColor: "#E2E8F0",
      transition: "background-color 0.3s",
    },
    strengthText: {
      fontSize: "12px",
      color: "#64748B",
      marginTop: "4px",
    },
    checkboxGroup: {
      display: "flex",
      alignItems: "flex-start",
      gap: "10px",
      marginTop: "4px",
    },
    checkbox: {
      marginTop: "2px",
      width: "18px",
      height: "18px",
      cursor: "pointer",
    },
    checkboxLabel: {
      fontSize: "14px",
      color: "#475569",
    },
    submitBtn: {
      width: "100%",
      padding: "14px",
      background: "linear-gradient(135deg, #2563EB 0%, #06B6D4 100%)",
      color: "#ffffff",
      border: "none",
      borderRadius: "12px",
      fontSize: "16px",
      fontWeight: "600",
      cursor: "pointer",
      transition: "all 0.3s",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
      marginTop: "8px",
    },
    googleBtn: {
      width: "100%",
      padding: "14px",
      backgroundColor: "#ffffff",
      color: "#0F172A",
      border: "2px solid #E2E8F0",
      borderRadius: "12px",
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
      margin: "20px 0",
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
      marginTop: "20px",
      fontSize: "14px",
      color: "#64748B",
    },
    loginLink: {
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
      padding: "12px",
      borderRadius: "8px",
      fontSize: "14px",
      marginBottom: "16px",
    },
  };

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
                  <h2 style={styles.heading}>
                    Get Your Car Washed Without Leaving Home
                  </h2>
                  <p style={styles.description}>
                    Book trusted nearby car wash professionals in just a few clicks.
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
                  <h3 style={styles.formTitle}>Create Your Customer Account</h3>
                  <p style={styles.formSubtitle}>
                    Join Washora and book your first doorstep car wash today.
                  </p>
                </motion.div>

                {submitError && (
                  <motion.div
                    style={styles.submitError}
                    initial={{ opacity: 0, y: -10 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    {submitError}
                  </motion.div>
                )}

                <form onSubmit={handleSubmit}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                    <motion.div
                      style={styles.formGroup}
                      variants={inputVariants}
                      whileFocus="focus"
                    >
                      <label style={styles.label}>First Name</label>
                      <div style={styles.inputWrapper}>
                        <User size={18} style={styles.inputIcon} />
                        <input
                          type="text"
                          name="firstName"
                          value={formData.firstName}
                          onChange={handleChange}
                          style={{
                            ...styles.input,
                            ...(errors.firstName ? styles.inputError : {}),
                          }}
                          placeholder="John"
                        />
                      </div>
                      {errors.firstName && (
                        <span style={styles.errorText}>{errors.firstName}</span>
                      )}
                    </motion.div>

                    <motion.div
                      style={styles.formGroup}
                      variants={inputVariants}
                      whileFocus="focus"
                    >
                      <label style={styles.label}>Last Name</label>
                      <div style={styles.inputWrapper}>
                        <User size={18} style={styles.inputIcon} />
                        <input
                          type="text"
                          name="lastName"
                          value={formData.lastName}
                          onChange={handleChange}
                          style={{
                            ...styles.input,
                            ...(errors.lastName ? styles.inputError : {}),
                          }}
                          placeholder="Doe"
                        />
                      </div>
                      {errors.lastName && (
                        <span style={styles.errorText}>{errors.lastName}</span>
                      )}
                    </motion.div>
                  </div>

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
                      />
                    </div>
                    {errors.email && (
                      <span style={styles.errorText}>{errors.email}</span>
                    )}
                  </motion.div>

                  <motion.div
                    style={styles.formGroup}
                    variants={inputVariants}
                    whileFocus="focus"
                  >
                    <label style={styles.label}>Mobile Number</label>
                    <div style={styles.inputWrapper}>
                      <Phone size={18} style={styles.inputIcon} />
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        style={{
                          ...styles.input,
                          ...(errors.phone ? styles.inputError : {}),
                        }}
                        placeholder="9876543210"
                      />
                    </div>
                    {errors.phone && (
                      <span style={styles.errorText}>{errors.phone}</span>
                    )}
                  </motion.div>

                  <motion.div
                    style={styles.formGroup}
                    variants={inputVariants}
                    whileFocus="focus"
                  >
                    <label style={styles.label}>Password</label>
                    <div style={styles.inputWrapper}>
                      <Lock size={18} style={styles.inputIcon} />
                      <input
                        type={showPassword ? "text" : "password"}
                        name="password"
                        value={formData.password}
                        onChange={handleChange}
                        style={{
                          ...styles.input,
                          ...(errors.password ? styles.inputError : {}),
                        }}
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        style={styles.passwordToggle}
                        onClick={() => setShowPassword(!showPassword)}
                      >
                        {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                      </button>
                    </div>
                    {formData.password && (
                      <div style={styles.passwordStrength}>
                        {[1, 2, 3, 4, 5].map((level) => (
                          <div
                            key={level}
                            style={{
                              ...styles.strengthBar,
                              backgroundColor:
                                level <= passwordStrength
                                  ? passwordStrength <= 2
                                    ? "#EF4444"
                                    : passwordStrength <= 3
                                    ? "#F59E0B"
                                    : "#10B981"
                                  : "#E2E8F0",
                            }}
                          />
                        ))}
                      </div>
                    )}
                    <div style={styles.strengthText}>
                      {formData.password &&
                        (passwordStrength <= 2
                          ? "Weak password - add uppercase, numbers, and special characters"
                          : passwordStrength <= 3
                          ? "Medium password - good but could be stronger"
                          : "Strong password!")}
                    </div>
                    {errors.password && (
                      <span style={styles.errorText}>{errors.password}</span>
                    )}
                  </motion.div>

                  <motion.div
                    style={styles.formGroup}
                    variants={inputVariants}
                    whileFocus="focus"
                  >
                    <label style={styles.label}>Confirm Password</label>
                    <div style={styles.inputWrapper}>
                      <Lock size={18} style={styles.inputIcon} />
                      <input
                        type={showConfirmPassword ? "text" : "password"}
                        name="confirmPassword"
                        value={formData.confirmPassword}
                        onChange={handleChange}
                        style={{
                          ...styles.input,
                          ...(errors.confirmPassword ? styles.inputError : {}),
                        }}
                        placeholder="••••••••"
                      />
                      <button
                        type="button"
                        style={styles.passwordToggle}
                        onClick={() =>
                          setShowConfirmPassword(!showConfirmPassword)
                        }
                      >
                        {showConfirmPassword ? (
                          <EyeOff size={18} />
                        ) : (
                          <Eye size={18} />
                        )}
                      </button>
                    </div>
                    {errors.confirmPassword && (
                      <span style={styles.errorText}>
                        {errors.confirmPassword}
                      </span>
                    )}
                  </motion.div>

                  <motion.div
                    style={styles.formGroup}
                    variants={inputVariants}
                    whileFocus="focus"
                  >
                    <div style={styles.checkboxGroup}>
                      <input
                        type="checkbox"
                        name="terms"
                        checked={formData.terms}
                        onChange={handleChange}
                        style={styles.checkbox}
                      />
                      <label style={styles.checkboxLabel}>
                        I agree to the Terms & Conditions and Privacy Policy.
                      </label>
                    </div>
                    {errors.terms && (
                      <span style={styles.errorText}>{errors.terms}</span>
                    )}
                  </motion.div>

                  <motion.button
                    type="submit"
                    style={styles.submitBtn}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    disabled={isLoading}
                  >
                    {isLoading ? (
                      <>
                        <Loader2 size={20} className="spinner" />
                        Creating Account...
                      </>
                    ) : (
                      <>
                        <User size={20} />
                        Create Account
                      </>
                    )}
                  </motion.button>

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

                  {/* ✅ Updated Footer - Uses onSwitchToLogin */}
                  <div style={styles.footerText}>
                    Already have an account?{" "}
                    <span
                      style={styles.loginLink}
                      onMouseEnter={(e) => {
                        e.currentTarget.style.color = "#1D4ED8";
                      }}
                      onMouseLeave={(e) => {
                        e.currentTarget.style.color = "#2563EB";
                      }}
                      onClick={handleSwitchToLogin}
                    >
                      Login
                    </span>
                  </div>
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

      {/* Add spinner animation */}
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

export default Register;