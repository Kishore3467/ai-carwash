import React, { useState, useContext, useRef, useEffect } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import AddressAutocomplete from "../AddressAutocomplete";
import PartnerSelection from "../PartnerSelection";
import api from "../../services/api";
import {
  Car,
  Calendar,
  Clock,
  MapPin,
  ChevronLeft,
  CheckCircle,
  Loader2,
  Home,
  User,
  Phone,
  Mail,
  AlertCircle,
  Upload,
  X,
  Image,
  Camera,
  Trash2,
  Sparkles,
  Shield,
  Wifi,
  Droplet,
  Wind,
  Sun,
  Star,
  Plus,
  Building2,
  CalendarDays,
  Clock4,
  SlidersHorizontal,
  Layers
} from "lucide-react";

const BookingForm = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useContext(AuthContext);
  const fileInputRef = useRef(null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [aiAnalyzing, setAiAnalyzing] = useState(false);
  const [step, setStep] = useState(1);
  const [selectedPartner, setSelectedPartner] = useState(null);
  const [partnerServices, setPartnerServices] = useState([]);
  const [serviceFilter, setServiceFilter] = useState("all");
  const [formData, setFormData] = useState({
    name: "",
    // Address details
    address: "",
    address_line1: "",
    address_line2: "",
    city: "",
    postcode: "",
    country: "",
    lat: null,
    lon: null,
    
    // Vehicle details
    vehicleMake: "",
    vehicleModel: "",
    vehicleRegistration: "",
    vehicleColour: "",
    vehicleSize: "small",
    vehicleImages: [],
    
    // Service Selection
    selectedServices: [],
    
    // Booking details
    bookingDate: "",
    bookingTime: "",
    notes: "",
    
    // Location details
    collectKeysFromAddress: true,
    homeAddress: "",
    isInCongestionZone: false,
    
    // Contact details
    phone: user?.phone || "",
    email: user?.email || "",
  });

  const [errors, setErrors] = useState({});
  const [previewImages, setPreviewImages] = useState([]);
  const [bookingSuccess, setBookingSuccess] = useState(false);
  const [bookingSummary, setBookingSummary] = useState(null);

  // Service category filters
  const serviceCategories = [
    { id: "all", label: "All services" },
    { id: "exterior", label: "Exterior" },
    { id: "interior", label: "Interior" },
    { id: "full", label: "Full service" },
    { id: "premium", label: "Premium" },
    { id: "addon", label: "Add-on" },
  ];

  // Infer a category for services that don't already have one (e.g. default services)
  const getServiceCategory = (name) => {
    const nameLower = name?.toLowerCase() || "";
    if (nameLower.includes("exterior") || nameLower.includes("wash")) return "exterior";
    if (nameLower.includes("interior") || nameLower.includes("clean")) return "interior";
    if (nameLower.includes("full") || nameLower.includes("complete")) return "full";
    if (nameLower.includes("polish") || nameLower.includes("premium") || nameLower.includes("ceramic")) return "premium";
    return "addon";
  };

  // Available Services (will be replaced by partner services)
  const defaultServices = [
    { id: "exterior", name: "Exterior Wash", icon: <Droplet size={20} />, price: 29, duration: "30 min", description: "Complete exterior wash and dry", category: "exterior" },
    { id: "interior", name: "Interior Clean", icon: <Wind size={20} />, price: 39, duration: "45 min", description: "Full interior vacuum and wipe", category: "interior" },
    { id: "premium", name: "Premium Polish", icon: <Sparkles size={20} />, price: 59, duration: "60 min", description: "Wax polish and paint sealant", category: "premium" },
    { id: "headlight", name: "Headlight Restoration", icon: <Sun size={20} />, price: 25, duration: "20 min", description: "Restore cloudy headlights", category: "addon" },
    { id: "engine", name: "Engine Bay Clean", icon: <Shield size={20} />, price: 35, duration: "25 min", description: "Engine compartment cleaning", category: "addon" },
    { id: "ceramic", name: "Ceramic Coating", icon: <Star size={20} />, price: 149, duration: "120 min", description: "Premium ceramic protection", category: "premium" },
  ];

  const [availableServices, setAvailableServices] = useState(defaultServices);

  const vehicleSizes = [
    { id: 'small', label: 'Small to Medium', price: 0, examples: 'Hatchback, Saloon' },
    { id: 'large', label: 'Large (SUV / 4x4)', price: 20, examples: 'SUV, MUV, 4x4' },
    { id: 'premium', label: 'Premium / Luxury', price: 35, examples: 'Luxury, Sports' },
  ];

  const timeSlots = [
    "08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM", 
    "12:00 PM", "01:00 PM", "02:00 PM", "03:00 PM",
    "04:00 PM", "05:00 PM", "06:00 PM"
  ];

  const getTomorrowDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    return date.toISOString().split('T')[0];
  };

  // ✅ Helper function to get icon based on service name
  const getServiceIcon = (name) => {
    const nameLower = name?.toLowerCase() || '';
    if (nameLower.includes('exterior') || nameLower.includes('wash')) return <Droplet size={20} />;
    if (nameLower.includes('interior') || nameLower.includes('clean')) return <Wind size={20} />;
    if (nameLower.includes('polish') || nameLower.includes('premium')) return <Sparkles size={20} />;
    if (nameLower.includes('headlight')) return <Sun size={20} />;
    if (nameLower.includes('engine')) return <Shield size={20} />;
    if (nameLower.includes('ceramic')) return <Star size={20} />;
    return <Car size={20} />;
  };

  // ✅ Helper function to load booking data from various sources
  const loadBookingData = (data) => {
    console.log('📋 Loading booking data:', data);
    
    if (!data) {
      console.warn('⚠️ No data to load');
      return;
    }
    
    // Store summary for display
    setBookingSummary(data);
    
    // ✅ Set partner
    if (data.partner) {
      console.log('✅ Setting partner:', data.partner.businessName);
      setSelectedPartner(data.partner);
      
      if (data.partner.servicesOffered && data.partner.servicesOffered.length > 0) {
        const mappedServices = data.partner.servicesOffered.map((service, index) => ({
          id: service._id || `service-${index}`,
          name: service.name,
          price: service.price,
          duration: service.duration ? `${service.duration} min` : '30 min',
          description: service.description || `${service.name} service`,
          icon: getServiceIcon(service.name),
          category: service.category || getServiceCategory(service.name),
          isActive: service.isActive !== false
        }));
        setPartnerServices(mappedServices);
        setAvailableServices(mappedServices);
        setServiceFilter("all");
        
        const activeServiceIds = mappedServices
          .filter(s => s.isActive !== false)
          .map(s => s.id);
        setFormData(prev => ({
          ...prev,
          selectedServices: activeServiceIds
        }));
      }
    }
    
    // ✅ Set address
    const addressData = data.addressData || {};
    const coords = data.coordinates || {};
    
const address =
  data.address ||
  addressData.address ||
  addressData.address_line1 ||
  addressData.formatted ||
  coords.formatted ||
  '';
const address_line1 =
  addressData.address_line1 ||
  data.address ||
  addressData.formatted ||
  coords.formatted ||
  '';
      const city = addressData.city || coords.city || data.city || '';
    const postcode = addressData.postcode || coords.postcode || data.postcode || '';
    const lat = addressData.lat || coords.lat || data.lat || null;
    const lon = addressData.lon || coords.lon || data.lon || null;
    const country = addressData.country || data.country || 'United Kingdom';
    
    console.log('📍 Address being set:', { address, address_line1, city, postcode, lat, lon });
    
    if (address) {
      setFormData(prev => ({
        ...prev,
        address: address,
        address_line1: address_line1 || address,
        address_line2: addressData.address_line2 || '',
        city: city,
        postcode: postcode,
        country: country,
        lat: lat,
        lon: lon,
      }));
    }
    
    // ✅ Set date and time
    if (data.bookingDate) {
      console.log('✅ Setting date:', data.bookingDate);
      setFormData(prev => ({ ...prev, bookingDate: data.bookingDate }));
    }
    if (data.bookingTime) {
      console.log('✅ Setting time:', data.bookingTime);
      setFormData(prev => ({ ...prev, bookingTime: data.bookingTime }));
    }
  };

  // ✅ Handle pre-filled data from homepage
  useEffect(() => {
    console.log('🔍 BookingForm useEffect - Checking for data...');
    console.log('🔍 location.state:', location.state);
    console.log('🔍 sessionStorage keys:', Object.keys(sessionStorage));
    
    // ✅ Check location.state first (from navigation)
    if (location.state) {
      console.log('📋 Received booking data from state:', location.state);
      loadBookingData(location.state);
      return;
    }
    
    // ✅ Check sessionStorage for pending booking data
    const pendingData = sessionStorage.getItem('pendingBookingData');
    if (pendingData) {
      try {
        const parsedData = JSON.parse(pendingData);
        console.log('📋 Pending booking data from session:', parsedData);
        loadBookingData(parsedData);
        // Clear it after loading
        sessionStorage.removeItem('pendingBookingData');
        return;
      } catch (e) {
        console.error('Error parsing pending booking data:', e);
      }
    }
    
    console.log('⚠️ No booking data found in state or sessionStorage');
  }, [location]);

  // ✅ Auto-fill user email and phone if logged in
  useEffect(() => {
    if (user) {
      setFormData(prev => ({
        ...prev,
        email: user.email || prev.email,
        phone: user.phone || prev.phone
      }));
    }
  }, [user]);

  // ✅ When partner is selected, load their services
  useEffect(() => {
    if (selectedPartner) {
      console.log('📋 Partner selected:', selectedPartner.businessName);
      console.log('📋 Partner services:', selectedPartner.servicesOffered);
      
      if (selectedPartner.servicesOffered && selectedPartner.servicesOffered.length > 0) {
        const mappedServices = selectedPartner.servicesOffered.map((service, index) => ({
          id: service._id || `service-${index}`,
          name: service.name,
          price: service.price,
          duration: service.duration ? `${service.duration} min` : '30 min',
          description: service.description || `${service.name} service`,
          icon: getServiceIcon(service.name),
          category: service.category || getServiceCategory(service.name),
          isActive: service.isActive !== false
        }));
        
        setPartnerServices(mappedServices);
        setAvailableServices(mappedServices);
        setServiceFilter("all");
        
        const activeServiceIds = mappedServices
          .filter(s => s.isActive !== false)
          .map(s => s.id);
        setFormData(prev => ({
          ...prev,
          selectedServices: activeServiceIds
        }));
      } else {
        setAvailableServices(defaultServices);
        setServiceFilter("all");
        setFormData(prev => ({
          ...prev,
          selectedServices: []
        }));
      }
    }
  }, [selectedPartner]);

  // ✅ Handle partner selection
  const handlePartnerSelect = (partner) => {
    console.log('🔄 Partner selected:', partner);
    console.log('🔄 Partner services:', partner?.servicesOffered);
    setSelectedPartner(partner);
    if (errors.partner) {
      setErrors(prev => ({ ...prev, partner: '' }));
    }
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: "" }));
    }
  };

  const handleServiceToggle = (serviceId) => {
    setFormData(prev => {
      const services = prev.selectedServices.includes(serviceId)
        ? prev.selectedServices.filter(id => id !== serviceId)
        : [...prev.selectedServices, serviceId];
      return { ...prev, selectedServices: services };
    });
  };

  const handleAddressSelect = (address) => {
    console.log('📍 BookingForm - Address received:', address);
    console.log('📍 BookingForm - Coordinates:', { lat: address?.lat, lon: address?.lon });
    
    if (address) {
      setFormData(prev => ({
        ...prev,
        address: address.formatted || address.address_line1 || '',
        address_line1: address.address_line1 || address.street || '',
        address_line2: address.address_line2 || '',
        city: address.city || '',
        postcode: address.postcode || '',
        country: address.country || 'United Kingdom',
        lat: address.lat || null,
        lon: address.lon || null,
      }));
      setSelectedPartner(null);
      setPartnerServices([]);
      setAvailableServices(defaultServices);
      setServiceFilter("all");
    } else {
      setFormData(prev => ({
        ...prev,
        address: '',
        address_line1: '',
        address_line2: '',
        city: '',
        postcode: '',
        country: 'United Kingdom',
        lat: null,
        lon: null,
      }));
      setSelectedPartner(null);
      setPartnerServices([]);
      setAvailableServices(defaultServices);
      setServiceFilter("all");
    }
  };

  // Handle Vehicle Image Upload
// ============================================================
// Handle Vehicle Image Upload + AI Vehicle Analysis
// ============================================================
const handleImageUpload = async (e) => {
  const files = Array.from(e.target.files);

  if (files.length === 0) return;

  // ----------------------------------------------------------
  // Validate file size
  // ----------------------------------------------------------
  const validFiles = files.filter(
    (file) => file.size <= 5 * 1024 * 1024
  );

  if (validFiles.length !== files.length) {
    setErrors((prev) => ({
      ...prev,
      images: "Some files exceed 5MB limit",
    }));
    return;
  }

  // ----------------------------------------------------------
  // Validate file type
  // ----------------------------------------------------------
  const validTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/heic",
  ];

  const validFilesByType = validFiles.filter((file) =>
    validTypes.includes(file.type)
  );

  if (validFilesByType.length !== validFiles.length) {
    setErrors((prev) => ({
      ...prev,
      images: "Only JPG, PNG, WEBP, HEIC images are allowed",
    }));
    return;
  }

  // ----------------------------------------------------------
  // Start upload
  // ----------------------------------------------------------
  setUploading(true);
  setAiAnalyzing(false);

  const formDataUpload = new FormData();

  validFilesByType.forEach((file) => {
    formDataUpload.append("images", file);
  });

  try {
    const token = sessionStorage.getItem("authToken");

    // --------------------------------------------------------
    // Upload images
    // --------------------------------------------------------
    const response = await api.post(
      "/api/uploads/vehicle-images",
      formDataUpload,
      {
        headers: {
          "Content-Type": "multipart/form-data",
          ...(token
            ? { Authorization: `Bearer ${token}` }
            : {}),
        },
      }
    );

    if (response.data.success) {
      // ------------------------------------------------------
      // Uploaded images
      // ------------------------------------------------------
      const newImages = response.data.data || [];

      setFormData((prev) => ({
        ...prev,
        vehicleImages: [
          ...prev.vehicleImages,
          ...newImages,
        ],
      }));

      setPreviewImages((prev) => [
        ...prev,
        ...newImages.map((img) => img.url),
      ]);

      setErrors((prev) => ({
        ...prev,
        images: "",
      }));

      // ------------------------------------------------------
      // AI Vehicle Analysis
      // ------------------------------------------------------
      const vehicleAnalysis =
        response.data.vehicleAnalysis;

      if (vehicleAnalysis) {
        console.log(
          "🤖 AI vehicle analysis received:",
          vehicleAnalysis
        );

        // ----------------------------------------------------
        // Auto-fill vehicle details
        // ----------------------------------------------------
        setFormData((prev) => ({
          ...prev,

          // Only overwrite if AI actually detected a value
          vehicleMake:
            vehicleAnalysis.make ||
            prev.vehicleMake,

          vehicleModel:
            vehicleAnalysis.model ||
            prev.vehicleModel,

          vehicleRegistration:
            vehicleAnalysis.registration ||
            prev.vehicleRegistration,

          vehicleColour:
            vehicleAnalysis.colour ||
            prev.vehicleColour,
        }));

        console.log(
          "✅ Vehicle form auto-filled from AI"
        );
      }
    }
  } catch (error) {
    console.error(
      "❌ Vehicle image upload error:",
      error
    );

    setErrors((prev) => ({
      ...prev,
      images:
        error.response?.data?.message ||
        "Upload failed",
    }));
  } finally {
    setUploading(false);
    setAiAnalyzing(false);

    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }
};

  const removeImage = (index) => {
    setFormData(prev => ({
      ...prev,
      vehicleImages: prev.vehicleImages.filter((_, i) => i !== index)
    }));
    setPreviewImages(prev => prev.filter((_, i) => i !== index));
  };

  const getSelectedServicesTotal = () => {
    return formData.selectedServices.reduce((total, id) => {
      const service = availableServices.find(s => s.id === id);
      return total + (service?.price || 0);
    }, 0);
  };

  const getSelectedServicesDuration = () => {
    const totalMinutes = formData.selectedServices.reduce((total, id) => {
      const service = availableServices.find(s => s.id === id);
      const duration = parseInt(service?.duration || '0');
      return total + duration;
    }, 0);
    return totalMinutes;
  };

  // Services filtered by the active category chip
  const filteredServices = serviceFilter === "all"
    ? availableServices
    : availableServices.filter(s => (s.category || getServiceCategory(s.name)) === serviceFilter);

  // Category counts, so filter chips can show how many services live in each bucket
  const getCategoryCount = (categoryId) => {
    if (categoryId === "all") return availableServices.length;
    return availableServices.filter(s => (s.category || getServiceCategory(s.name)) === categoryId).length;
  };

  const validateStep1 = () => {
    const newErrors = {};
    if (!formData.address) newErrors.address = "Please enter your address";
    if (!formData.vehicleMake) newErrors.vehicleMake = "Please enter car make";
    if (!formData.vehicleModel) newErrors.vehicleModel = "Please enter car model";
    if (!formData.vehicleRegistration) newErrors.vehicleRegistration = "Please enter car registration";
    if (!formData.vehicleColour) newErrors.vehicleColour = "Please enter car colour";
    if (formData.vehicleImages.length === 0) newErrors.images = "Please upload at least one vehicle image";
    if (formData.selectedServices.length === 0) newErrors.services = "Please select at least one service";
    if (!selectedPartner) newErrors.partner = "Please select a car wash partner";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

const validateStep2 = () => {
  const newErrors = {};

  if (!formData.name.trim()) {
    newErrors.name = "Name is required";
  }

  if (!formData.bookingDate) {
    newErrors.bookingDate = "Please select a date";
  }

  if (!formData.bookingTime) {
    newErrors.bookingTime = "Please select a time";
  }

  if (!formData.phone) {
    newErrors.phone = "Phone number is required";
  }

  if (!formData.email) {
    newErrors.email = "Email is required";
  }

  setErrors(newErrors);
  return Object.keys(newErrors).length === 0;
};

  const handleNext = () => {
    if (step === 1 && validateStep1()) {
      setStep(2);
    }
  };

  const handleBack = () => {
    setStep(1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateStep2()) return;
    
    setLoading(true);
    setErrors(prev => ({ ...prev, submit: '' }));
    
    try {
      // ✅ Prepare booking data (guest friendly - no login required)
      const bookingData = {
        ...formData,
        partnerId: selectedPartner._id,
        partnerName: selectedPartner.businessName,
        totalAmount: totalCost,
        address_line1: formData.address_line1 || formData.address,
        city: formData.city,
        postcode: formData.postcode,
        country: formData.country || 'United Kingdom',
        // Guest booking flag
        isGuest: !user,
        // If user is logged in, use their ID
        userId: user?._id || null,
        // Contact info from form
  customerName: formData.name.trim(),
        customerPhone: formData.phone,
        customerEmail: formData.email,
      };
      
      console.log('📤 Sending booking data:', bookingData);
      
      // ✅ Check if user is logged in for the API call
      const token = sessionStorage.getItem('authToken');
      
      // ✅ Make API call with or without token
      const response = await api.post(
        '/api/bookings',
        bookingData,
        {
          headers: {
            ...(token ? { 'Authorization': `Bearer ${token}` } : {}),
            'Content-Type': 'application/json'
          }
        }
      );
      
      if (response.data.success) {
        console.log('✅ Booking created successfully:', response.data);
        setBookingSuccess(true);
        
        // ✅ Clear session storage
        sessionStorage.removeItem('pendingBookingData');
        sessionStorage.removeItem('pendingBooking');
        
 console.log("✅ Guest booking confirmed:", response.data.data._id);
      }
    } catch (error) {
      console.error('❌ Booking error:', error);
      console.error('❌ Error response:', error.response?.data);
      
      let errorMessage = 'Booking failed. Please try again.';
      if (error.response?.data?.message) {
        errorMessage = error.response.data.message;
      } else if (error.response?.data?.errors) {
        errorMessage = Object.values(error.response.data.errors).join(', ');
      }
      
      setErrors(prev => ({
        ...prev,
        submit: errorMessage
      }));
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    page: {
      background: "#F7F8FA",
      minHeight: "100vh",
      fontFamily: "'DM Sans', sans-serif",
      textAlign: "left",
      marginTop: "60px",
    },
    container: {
      maxWidth: "1080px",
      margin: "0 auto",
      padding: "36px 24px 64px",
    },
    header: {
      marginBottom: "24px",
    },
    title: {
      fontSize: "26px",
      fontWeight: "800",
      color: "#0F172A",
      marginBottom: "6px",
      letterSpacing: "-0.01em",
    },
    subtitle: {
      fontSize: "14.5px",
      color: "#667085",
    },
    backLink: {
      display: "inline-flex",
      alignItems: "center",
      gap: "6px",
      color: "#667085",
      textDecoration: "none",
      fontSize: "13.5px",
      fontWeight: "600",
      marginBottom: "14px",
    },
    progressBar: {
      display: "flex",
      alignItems: "center",
      gap: "14px",
      marginBottom: "24px",
      padding: "18px 20px",
      backgroundColor: "#ffffff",
      borderRadius: "14px",
      border: "1px solid #EEF1F5",
      boxShadow: "0 1px 2px rgba(16,24,40,0.04)",
    },
    stepIndicator: {
      display: "flex",
      alignItems: "center",
      gap: "10px",
    },
    stepNumber: {
      width: "30px",
      height: "30px",
      borderRadius: "50%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      fontWeight: "700",
      fontSize: "13px",
      transition: "background-color 0.2s ease, color 0.2s ease",
    },
    stepLine: {
      flex: 1,
      height: "2px",
      backgroundColor: "#E4E8EE",
      minWidth: "40px",
      transition: "background-color 0.2s ease",
    },
    formSection: {
      backgroundColor: "#ffffff",
      padding: "30px",
      borderRadius: "18px",
      border: "1px solid #EEF1F5",
      boxShadow: "0 18px 48px rgba(16,24,40,0.06)",
    },
    formGroup: {
      marginBottom: "22px",
    },
    label: {
      display: "block",
      fontSize: "13.5px",
      fontWeight: "700",
      color: "#101828",
      marginBottom: "7px",
    },
    required: {
      color: "#2563EB",
    },
    input: {
      width: "100%",
      padding: "11px 14px",
      border: "1.5px solid #E4E8EE",
      borderRadius: "10px",
      fontSize: "13.5px",
      transition: "border-color 0.15s ease, background-color 0.15s ease",
      backgroundColor: "#F8FAFC",
      outline: "none",
      color: "#101828",
    },
    inputError: {
      borderColor: "#EF4444",
    },
    errorText: {
      fontSize: "12px",
      color: "#DC2626",
      marginTop: "5px",
    },
    checkboxGroup: {
      display: "flex",
      alignItems: "center",
      gap: "10px",
      marginTop: "8px",
    },
    checkbox: {
      width: "17px",
      height: "17px",
      cursor: "pointer",
      accentColor: "#2563EB",
    },
    checkboxLabel: {
      fontSize: "13.5px",
      color: "#101828",
      cursor: "pointer",
    },
    buttonGroup: {
      display: "flex",
      gap: "12px",
      marginTop: "22px",
    },
    backBtn: {
      padding: "12px 24px",
      backgroundColor: "#ffffff",
      color: "#344054",
      border: "1.5px solid #E4E8EE",
      borderRadius: "10px",
      fontSize: "13.5px",
      fontWeight: "600",
      cursor: "pointer",
      transition: "border-color 0.15s ease, background-color 0.15s ease",
      flex: 1,
    },
    nextBtn: {
      padding: "12px 24px",
      backgroundColor: "#2563EB",
      color: "#ffffff",
      border: "none",
      borderRadius: "10px",
      fontSize: "13.5px",
      fontWeight: "700",
      cursor: "pointer",
      transition: "background-color 0.15s ease",
      flex: 2,
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
      boxShadow: "0 2px 8px rgba(37,99,235,0.24)",
    },
    submitBtn: {
      padding: "14px 32px",
      backgroundColor: "#2563EB",
      color: "#ffffff",
      border: "none",
      borderRadius: "10px",
      fontSize: "15px",
      fontWeight: "700",
      cursor: "pointer",
      transition: "background-color 0.15s ease",
      width: "100%",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      gap: "8px",
      marginTop: "6px",
      boxShadow: "0 2px 8px rgba(37,99,235,0.24)",
    },
    vehicleSizeGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(3, 1fr)",
      gap: "12px",
      marginTop: "8px",
    },
    vehicleSizeBtn: {
      padding: "16px 14px",
      border: "1.5px solid #E4E8EE",
      borderRadius: "14px",
      cursor: "pointer",
      transition: "border-color 0.15s ease, background-color 0.15s ease",
      textAlign: "center",
      backgroundColor: "#F8FAFC",
    },
    vehicleSizeBtnSelected: {
      borderColor: "#2563EB",
      backgroundColor: "#EFF6FF",
    },
    vehicleSizeLabel: {
      fontSize: "13.5px",
      fontWeight: "700",
      color: "#101828",
    },
    vehicleSizeExamples: {
      fontSize: "11.5px",
      color: "#667085",
      marginTop: "4px",
    },
    vehicleSizePrice: {
      fontSize: "11.5px",
      color: "#667085",
      marginTop: "4px",
    },
    imageUploadArea: {
      border: "1.5px dashed #D6DEEB",
      borderRadius: "14px",
      padding: "26px",
      textAlign: "center",
      cursor: "pointer",
      transition: "border-color 0.15s ease, background-color 0.15s ease",
      backgroundColor: "#F8FAFC",
    },
    imagePreviewGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(120px, 1fr))",
      gap: "12px",
      marginTop: "12px",
    },
    imagePreviewItem: {
      position: "relative",
      borderRadius: "10px",
      overflow: "hidden",
      aspectRatio: "1",
      backgroundColor: "#F1F5F9",
      border: "1.5px solid #E4E8EE",
    },
    imagePreview: {
      width: "100%",
      height: "100%",
      objectFit: "cover",
    },
    removeImageBtn: {
      position: "absolute",
      top: "5px",
      right: "5px",
      backgroundColor: "#EF4444",
      color: "#ffffff",
      border: "none",
      borderRadius: "50%",
      width: "24px",
      height: "24px",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      cursor: "pointer",
      transition: "background-color 0.15s ease",
    },
    servicesLabelRow: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      flexWrap: "wrap",
      gap: "8px",
      marginBottom: "10px",
    },
    selectedCountBadge: {
      display: "inline-flex",
      alignItems: "center",
      gap: "5px",
      padding: "3px 11px",
      borderRadius: "50px",
      backgroundColor: "#EFF4FF",
      color: "#2563EB",
      fontSize: "11.5px",
      fontWeight: "700",
    },
    filterChipsRow: {
      display: "flex",
      flexWrap: "wrap",
      gap: "8px",
      marginBottom: "14px",
    },
    filterChip: {
      display: "inline-flex",
      alignItems: "center",
      gap: "6px",
      padding: "7px 14px",
      borderRadius: "50px",
      border: "1.5px solid #E4E8EE",
      backgroundColor: "#ffffff",
      color: "#667085",
      fontSize: "12.5px",
      fontWeight: "700",
      cursor: "pointer",
      transition: "all 0.15s ease",
    },
    filterChipActive: {
      backgroundColor: "#2563EB",
      borderColor: "#2563EB",
      color: "#ffffff",
    },
    filterChipCount: {
      fontSize: "11px",
      opacity: 0.75,
    },
    servicesGrid: {
      display: "grid",
      gridTemplateColumns: "repeat(auto-fill, minmax(200px, 1fr))",
      gap: "12px",
      marginTop: "8px",
    },
    serviceCard: {
      padding: "16px",
      border: "1.5px solid #E4E8EE",
      borderRadius: "14px",
      cursor: "pointer",
      transition: "border-color 0.15s ease, background-color 0.15s ease",
      backgroundColor: "#F8FAFC",
      position: "relative",
    },
    serviceCardSelected: {
      borderColor: "#2563EB",
      backgroundColor: "#EFF6FF",
    },
    serviceCheckDot: {
      position: "absolute",
      top: "12px",
      right: "12px",
      width: "20px",
      height: "20px",
      borderRadius: "50%",
      backgroundColor: "#2563EB",
      color: "#ffffff",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
    },
    serviceIcon: {
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      width: "38px",
      height: "38px",
      borderRadius: "11px",
      backgroundColor: "#DBEAFE",
      color: "#2563EB",
      marginBottom: "10px",
    },
    serviceName: {
      fontSize: "13.5px",
      fontWeight: "700",
      color: "#101828",
      paddingRight: "20px",
    },
    serviceDescription: {
      fontSize: "11.5px",
      color: "#667085",
      marginTop: "4px",
    },
    servicePrice: {
      fontSize: "15px",
      fontWeight: "800",
      color: "#2563EB",
      marginTop: "6px",
    },
    serviceDuration: {
      fontSize: "11.5px",
      color: "#667085",
      display: "flex",
      alignItems: "center",
      gap: "4px",
    },
    noServicesMatch: {
      padding: "22px",
      textAlign: "center",
      color: "#667085",
      backgroundColor: "#F8FAFC",
      borderRadius: "12px",
      fontSize: "13px",
      border: "1.5px dashed #D6DEEB",
    },
    selectedAddress: {
      padding: "11px 14px",
      backgroundColor: "#F0FDF4",
      borderRadius: "10px",
      border: "1px solid #BBF7D0",
      marginTop: "8px",
      fontSize: "13px",
      color: "#166534",
    },
    summaryBox: {
      backgroundColor: "#F8FAFC",
      padding: "16px 18px",
      borderRadius: "14px",
      border: "1px solid #EEF1F5",
      marginTop: "16px",
    },
    summaryRow: {
      display: "flex",
      justifyContent: "space-between",
      padding: "8px 0",
      borderBottom: "1px solid #E4E8EE",
      fontSize: "13.5px",
      color: "#344054",
    },
    summaryTotal: {
      display: "flex",
      justifyContent: "space-between",
      padding: "12px 0 0",
      fontSize: "17px",
      fontWeight: "800",
      color: "#0F172A",
    },
    partnerSection: {
      marginTop: "8px",
    },
    partnerError: {
      fontSize: "12px",
      color: "#DC2626",
      marginTop: "5px",
    },
    successContainer: {
      textAlign: "center",
      padding: "40px 20px",
    },
    successIcon: {
      width: "76px",
      height: "76px",
      borderRadius: "50%",
      backgroundColor: "#D1FAE5",
      display: "flex",
      alignItems: "center",
      justifyContent: "center",
      margin: "0 auto 20px",
    },
    successTitle: {
      fontSize: "22px",
      fontWeight: "800",
      color: "#065F46",
      marginBottom: "8px",
    },
    successMessage: {
      fontSize: "14.5px",
      color: "#667085",
      lineHeight: 1.6,
    },
    partnerServiceInfo: {
      marginTop: "8px",
      padding: "9px 13px",
      backgroundColor: "#EFF6FF",
      borderRadius: "10px",
      fontSize: "12.5px",
      color: "#1E40AF",
      display: "flex",
      alignItems: "center",
      gap: "8px"
    },
    guestInfo: {
      marginTop: "12px",
      padding: "12px 16px",
      backgroundColor: "#F0FDF4",
      borderRadius: "10px",
      border: "1px solid #BBF7D0",
      fontSize: "12.5px",
      color: "#166534",
      display: "flex",
      alignItems: "center",
      gap: "8px"
    },
    bookingSummaryCard: {
      backgroundColor: "#F0FDF4",
      padding: "16px 18px",
      borderRadius: "14px",
      border: "1px solid #BBF7D0",
      marginBottom: "20px",
    },
    bookingSummaryTitle: {
      fontSize: "14px",
      fontWeight: "700",
      color: "#065F46",
      marginBottom: "10px",
      display: "flex",
      alignItems: "center",
      gap: "8px",
    },
    bookingSummaryItem: {
      display: "flex",
      alignItems: "center",
      gap: "10px",
      padding: "6px 0",
      fontSize: "13px",
      color: "#166534",
      borderBottom: "1px solid #D1FAE5",
    },
    bookingSummaryItemLast: {
      borderBottom: "none",
    }
  };

  const totalServiceCost = getSelectedServicesTotal();
  const totalDuration = getSelectedServicesDuration();
  const selectedVehicleSize = vehicleSizes.find(s => s.id === formData.vehicleSize);
  const sizeExtraCost = selectedVehicleSize?.price || 0;
  const totalCost = totalServiceCost + sizeExtraCost;

  // ✅ If booking success, show success message
  if (bookingSuccess) {
    return (
      <div style={styles.page}>
        <style>{`
          @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
          * { box-sizing: border-box; }
          @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
          .spinner { animation: spin 1s linear infinite; }
        `}</style>
        <div style={styles.container}>
          <div style={styles.formSection}>
            <div style={styles.successContainer}>
              <div style={styles.successIcon}>
                <CheckCircle size={38} color="#065F46" />
              </div>
              <h2 style={styles.successTitle}>Booking confirmed</h2>
              <p style={styles.successMessage}>
                Your booking has been created successfully.<br />
                The partner will receive a notification and confirm your booking shortly.<br />
                <strong>Total: £{totalCost}</strong>
              </p>
              <p style={{ marginTop: "16px", fontSize: "13.5px", color: "#667085" }}>
                Redirecting to your bookings...
              </p>
              <Loader2 size={30} className="spinner" style={{ color: "#2563EB", marginTop: "12px" }} />
            </div>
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
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .spinner { animation: spin 1s linear infinite; }
        .bf-input:focus { border-color: #2563EB !important; background-color: #FFFFFF !important; }
        .bf-filter-chip:hover { border-color: #93B4F5 !important; }
        @media (max-width: 620px) {
          .bf-two-col { grid-template-columns: 1fr !important; }
          .bf-size-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
      <div style={styles.container}>
        {/* Header */}
        <div style={styles.header}>
          <Link to="/" style={styles.backLink}>
            <ChevronLeft size={15} />
            Back to home
          </Link>
          <h1 style={styles.title}>Complete your booking</h1>
          <p style={styles.subtitle}>Fill in your vehicle details and contact information</p>
        </div>

        {/* Progress Bar */}
        <div style={styles.progressBar}>
          <div style={styles.stepIndicator}>
            <div style={{
              ...styles.stepNumber,
              backgroundColor: step >= 1 ? "#2563EB" : "#EEF1F5",
              color: step >= 1 ? "#ffffff" : "#98A2B3",
            }}>
              {step > 1 ? <CheckCircle size={15} /> : 1}
            </div>
            <span style={{ fontSize: "13.5px", fontWeight: "600", color: step >= 1 ? "#0F172A" : "#98A2B3" }}>
              Car &amp; location
            </span>
          </div>
          <div style={{
            ...styles.stepLine,
            backgroundColor: step >= 2 ? "#2563EB" : "#E4E8EE",
          }} />
          <div style={styles.stepIndicator}>
            <div style={{
              ...styles.stepNumber,
              backgroundColor: step >= 2 ? "#2563EB" : "#EEF1F5",
              color: step >= 2 ? "#ffffff" : "#98A2B3",
            }}>
              2
            </div>
            <span style={{ fontSize: "13.5px", fontWeight: "600", color: step >= 2 ? "#0F172A" : "#98A2B3" }}>
              Date &amp; contact
            </span>
          </div>
        </div>

        {/* ✅ Booking Summary - Show what was selected on Home page */}
        {bookingSummary && (
          <div style={styles.bookingSummaryCard}>
            <div style={styles.bookingSummaryTitle}>
              <CheckCircle size={18} color="#065F46" />
              Booking summary from your search
            </div>
            
            {bookingSummary.partner && (
              <div style={styles.bookingSummaryItem}>
                <Building2 size={16} color="#065F46" />
                <span><strong>Partner:</strong> {bookingSummary.partner.businessName}</span>
                <span style={{ marginLeft: "auto", fontSize: "12px", color: "#6B7280" }}>
                  {bookingSummary.partner.distance} km away
                </span>
              </div>
            )}
            
            {(bookingSummary.address || bookingSummary.addressData) && (
              <div style={styles.bookingSummaryItem}>
                <MapPin size={16} color="#065F46" />
                <span>
                  <strong>Address:</strong> {
                    bookingSummary.addressData?.address_line1 || 
                    bookingSummary.address || 
                    bookingSummary.addressData?.formatted ||
                    'Address selected'
                  }
                  {bookingSummary.addressData?.postcode && `, ${bookingSummary.addressData.postcode}`}
                  {bookingSummary.addressData?.city && `, ${bookingSummary.addressData.city}`}
                </span>
              </div>
            )}
            
            {bookingSummary.bookingDate && (
              <div style={styles.bookingSummaryItem}>
                <CalendarDays size={16} color="#065F46" />
                <span><strong>Date:</strong> {new Date(bookingSummary.bookingDate).toLocaleDateString('en-GB', { 
                  weekday: 'long', 
                  year: 'numeric', 
                  month: 'long', 
                  day: 'numeric' 
                })}</span>
              </div>
            )}
            
            {bookingSummary.bookingTime && (
              <div style={{...styles.bookingSummaryItem, ...styles.bookingSummaryItemLast}}>
                <Clock4 size={16} color="#065F46" />
                <span><strong>Time:</strong> {bookingSummary.bookingTime}</span>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div style={styles.formSection}>
            {errors.submit && (
              <div style={{
                padding: "12px 16px",
                backgroundColor: "#FEF2F2",
                borderRadius: "10px",
                border: "1px solid #FCA5A5",
                color: "#DC2626",
                fontSize: "13.5px",
                marginBottom: "16px",
                display: "flex",
                alignItems: "center",
                gap: "8px",
              }}>
                <AlertCircle size={17} />
                {errors.submit}
              </div>
            )}

            {/* Step 1: Car & Location */}
            {step === 1 && (
              <>
                <h3 style={{ fontSize: "17px", fontWeight: "700", color: "#101828", marginBottom: "18px" }}>
                  Car location &amp; details
                </h3>

                {/* Address Autocomplete */}
                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    Car location <span style={styles.required}>*</span>
                  </label>
                <AddressAutocomplete
  value={formData.address}
  onChange={(value) =>
    setFormData(prev => ({
      ...prev,
      address: value
    }))
  }
  onAddressSelect={handleAddressSelect}
  placeholder="Enter address or postcode"
  required
  showMap={true}
  mapHeight="340px"
  latitude={formData.lat}
  longitude={formData.lon}
/>
                  {errors.address && <div style={styles.errorText}>{errors.address}</div>}
                  
                  {formData.address_line1 && (
                    <div style={styles.selectedAddress}>
                      <strong>Selected:</strong> {formData.address_line1}
                      {formData.postcode && `, ${formData.postcode}`}
                      {formData.city && `, ${formData.city}`}
                    </div>
                  )}
                </div>

                {/* Partner Selection */}
                {formData.lat && formData.lon && (
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      Select car wash partner <span style={styles.required}>*</span>
                    </label>
                    <div style={styles.partnerSection}>
                      <PartnerSelection
                        address={formData.address}
                        coordinates={{
                          lat: formData.lat,
                          lng: formData.lon
                        }}
                        onSelectPartner={handlePartnerSelect}
                        selectedPartner={selectedPartner}
                      />
                      {errors.partner && <div style={styles.partnerError}>{errors.partner}</div>}
                    </div>
                    {selectedPartner && (
                      <div style={styles.partnerServiceInfo}>
                        <CheckCircle size={15} color="#059669" />
                        {selectedPartner.businessName} selected · {availableServices.length} services available
                        {bookingSummary?.bookingDate && (
                          <span style={{ marginLeft: "auto", fontSize: "11.5px", color: "#2563EB" }}>
                            {new Date(bookingSummary.bookingDate).toLocaleDateString('en-GB', { 
                              month: 'short', 
                              day: 'numeric' 
                            })} at {bookingSummary.bookingTime}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                )}

                {/* Collect Keys from this address */}
                <div style={styles.formGroup}>
                  <div style={styles.checkboxGroup}>
                    <input
                      type="checkbox"
                      name="collectKeysFromAddress"
                      checked={formData.collectKeysFromAddress}
                      onChange={handleChange}
                      style={styles.checkbox}
                    />
                    <label style={styles.checkboxLabel}>
                      Collect keys from this address
                    </label>
                  </div>
                </div>

                {/* Vehicle Images Upload */}
                <div style={styles.formGroup}>
                  <label style={styles.label}>
                    Vehicle images <span style={styles.required}>*</span>
                    <span style={{ fontSize: "11.5px", color: "#98A2B3", marginLeft: "8px", fontWeight: 500 }}>
                      (Max 5MB each, JPG/PNG/WEBP)
                    </span>
                  </label>
                  
                  <div 
                    style={styles.imageUploadArea}
                    onClick={() => fileInputRef.current?.click()}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = "#2563EB";
                      e.currentTarget.style.backgroundColor = "#EFF6FF";
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = "#D6DEEB";
                      e.currentTarget.style.backgroundColor = "#F8FAFC";
                    }}
                  >
                    <input
                      ref={fileInputRef}
                      type="file"
                      multiple
                      accept="image/*"
                      onChange={handleImageUpload}
                      style={{ display: 'none' }}
                    />
                  {uploading ? (
  <div>
    <Loader2
      size={30}
      className="spinner"
      style={{ color: "#2563EB" }}
    />

    <p
      style={{
        marginTop: "8px",
        color: "#667085",
        fontSize: "13.5px",
        fontWeight: 600,
      }}
    >
      Uploading images...
    </p>
  </div>
) : aiAnalyzing ? (
  <div>
    <Sparkles
      size={30}
      style={{
        color: "#7C3AED",
      }}
    />

    <p
      style={{
        marginTop: "8px",
        color: "#344054",
        fontSize: "13.5px",
        fontWeight: 700,
      }}
    >
      AI analysing your vehicle...
    </p>

    <p
      style={{
        fontSize: "11.5px",
        color: "#98A2B3",
        marginTop: "4px",
      }}
    >
      Detecting make, model, registration and colour
    </p>
  </div>
) : (
                      <div>
                        <Camera size={30} color="#98A2B3" />
                        <p style={{ marginTop: "8px", color: "#344054", fontSize: "13.5px", fontWeight: 600 }}>
                          Click to upload or drag &amp; drop
                        </p>
                        <p style={{ fontSize: "11.5px", color: "#98A2B3", marginTop: "2px" }}>
                          Upload front, side, back and interior photos
                        </p>
                      </div>
                    )}
                  </div>

                  {previewImages.length > 0 && (
                    <div style={styles.imagePreviewGrid}>
                      {previewImages.map((url, index) => (
                        <div key={index} style={styles.imagePreviewItem}>
                          <img src={url} alt={`Vehicle ${index + 1}`} style={styles.imagePreview} />
                          <button
                            type="button"
                            style={styles.removeImageBtn}
                            onClick={() => removeImage(index)}
                            onMouseEnter={(e) => {
                              e.currentTarget.style.backgroundColor = "#DC2626";
                            }}
                            onMouseLeave={(e) => {
                              e.currentTarget.style.backgroundColor = "#EF4444";
                            }}
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ))}
                      {previewImages.length < 6 && (
                        <div 
                          style={{
                            ...styles.imagePreviewItem,
                            border: "1.5px dashed #D6DEEB",
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            cursor: "pointer",
                            backgroundColor: "#F8FAFC",
                          }}
                          onClick={() => fileInputRef.current?.click()}
                        >
                          <Plus size={22} color="#98A2B3" />
                        </div>
                      )}
                    </div>
                  )}
                  {errors.images && <div style={styles.errorText}>{errors.images}</div>}
                </div>

                {/* Vehicle Make and Model */}
                <div className="bf-two-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      Car make <span style={styles.required}>*</span>
                    </label>
                    <input
                      className="bf-input"
                      type="text"
                      name="vehicleMake"
                      value={formData.vehicleMake}
                      onChange={handleChange}
                      placeholder="e.g., Volkswagen"
                      style={{
                        ...styles.input,
                        ...(errors.vehicleMake ? styles.inputError : {}),
                      }}
                    />
                    {errors.vehicleMake && <div style={styles.errorText}>{errors.vehicleMake}</div>}
                  </div>

                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      Car model <span style={styles.required}>*</span>
                    </label>
                    <input
                      className="bf-input"
                      type="text"
                      name="vehicleModel"
                      value={formData.vehicleModel}
                      onChange={handleChange}
                      placeholder="e.g., Touareg"
                      style={{
                        ...styles.input,
                        ...(errors.vehicleModel ? styles.inputError : {}),
                      }}
                    />
                    {errors.vehicleModel && <div style={styles.errorText}>{errors.vehicleModel}</div>}
                  </div>
                </div>

                {/* Registration and Colour */}
                <div className="bf-two-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      Car registration <span style={styles.required}>*</span>
                    </label>
                    <input
                      className="bf-input"
                      type="text"
                      name="vehicleRegistration"
                      value={formData.vehicleRegistration}
                      onChange={handleChange}
                      placeholder="W12 3WK"
                      style={{
                        ...styles.input,
                        ...(errors.vehicleRegistration ? styles.inputError : {}),
                      }}
                    />
                    {errors.vehicleRegistration && <div style={styles.errorText}>{errors.vehicleRegistration}</div>}
                  </div>

                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      Car colour <span style={styles.required}>*</span>
                    </label>
                    <input
                      className="bf-input"
                      type="text"
                      name="vehicleColour"
                      value={formData.vehicleColour}
                      onChange={handleChange}
                      placeholder="e.g., Black"
                      style={{
                        ...styles.input,
                        ...(errors.vehicleColour ? styles.inputError : {}),
                      }}
                    />
                    {errors.vehicleColour && <div style={styles.errorText}>{errors.vehicleColour}</div>}
                  </div>
                </div>

                {/* Vehicle Size */}
                <div style={styles.formGroup}>
                  <label style={styles.label}>Vehicle size</label>
                  <div className="bf-size-grid" style={styles.vehicleSizeGrid}>
                    {vehicleSizes.map(size => (
                      <div
                        key={size.id}
                        style={{
                          ...styles.vehicleSizeBtn,
                          ...(formData.vehicleSize === size.id ? styles.vehicleSizeBtnSelected : {}),
                        }}
                        onClick={() => setFormData(prev => ({ ...prev, vehicleSize: size.id }))}
                      >
                        <div style={styles.vehicleSizeLabel}>{size.label}</div>
                        <div style={styles.vehicleSizeExamples}>{size.examples}</div>
                        <div style={styles.vehicleSizePrice}>
                          {size.price > 0 ? `+£${size.price} extra` : 'No extra charge'}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Services Selection - Dynamic from Partner, with category filter */}
                <div style={styles.formGroup}>
                  <div style={styles.servicesLabelRow}>
                    <label style={{ ...styles.label, marginBottom: 0 }}>
                      Select services <span style={styles.required}>*</span>
                      {selectedPartner && (
                        <span style={{ fontSize: "11.5px", color: "#98A2B3", marginLeft: "8px", fontWeight: 500 }}>
                          (Services from {selectedPartner.businessName})
                        </span>
                      )}
                    </label>
                    {formData.selectedServices.length > 0 && (
                      <span style={styles.selectedCountBadge}>
                        <CheckCircle size={12} />
                        {formData.selectedServices.length} selected
                      </span>
                    )}
                  </div>

                  {availableServices.length === 0 ? (
                    <div style={{ padding: "18px", textAlign: "center", color: "#667085", backgroundColor: "#F8FAFC", borderRadius: "12px", fontSize: "13.5px" }}>
                      <AlertCircle size={22} style={{ margin: "0 auto 8px" }} />
                      <p>No services available from this partner</p>
                    </div>
                  ) : (
                    <>
                      {/* Category filter chips */}
                      <div style={styles.filterChipsRow}>
                        {serviceCategories
                          .filter(cat => cat.id === "all" || getCategoryCount(cat.id) > 0)
                          .map(cat => {
                            const count = getCategoryCount(cat.id);
                            const active = serviceFilter === cat.id;
                            return (
                              <button
                                key={cat.id}
                                type="button"
                                className="bf-filter-chip"
                                style={{
                                  ...styles.filterChip,
                                  ...(active ? styles.filterChipActive : {}),
                                }}
                                onClick={() => setServiceFilter(cat.id)}
                              >
                                <SlidersHorizontal size={12} style={{ opacity: cat.id === "all" ? 1 : 0, width: cat.id === "all" ? "auto" : 0 }} />
                                {cat.label}
                                <span style={styles.filterChipCount}>({count})</span>
                              </button>
                            );
                          })}
                      </div>

                      {filteredServices.length === 0 ? (
                        <div style={styles.noServicesMatch}>
                          <Layers size={20} style={{ margin: "0 auto 8px" }} />
                          <p>No services in this category. Try a different filter.</p>
                        </div>
                      ) : (
                        <div style={styles.servicesGrid}>
                          {filteredServices.map(service => {
                            const isSelected = formData.selectedServices.includes(service.id);
                            return (
                              <div
                                key={service.id}
                                style={{
                                  ...styles.serviceCard,
                                  ...(isSelected ? styles.serviceCardSelected : {}),
                                }}
                                onClick={() => handleServiceToggle(service.id)}
                              >
                                {isSelected && (
                                  <div style={styles.serviceCheckDot}>
                                    <CheckCircle size={14} />
                                  </div>
                                )}
                                <div style={styles.serviceIcon}>{service.icon}</div>
                                <div style={styles.serviceName}>{service.name}</div>
                                <div style={styles.serviceDescription}>{service.description}</div>
                                <div style={styles.servicePrice}>£{service.price}</div>
                                <div style={styles.serviceDuration}>
                                  <Clock size={11} /> {service.duration}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </>
                  )}
                  {errors.services && <div style={styles.errorText}>{errors.services}</div>}
                </div>

                {/* Summary */}
                {formData.selectedServices.length > 0 && (
                  <div style={styles.summaryBox}>
                    <div style={styles.summaryRow}>
                      <span>Selected services ({formData.selectedServices.length})</span>
                      <strong>£{totalServiceCost}</strong>
                    </div>
                    {sizeExtraCost > 0 && (
                      <div style={styles.summaryRow}>
                        <span>Size extra ({selectedVehicleSize?.label})</span>
                        <strong>£{sizeExtraCost}</strong>
                      </div>
                    )}
                    <div style={styles.summaryTotal}>
                      <span>Total</span>
                      <span>£{totalCost}</span>
                    </div>
                    <div style={{ fontSize: "11.5px", color: "#98A2B3", marginTop: "8px" }}>
                      Total duration: {Math.floor(totalDuration / 60)}h {totalDuration % 60}m
                    </div>
                    {selectedPartner && (
                      <div style={{ 
                        marginTop: "10px", 
                        padding: "9px 13px", 
                        backgroundColor: "#EFF6FF", 
                        borderRadius: "10px",
                        fontSize: "12.5px",
                        color: "#1E40AF"
                      }}>
                        <strong>Partner:</strong> {selectedPartner.businessName} ({selectedPartner.distance} km away)
                      </div>
                    )}
                  </div>
                )}

                {/* Notes */}
                <div style={styles.formGroup}>
                  <label style={styles.label}>Notes (optional)</label>
                  <textarea
                    className="bf-input"
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    placeholder="Have a second car? Please state the make, registration & service required. Any specific request? Soft top deep clean, pet hair removal, child seat deep clean – just let us know!"
                    rows="3"
                    style={styles.input}
                  />
                </div>

                <div style={styles.buttonGroup}>
                  <button
                    type="button"
                    style={styles.backBtn}
                    onClick={() => navigate('/')}
                    onMouseEnter={(e) => e.currentTarget.style.borderColor = "#C7D2E0"}
                    onMouseLeave={(e) => e.currentTarget.style.borderColor = "#E4E8EE"}
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    style={styles.nextBtn}
                    onClick={handleNext}
                    disabled={!selectedPartner}
                    onMouseEnter={(e) => { if (selectedPartner) e.currentTarget.style.backgroundColor = "#1D4ED8"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "#2563EB"; }}
                  >
                    Next step
                    <ChevronLeft size={17} style={{ transform: 'rotate(180deg)' }} />
                  </button>
                </div>
                {!selectedPartner && formData.lat && formData.lon && (
                  <div style={{ fontSize: "12.5px", color: "#98A2B3", marginTop: "8px", textAlign: "center" }}>
                    Please select a car wash partner to continue
                  </div>
                )}
              </>
            )}

            {/* Step 2: Date & Contact */}
            {step === 2 && (
              <>
                <h3 style={{ fontSize: "17px", fontWeight: "700", color: "#101828", marginBottom: "18px" }}>
                  Date &amp; contact details
                </h3>

                {/* Summary Box with Partner Info */}
                <div style={styles.summaryBox}>
                  <div style={styles.summaryRow}>
                    <span>Partner</span>
                    <strong>{selectedPartner?.businessName}</strong>
                  </div>
                  <div style={styles.summaryRow}>
                    <span>Services</span>
                    <strong>{formData.selectedServices.length} selected</strong>
                  </div>
                  <div style={styles.summaryRow}>
                    <span>Vehicle</span>
                    <strong>{formData.vehicleMake} {formData.vehicleModel}</strong>
                  </div>
                  <div style={styles.summaryRow}>
                    <span>Registration</span>
                    <strong>{formData.vehicleRegistration}</strong>
                  </div>
                  <div style={styles.summaryTotal}>
                    <span>Total</span>
                    <span>£{totalCost}</span>
                  </div>
                </div>

                {/* Customer Name */}
<div style={styles.formGroup}>
  <label style={styles.label}>
    Full Name <span style={styles.required}>*</span>
  </label>

  <div style={{ position: "relative" }}>
    <User
      size={17}
      style={{
        position: "absolute",
        left: "13px",
        top: "50%",
        transform: "translateY(-50%)",
        color: "#98A2B3"
      }}
    />

    <input
      className="bf-input"
      type="text"
      name="name"
      value={formData.name}
      onChange={handleChange}
      placeholder="Enter your full name"
      autoComplete="name"
      style={{
        ...styles.input,
        paddingLeft: "40px",
        ...(errors.name ? styles.inputError : {})
      }}
    />
  </div>

  {errors.name && (
    <div style={styles.errorText}>
      {errors.name}
    </div>
  )}
</div>

                <div className="bf-two-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px", marginTop: "20px" }}>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      Date <span style={styles.required}>*</span>
                    </label>
                    <input
                      className="bf-input"
                      type="date"
                      name="bookingDate"
                      value={formData.bookingDate}
                      onChange={handleChange}
                      min={getTomorrowDate()}
                      style={{
                        ...styles.input,
                        ...(errors.bookingDate ? styles.inputError : {}),
                      }}
                    />
                    {errors.bookingDate && <div style={styles.errorText}>{errors.bookingDate}</div>}
                  </div>

                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      Time <span style={styles.required}>*</span>
                    </label>
                    <select
                      className="bf-input"
                      name="bookingTime"
                      value={formData.bookingTime}
                      onChange={handleChange}
                      style={{
                        ...styles.input,
                        ...(errors.bookingTime ? styles.inputError : {}),
                      }}
                    >
                      <option value="">Select a time</option>
                      {timeSlots.map(time => (
                        <option key={time} value={time}>{time}</option>
                      ))}
                    </select>
                    {errors.bookingTime && <div style={styles.errorText}>{errors.bookingTime}</div>}
                  </div>
                </div>

                <div className="bf-two-col" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "16px" }}>
                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      Phone number <span style={styles.required}>*</span>
                    </label>
                    <input
                      className="bf-input"
                      type="tel"
                      name="phone"
                      value={formData.phone}
                      onChange={handleChange}
                      placeholder="07700 900 000"
                      style={{
                        ...styles.input,
                        ...(errors.phone ? styles.inputError : {}),
                      }}
                    />
                    {errors.phone && <div style={styles.errorText}>{errors.phone}</div>}
                  </div>

                  <div style={styles.formGroup}>
                    <label style={styles.label}>
                      Email <span style={styles.required}>*</span>
                    </label>
                    <input
                      className="bf-input"
                      type="email"
                      name="email"
                      value={formData.email}
                      onChange={handleChange}
                      placeholder="john@example.com"
                      style={{
                        ...styles.input,
                        ...(errors.email ? styles.inputError : {}),
                      }}
                    />
                    {errors.email && <div style={styles.errorText}>{errors.email}</div>}
                  </div>
                </div>

                <div style={styles.buttonGroup}>
                  <button
                    type="button"
                    style={styles.backBtn}
                    onClick={handleBack}
                    onMouseEnter={(e) => e.currentTarget.style.borderColor = "#C7D2E0"}
                    onMouseLeave={(e) => e.currentTarget.style.borderColor = "#E4E8EE"}
                  >
                    Back
                  </button>
                  <button
                    type="submit"
                    style={styles.submitBtn}
                    disabled={loading}
                    onMouseEnter={(e) => { if (!loading) e.currentTarget.style.backgroundColor = "#1D4ED8"; }}
                    onMouseLeave={(e) => { e.currentTarget.style.backgroundColor = "#2563EB"; }}
                  >
                    {loading ? (
                      <>
                        <Loader2 size={19} className="spinner" />
                        Booking...
                      </>
                    ) : (
                      <>
                        <CheckCircle size={19} />
                        Book your wash now (£{totalCost})
                      </>
                    )}
                  </button>
                </div>
              </>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default BookingForm;