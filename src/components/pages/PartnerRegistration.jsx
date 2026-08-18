import React, { useState, useContext } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import api from "../../services/api";
import { AuthContext } from '../../context/AuthContext';
import AddressSearchWithMap from '../AddressSearchWithMap';
import {
  Building2,
  MapPin,
  AlertCircle,
  CheckCircle,
  Loader2,
  ArrowLeft,
  Plus,
  Trash2,
  Eye,
  EyeOff,
  Navigation,
  Rocket,
  Clock3,
  LogIn,
  FileCheck2,
} from 'lucide-react';

const PartnerRegistration = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { loading: authLoading } = useContext(AuthContext);
  const [loading, setLoading] = useState(false);
  const [step, setStep] = useState(1);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [addressSelected, setAddressSelected] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [submissionData, setSubmissionData] = useState(null);

  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    password: '',
    businessName: '',
    businessType: 'car_wash',
    businessAddress: {
      street: '',
      city: '',
      postcode: '',
      country: 'United Kingdom',
      coordinates: { latitude: '', longitude: '' },
    },
    contactPhone: '',
    contactEmail: '',
    website: '',
    description: '',
    servicesOffered: [
      { name: 'Basic Wash', price: 20, description: 'Exterior wash', duration: 30 },
      { name: 'Full Detail', price: 50, description: 'Complete interior and exterior', duration: 60 },
    ],
    operatingHours: {
      monday: { open: '09:00', close: '17:00', isOpen: true },
      tuesday: { open: '09:00', close: '17:00', isOpen: true },
      wednesday: { open: '09:00', close: '17:00', isOpen: true },
      thursday: { open: '09:00', close: '17:00', isOpen: true },
      friday: { open: '09:00', close: '17:00', isOpen: true },
      saturday: { open: '09:00', close: '17:00', isOpen: false },
      sunday: { open: '09:00', close: '17:00', isOpen: false },
    },
    capacity: { maxBookingsPerDay: 20, maxConcurrentBookings: 3 },
  });

  const businessTypes = [
    { value: 'car_wash', label: 'Car Wash' },
    { value: 'detailing', label: 'Detailing' },
    { value: 'mobile_wash', label: 'Mobile Wash' },
    { value: 'self_service', label: 'Self Service' },
    { value: 'other', label: 'Other' },
  ];

  const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
  const dayLabels = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (name.includes('.')) {
      const [parent, child] = name.split('.');
      setFormData((prev) => ({ ...prev, [parent]: { ...prev[parent], [child]: value } }));
    } else {
      setFormData((prev) => ({ ...prev, [name]: value }));
    }
  };

  const handleAddressSelect = (addressData) => {
    const street = addressData.line1 || addressData.street || addressData.address_line1 || addressData.formatted || '';
    const city = addressData.town || addressData.city || '';
    const postcode = addressData.postcode || '';

    setFormData((prev) => ({
      ...prev,
      businessAddress: {
        ...prev.businessAddress,
        street,
        city,
        postcode,
        country: addressData.country || 'United Kingdom',
        coordinates: {
          latitude: addressData.coordinates?.lat || addressData.latitude || '',
          longitude: addressData.coordinates?.lng || addressData.longitude || '',
        },
      },
    }));

    setAddressSelected(true);
  };

  const handleAddressInputChange = (value) => {
    setFormData((prev) => ({
      ...prev,
      businessAddress: { ...prev.businessAddress, street: value },
    }));
  };

  const handleServiceChange = (index, field, value) => {
    const updatedServices = [...formData.servicesOffered];
    updatedServices[index] = { ...updatedServices[index], [field]: value };
    setFormData((prev) => ({ ...prev, servicesOffered: updatedServices }));
  };

  const addService = () => {
    setFormData((prev) => ({
      ...prev,
      servicesOffered: [...prev.servicesOffered, { name: '', price: 0, description: '', duration: 30 }],
    }));
  };

  const removeService = (index) => {
    if (formData.servicesOffered.length <= 1) {
      setError('You must have at least one service');
      return;
    }
    const updatedServices = formData.servicesOffered.filter((_, i) => i !== index);
    setFormData((prev) => ({ ...prev, servicesOffered: updatedServices }));
  };

  const handleOperatingHoursChange = (day, field, value) => {
    setFormData((prev) => ({
      ...prev,
      operatingHours: { ...prev.operatingHours, [day]: { ...prev.operatingHours[day], [field]: value } },
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    if (!formData.firstName.trim()) {
      setError('First name is required');
      setLoading(false);
      return;
    }
    if (!formData.lastName.trim()) {
      setError('Last name is required');
      setLoading(false);
      return;
    }
    if (!formData.password || formData.password.length < 8) {
      setError('Password must be at least 8 characters');
      setLoading(false);
      return;
    }
    if (!formData.businessName.trim()) {
      setError('Business name is required');
      setLoading(false);
      return;
    }
    if (
      !formData.businessAddress.street.trim() ||
      !formData.businessAddress.city.trim() ||
      !formData.businessAddress.postcode.trim()
    ) {
      setError('Full business address is required');
      setLoading(false);
      return;
    }
    if (!formData.contactPhone.trim()) {
      setError('Contact phone is required');
      setLoading(false);
      return;
    }
    if (!formData.contactEmail.trim()) {
      setError('Contact email is required');
      setLoading(false);
      return;
    }
    const hasEmptyService = formData.servicesOffered.some((s) => !s.name.trim() || s.price <= 0);
    if (hasEmptyService) {
      setError('Please fill in all service details with valid prices');
      setLoading(false);
      return;
    }

try {
  const response = await api.post('/api/partner/register/public', formData);

      if (response.data.success) {
        setSubmissionData({
          email: formData.contactEmail,
          businessName: formData.businessName,
          timestamp: new Date().toLocaleString(),
        });
        setSuccess(true);
        setLoading(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      } else {
        setError(response.data.message || 'Failed to register as partner');
        setLoading(false);
      }
    } catch (error) {
      console.error('Partner registration error:', error);
      setLoading(false);

      if (error.response) {
        if (error.response.status === 400) {
          setError(error.response.data.message || 'Please check your form data');
        } else if (error.response.status === 401) {
          setError('Please login to continue');
          setTimeout(() => navigate('/login', { state: { from: location.pathname } }), 2000);
        } else if (error.response.status === 409) {
          const errorData = error.response.data;
          const field = errorData.field;
          const value = errorData.value;
          const message = errorData.message || 'This email or phone is already registered';

          if (field === 'phone') {
            setError(`Phone number "${value}" is already registered. Please use a different phone number or login.`);
          } else if (field === 'email') {
            setError(`Email "${value}" is already registered. Please use a different email or login.`);
          } else if (errorData.data?.hasPartner) {
            setError(`You already have a partner profile. Status: ${errorData.data.status}. Please login to continue.`);
          } else if (errorData.data?.isRegistered) {
            setError('This email or phone is already registered. Please login to apply as a partner.');
          } else {
            setError(message);
          }
        } else if (error.response.status === 500) {
          setError('Server error. Please try again later.');
        } else {
          setError(error.response.data?.message || 'Failed to register as partner');
        }
      } else if (error.request) {
        setError('Network error. Please check your connection and try again.');
      } else {
        setError(error.message || 'Failed to register as partner');
      }
    }
  };

  const handleGoToLogin = () => {
    navigate('/', {
      state: {
        message: 'Partner registration successful! Please login to continue.',
        email: submissionData?.email || formData.contactEmail,
      },
    });
  };

  const handleStayHere = () => setSuccess(true);

  const styles = {
    page: {
      minHeight: '100vh',
      backgroundColor: '#F7F8FA',
      fontFamily: "'DM Sans', sans-serif",
      padding: '36px 20px 64px',
      marginTop: '60px',
      textAlign: 'left',
    },
    wrapper: {
      maxWidth: '760px',
      margin: '0 auto',
      backgroundColor: '#FFFFFF',
      borderRadius: '20px',
      boxShadow: '0 4px 24px rgba(16,24,40,0.06)',
      padding: '36px',
      border: '1px solid #EEF1F5',
    },
    backButton: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      color: '#667085',
      textDecoration: 'none',
      fontSize: '13.5px',
      fontWeight: '600',
      cursor: 'pointer',
      border: 'none',
      background: 'none',
      padding: '0',
      marginBottom: '20px',
      transition: 'color 0.15s ease',
    },
    header: {
      marginBottom: '26px',
    },
    titleRow: {
      display: 'flex',
      alignItems: 'center',
      gap: '14px',
      marginBottom: '8px',
    },
    titleIcon: {
      width: '46px',
      height: '46px',
      borderRadius: '14px',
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
    progressBar: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      marginBottom: '28px',
      padding: '16px 18px',
      backgroundColor: '#F7F8FA',
      borderRadius: '14px',
      border: '1px solid #EEF1F5',
    },
    stepIndicator: {
      display: 'flex',
      alignItems: 'center',
      gap: '9px',
    },
    stepNumber: {
      width: '30px',
      height: '30px',
      borderRadius: '50%',
      backgroundColor: '#2563EB',
      color: '#FFFFFF',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '13px',
      fontWeight: '700',
      flexShrink: 0,
      transition: 'background-color 0.2s ease',
    },
    stepNumberDone: {
      backgroundColor: '#DBEAFE',
      color: '#2563EB',
    },
    stepNumberInactive: {
      backgroundColor: '#E4E8EE',
      color: '#98A2B3',
    },
    stepLabel: {
      fontSize: '13px',
      fontWeight: '700',
      color: '#0F172A',
      whiteSpace: 'nowrap',
    },
    stepLabelInactive: {
      color: '#98A2B3',
      fontWeight: '600',
    },
    stepLine: {
      flex: '1',
      height: '2px',
      backgroundColor: '#E4E8EE',
      borderRadius: '2px',
    },
    stepLineActive: {
      backgroundColor: '#2563EB',
    },
    stepTitle: {
      fontSize: '17px',
      fontWeight: '800',
      color: '#0F172A',
      marginBottom: '20px',
      letterSpacing: '-0.01em',
    },
    formGroup: {
      marginBottom: '20px',
    },
    label: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontSize: '13px',
      fontWeight: '700',
      color: '#374151',
      marginBottom: '7px',
    },
    required: {
      color: '#EF4444',
      marginLeft: '2px',
    },
    input: {
      width: '100%',
      padding: '11px 14px',
      fontSize: '13.5px',
      border: '1.5px solid #E4E8EE',
      borderRadius: '10px',
      outline: 'none',
      transition: 'border-color 0.15s ease',
      backgroundColor: '#FFFFFF',
      color: '#101828',
      fontFamily: 'inherit',
    },
    textarea: {
      width: '100%',
      padding: '11px 14px',
      fontSize: '13.5px',
      border: '1.5px solid #E4E8EE',
      borderRadius: '10px',
      outline: 'none',
      transition: 'border-color 0.15s ease',
      backgroundColor: '#FFFFFF',
      color: '#101828',
      minHeight: '100px',
      resize: 'vertical',
      fontFamily: 'inherit',
    },
    select: {
      width: '100%',
      padding: '11px 14px',
      fontSize: '13.5px',
      border: '1.5px solid #E4E8EE',
      borderRadius: '10px',
      outline: 'none',
      transition: 'border-color 0.15s ease',
      backgroundColor: '#FFFFFF',
      color: '#101828',
      cursor: 'pointer',
    },
    row: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '14px',
    },
    // Map / address block — the "professional" container the person asked for
    mapCard: {
      borderRadius: '16px',
      border: '1.5px solid #E4E8EE',
      overflow: 'hidden',
      backgroundColor: '#ffffff',
    },
    mapCardHeader: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      padding: '12px 16px',
      borderBottom: '1px solid #EEF1F5',
      backgroundColor: '#F7F8FA',
    },
    mapCardHeaderText: {
      fontSize: '12px',
      fontWeight: '700',
      color: '#667085',
      textTransform: 'uppercase',
      letterSpacing: '0.04em',
    },
    serviceCard: {
      backgroundColor: '#F7F8FA',
      padding: '16px',
      borderRadius: '14px',
      border: '1px solid #EEF1F5',
      marginBottom: '12px',
    },
    serviceHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '12px',
    },
    serviceTitle: {
      fontSize: '12.5px',
      fontWeight: '700',
      color: '#0F172A',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
    },
    serviceBadge: {
      width: '22px',
      height: '22px',
      borderRadius: '7px',
      backgroundColor: '#DBEAFE',
      color: '#2563EB',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '11px',
      fontWeight: '700',
    },
    dayRow: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '10px 4px',
      borderBottom: '1px solid #F1F4F8',
      flexWrap: 'wrap',
    },
    dayLabel: {
      width: '92px',
      fontSize: '13.5px',
      fontWeight: '700',
      color: '#374151',
    },
    timeInput: {
      width: '84px',
      padding: '7px 10px',
      fontSize: '12.5px',
      border: '1.5px solid #E4E8EE',
      borderRadius: '8px',
      outline: 'none',
    },
    checkbox: {
      marginRight: '6px',
      cursor: 'pointer',
      accentColor: '#2563EB',
      width: '15px',
      height: '15px',
    },
    checkboxLabel: {
      fontSize: '13px',
      color: '#374151',
      cursor: 'pointer',
      fontWeight: '600',
    },
    errorMessage: {
      padding: '12px 16px',
      backgroundColor: '#FEF2F2',
      border: '1.5px solid #FCD3D3',
      borderRadius: '12px',
      color: '#DC2626',
      fontSize: '13.5px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginBottom: '18px',
      fontWeight: '600',
    },
    successMessage: {
      padding: '40px 32px',
      backgroundColor: '#F0FDF4',
      border: '1.5px solid #BBF7D0',
      borderRadius: '18px',
      textAlign: 'center',
    },
    successIconCircle: {
      width: '64px',
      height: '64px',
      borderRadius: '50%',
      backgroundColor: '#D1FAE5',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      margin: '0 auto 16px',
    },
    successTitle: {
      fontSize: '21px',
      fontWeight: '800',
      marginBottom: '8px',
      color: '#0F172A',
    },
    successSubtitle: {
      fontSize: '14px',
      color: '#475569',
      marginBottom: '4px',
    },
    successDetails: {
      marginTop: '22px',
      padding: '16px 18px',
      backgroundColor: '#FFFFFF',
      borderRadius: '14px',
      border: '1px solid #E2E8F0',
      textAlign: 'left',
    },
    successDetailItem: {
      display: 'flex',
      justifyContent: 'space-between',
      padding: '9px 0',
      borderBottom: '1px solid #F1F5F9',
      fontSize: '13.5px',
    },
    successDetailLabel: {
      color: '#667085',
      fontWeight: '600',
    },
    successDetailValue: {
      color: '#0F172A',
      fontWeight: '700',
    },
    successActions: {
      display: 'flex',
      gap: '12px',
      marginTop: '24px',
      justifyContent: 'center',
      flexWrap: 'wrap',
    },
    buttonGroup: {
      display: 'flex',
      gap: '12px',
      marginTop: '28px',
    },
    button: {
      padding: '12px 28px',
      fontSize: '14px',
      fontWeight: '700',
      border: 'none',
      borderRadius: '12px',
      cursor: 'pointer',
      transition: 'background-color 0.15s ease',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      justifyContent: 'center',
    },
    primaryButton: {
      backgroundColor: '#2563EB',
      color: '#FFFFFF',
      flex: '1',
      boxShadow: '0 2px 8px rgba(37,99,235,0.24)',
    },
    primaryButtonDisabled: {
      backgroundColor: '#93C5FD',
      color: '#FFFFFF',
      cursor: 'not-allowed',
    },
    secondaryButton: {
      backgroundColor: '#F1F4F8',
      color: '#374151',
      padding: '12px 22px',
    },
    dangerButton: {
      backgroundColor: '#FEF2F2',
      color: '#DC2626',
      padding: '7px 10px',
      fontSize: '13px',
    },
    addButton: {
      backgroundColor: '#EFF4FF',
      color: '#2563EB',
      padding: '9px 16px',
      fontSize: '13px',
      fontWeight: '700',
      border: '1.5px dashed #93B4F5',
      borderRadius: '10px',
      cursor: 'pointer',
      transition: 'background-color 0.15s ease',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '7px',
    },
    addressSummary: {
      padding: '14px 16px',
      backgroundColor: '#F7F8FA',
      borderRadius: '12px',
      marginTop: '12px',
      border: '1px solid #EEF1F5',
    },
    addressSummaryLabel: {
      fontSize: '11px',
      fontWeight: '700',
      color: '#98A2B3',
      textTransform: 'uppercase',
      letterSpacing: '0.04em',
      marginBottom: '4px',
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
    },
    addressSummaryText: {
      fontSize: '13.5px',
      color: '#101828',
      fontWeight: '600',
    },
    addressSummaryCoords: {
      fontSize: '11.5px',
      color: '#98A2B3',
      marginTop: '4px',
    },
    addressSelectedBadge: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
      padding: '2px 10px',
      backgroundColor: '#DBEAFE',
      color: '#1D4ED8',
      borderRadius: '50px',
      fontSize: '11px',
      fontWeight: '700',
      marginLeft: '8px',
    },
    stayButton: {
      backgroundColor: '#ffffff',
      color: '#0F172A',
      border: '1.5px solid #E4E8EE',
      padding: '12px 26px',
      borderRadius: '12px',
      fontSize: '13.5px',
      fontWeight: '700',
      cursor: 'pointer',
      transition: 'background-color 0.15s ease',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
    },
    loginButtonSuccess: {
      backgroundColor: '#2563EB',
      color: '#FFFFFF',
      padding: '12px 26px',
      border: 'none',
      borderRadius: '12px',
      fontSize: '13.5px',
      fontWeight: '700',
      cursor: 'pointer',
      transition: 'background-color 0.15s ease',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
    },
  };

  if (authLoading) {
    return (
      <div style={{ ...styles.page, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <div style={{ textAlign: 'center' }}>
          <Loader2 size={36} className="spinner" color="#2563EB" />
          <p style={{ marginTop: '14px', color: '#667085', fontSize: '13.5px' }}>Loading...</p>
        </div>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } } .spinner { animation: spin 1s linear infinite; }`}</style>
      </div>
    );
  }

  const renderStep1 = () => (
    <>
      <div style={styles.formGroup}>
        <label style={styles.label}>
          First name <span style={styles.required}>*</span>
        </label>
        <input
          type="text"
          name="firstName"
          value={formData.firstName}
          onChange={handleChange}
          style={styles.input}
          placeholder="Enter your first name"
          required
          onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
          onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
        />
      </div>

      <div style={styles.formGroup}>
        <label style={styles.label}>
          Last name <span style={styles.required}>*</span>
        </label>
        <input
          type="text"
          name="lastName"
          value={formData.lastName}
          onChange={handleChange}
          style={styles.input}
          placeholder="Enter your last name"
          required
          onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
          onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
        />
      </div>

      <div style={styles.formGroup}>
        <label style={styles.label}>
          Password <span style={styles.required}>*</span>
        </label>
        <div style={{ position: 'relative' }}>
          <input
            type={showPassword ? 'text' : 'password'}
            name="password"
            value={formData.password}
            onChange={handleChange}
            style={{ ...styles.input, paddingRight: '42px' }}
            placeholder="Create a password (min 8 characters)"
            required
            minLength="8"
            onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
            onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            style={{
              position: 'absolute',
              right: '12px',
              top: '50%',
              transform: 'translateY(-50%)',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              color: '#98A2B3',
              display: 'flex',
            }}
          >
            {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
          </button>
        </div>
        <small style={{ color: '#98A2B3', fontSize: '11.5px' }}>Password must be at least 8 characters long</small>
      </div>

      <div style={styles.formGroup}>
        <label style={styles.label}>
          Business name <span style={styles.required}>*</span>
        </label>
        <input
          type="text"
          name="businessName"
          value={formData.businessName}
          onChange={handleChange}
          style={styles.input}
          placeholder="Enter your business name"
          required
          onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
          onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
        />
      </div>

      <div style={styles.formGroup}>
        <label style={styles.label}>
          Business type <span style={styles.required}>*</span>
        </label>
        <select
          name="businessType"
          value={formData.businessType}
          onChange={handleChange}
          style={styles.select}
          onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
          onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
        >
          {businessTypes.map((type) => (
            <option key={type.value} value={type.value}>
              {type.label}
            </option>
          ))}
        </select>
      </div>

      <div style={styles.formGroup}>
        <label style={styles.label}>
          Business address <span style={styles.required}>*</span>
          {addressSelected && (
            <span style={styles.addressSelectedBadge}>
              <CheckCircle size={11} /> Address selected
            </span>
          )}
        </label>

        {/* Professional map/search container */}
        <div style={styles.mapCard}>
          <div style={styles.mapCardHeader}>
            <Navigation size={14} color="#2563EB" />
            <span style={styles.mapCardHeaderText}>Search &amp; pin your location</span>
          </div>
          <AddressSearchWithMap
            value={formData.businessAddress.street}
            onChange={handleAddressInputChange}
            onSelect={handleAddressSelect}
            placeholder="Start typing UK postcode or address..."
            mapHeight="260px"
            showMap={true}
          />
        </div>

        {formData.businessAddress.street && (
          <div style={styles.addressSummary}>
            <div style={styles.addressSummaryLabel}>
              <MapPin size={12} /> Selected address
            </div>
            <div style={styles.addressSummaryText}>
              {formData.businessAddress.street}
              {formData.businessAddress.city && `, ${formData.businessAddress.city}`}
              {formData.businessAddress.postcode && `, ${formData.businessAddress.postcode}`}
            </div>
            {(formData.businessAddress.coordinates.latitude || formData.businessAddress.coordinates.longitude) && (
              <div style={styles.addressSummaryCoords}>
                Coordinates: {formData.businessAddress.coordinates.latitude || 'N/A'},{' '}
                {formData.businessAddress.coordinates.longitude || 'N/A'}
              </div>
            )}
          </div>
        )}
      </div>
    </>
  );

  const renderStep2 = () => (
    <>
      <div style={styles.formGroup}>
        <label style={styles.label}>
          Contact phone <span style={styles.required}>*</span>
        </label>
        <input
          type="tel"
          name="contactPhone"
          value={formData.contactPhone}
          onChange={handleChange}
          style={styles.input}
          placeholder="+44 1234 567890"
          onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
          onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
        />
      </div>

      <div style={styles.formGroup}>
        <label style={styles.label}>
          Contact email <span style={styles.required}>*</span>
        </label>
        <input
          type="email"
          name="contactEmail"
          value={formData.contactEmail}
          onChange={handleChange}
          style={styles.input}
          placeholder="business@example.com"
          onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
          onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
        />
      </div>

      <div style={styles.formGroup}>
        <label style={styles.label}>Website</label>
        <input
          type="url"
          name="website"
          value={formData.website}
          onChange={handleChange}
          style={styles.input}
          placeholder="https://example.com"
          onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
          onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
        />
      </div>

      <div style={styles.formGroup}>
        <label style={styles.label}>Business description</label>
        <textarea
          name="description"
          value={formData.description}
          onChange={handleChange}
          style={styles.textarea}
          placeholder="Tell customers about your car wash services..."
          maxLength="1000"
          onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
          onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
        />
        <small style={{ color: '#98A2B3', fontSize: '11.5px' }}>{formData.description.length}/1000 characters</small>
      </div>
    </>
  );

  const renderStep3 = () => (
    <>
      <div style={styles.formGroup}>
        <label style={{ ...styles.label, marginBottom: '12px' }}>
          Services offered <span style={styles.required}>*</span>
        </label>
        {formData.servicesOffered.map((service, index) => (
          <div key={index} style={styles.serviceCard}>
            <div style={styles.serviceHeader}>
              <span style={styles.serviceTitle}>
                <span style={styles.serviceBadge}>{index + 1}</span>
                Service
              </span>
              <button
                type="button"
                onClick={() => removeService(index)}
                style={{ ...styles.button, ...styles.dangerButton }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FEE2E2')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#FEF2F2')}
              >
                <Trash2 size={15} />
              </button>
            </div>
            <div style={styles.row}>
              <input
                type="text"
                value={service.name}
                onChange={(e) => handleServiceChange(index, 'name', e.target.value)}
                style={styles.input}
                placeholder="Service name"
                onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
              />
              <input
                type="number"
                value={service.price}
                onChange={(e) => handleServiceChange(index, 'price', parseFloat(e.target.value))}
                style={styles.input}
                placeholder="Price (£)"
                min="0"
                step="0.01"
                onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
              />
            </div>
            <div style={{ ...styles.row, marginTop: '8px' }}>
              <input
                type="text"
                value={service.description}
                onChange={(e) => handleServiceChange(index, 'description', e.target.value)}
                style={styles.input}
                placeholder="Description"
                onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
              />
              <input
                type="number"
                value={service.duration}
                onChange={(e) => handleServiceChange(index, 'duration', parseInt(e.target.value))}
                style={styles.input}
                placeholder="Duration (min)"
                min="5"
                step="5"
                onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
              />
            </div>
          </div>
        ))}
        <button
          type="button"
          onClick={addService}
          style={styles.addButton}
          onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#DBEAFE')}
          onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#EFF4FF')}
        >
          <Plus size={15} /> Add service
        </button>
      </div>

      <div style={styles.formGroup}>
        <label style={styles.label}>Operating hours</label>
        {days.map((day, index) => (
          <div key={day} style={styles.dayRow}>
            <span style={styles.dayLabel}>{dayLabels[index]}</span>
            <input
              type="checkbox"
              checked={formData.operatingHours[day].isOpen}
              onChange={(e) => handleOperatingHoursChange(day, 'isOpen', e.target.checked)}
              style={styles.checkbox}
            />
            <label style={styles.checkboxLabel}>Open</label>
            {formData.operatingHours[day].isOpen && (
              <>
                <input
                  type="time"
                  value={formData.operatingHours[day].open}
                  onChange={(e) => handleOperatingHoursChange(day, 'open', e.target.value)}
                  style={styles.timeInput}
                  onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                  onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
                />
                <span style={{ color: '#98A2B3', fontSize: '12.5px' }}>to</span>
                <input
                  type="time"
                  value={formData.operatingHours[day].close}
                  onChange={(e) => handleOperatingHoursChange(day, 'close', e.target.value)}
                  style={styles.timeInput}
                  onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                  onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
                />
              </>
            )}
          </div>
        ))}
      </div>

      <div style={styles.formGroup}>
        <label style={styles.label}>Booking capacity</label>
        <div style={styles.row}>
          <div>
            <label style={{ fontSize: '11.5px', color: '#98A2B3', fontWeight: '600' }}>Max bookings per day</label>
            <input
              type="number"
              value={formData.capacity.maxBookingsPerDay}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  capacity: { ...prev.capacity, maxBookingsPerDay: parseInt(e.target.value) },
                }))
              }
              style={{ ...styles.input, marginTop: '5px' }}
              min="1"
              onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
              onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
            />
          </div>
          <div>
            <label style={{ fontSize: '11.5px', color: '#98A2B3', fontWeight: '600' }}>Max concurrent bookings</label>
            <input
              type="number"
              value={formData.capacity.maxConcurrentBookings}
              onChange={(e) =>
                setFormData((prev) => ({
                  ...prev,
                  capacity: { ...prev.capacity, maxConcurrentBookings: parseInt(e.target.value) },
                }))
              }
              style={{ ...styles.input, marginTop: '5px' }}
              min="1"
              onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
              onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
            />
          </div>
        </div>
      </div>
    </>
  );

  const renderCurrentStep = () => {
    switch (step) {
      case 1:
        return renderStep1();
      case 2:
        return renderStep2();
      case 3:
        return renderStep3();
      default:
        return null;
    }
  };

  const getStepTitle = () => {
    switch (step) {
      case 1:
        return 'Account & business information';
      case 2:
        return 'Contact & details';
      case 3:
        return 'Services & hours';
      default:
        return '';
    }
  };

  if (success) {
    return (
      <div style={styles.page}>
        <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');`}</style>
        <div style={styles.wrapper}>
          <div style={styles.successMessage}>
            <div style={styles.successIconCircle}>
              <FileCheck2 size={30} color="#059669" />
            </div>
            <div style={styles.successTitle}>Application submitted successfully</div>
            <p style={styles.successSubtitle}>Your application has been received and is being reviewed.</p>

            <div style={styles.successDetails}>
              <div style={styles.successDetailItem}>
                <span style={styles.successDetailLabel}>Business name</span>
                <span style={styles.successDetailValue}>{submissionData?.businessName || formData.businessName}</span>
              </div>
              <div style={styles.successDetailItem}>
                <span style={styles.successDetailLabel}>Contact email</span>
                <span style={styles.successDetailValue}>{submissionData?.email || formData.contactEmail}</span>
              </div>
              <div style={styles.successDetailItem}>
                <span style={styles.successDetailLabel}>Submitted on</span>
                <span style={styles.successDetailValue}>{submissionData?.timestamp || new Date().toLocaleString()}</span>
              </div>
              <div style={{ ...styles.successDetailItem, borderBottom: 'none' }}>
                <span style={styles.successDetailLabel}>Status</span>
                <span style={{ ...styles.successDetailValue, color: '#059669', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Clock3 size={13} /> Pending review
                </span>
              </div>
            </div>

            <p
              style={{
                marginTop: '18px',
                fontSize: '13px',
                color: '#475569',
                backgroundColor: '#FFFFFF',
                padding: '12px 14px',
                borderRadius: '12px',
                border: '1px solid #E2E8F0',
              }}
            >
              We'll review your application within 24–48 hours. You'll receive a notification once your account is approved.
            </p>

            <div style={styles.successActions}>
              <button
                onClick={handleStayHere}
                style={styles.stayButton}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#F8FAFC')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#ffffff')}
              >
                Stay on page
              </button>

              <button
                onClick={handleGoToLogin}
                style={styles.loginButtonSuccess}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1D4ED8')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#2563EB')}
              >
                <LogIn size={15} /> Go to login
              </button>
            </div>

            <p style={{ marginTop: '16px', fontSize: '12px', color: '#98A2B3' }}>
              You can login after your application is approved
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        .spinner { animation: spin 1s linear infinite; }
      `}</style>
      <div style={styles.wrapper}>
        <button
          onClick={() => navigate(-1)}
          style={styles.backButton}
          onMouseEnter={(e) => (e.currentTarget.style.color = '#0F172A')}
          onMouseLeave={(e) => (e.currentTarget.style.color = '#667085')}
        >
          <ArrowLeft size={16} /> Back
        </button>

        <div style={styles.header}>
          <div style={styles.titleRow}>
            <div style={styles.titleIcon}>
              <Building2 size={22} color="#2563EB" />
            </div>
            <div>
              <h1 style={styles.title}>Become a partner</h1>
              <p style={styles.subtitle}>Join our platform and start growing your car wash business</p>
            </div>
          </div>
        </div>

        {error && (
          <div style={styles.errorMessage}>
            <AlertCircle size={17} />
            <span style={{ flex: 1 }}>{error}</span>
            {error.includes('already registered') && (
              <button
                onClick={() => navigate('/login', { state: { from: location.pathname } })}
                style={{
                  padding: '5px 13px',
                  backgroundColor: '#2563EB',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '12px',
                  fontWeight: '700',
                }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1D4ED8')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#2563EB')}
              >
                Login
              </button>
            )}
          </div>
        )}

        <div style={styles.progressBar}>
          {[1, 2, 3].map((num) => (
            <React.Fragment key={num}>
              <div style={styles.stepIndicator}>
                <div
                  style={{
                    ...styles.stepNumber,
                    ...(num < step ? styles.stepNumberDone : num > step ? styles.stepNumberInactive : {}),
                  }}
                >
                  {num < step ? <CheckCircle size={15} /> : num}
                </div>
                <span style={{ ...styles.stepLabel, ...(num !== step ? styles.stepLabelInactive : {}) }}>
                  {num === 1 ? 'Account & business' : num === 2 ? 'Contact & details' : 'Services'}
                </span>
              </div>
              {num < 3 && <div style={{ ...styles.stepLine, ...(num < step ? styles.stepLineActive : {}) }} />}
            </React.Fragment>
          ))}
        </div>

        <h2 style={styles.stepTitle}>{getStepTitle()}</h2>

        <form onSubmit={handleSubmit}>
          {renderCurrentStep()}

          <div style={styles.buttonGroup}>
            {step > 1 && (
              <button
                type="button"
                onClick={() => setStep(step - 1)}
                style={{ ...styles.button, ...styles.secondaryButton }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#E4E8EE')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#F1F4F8')}
              >
                Previous
              </button>
            )}
            {step < 3 ? (
              <button
                type="button"
                onClick={() => setStep(step + 1)}
                style={{ ...styles.button, ...styles.primaryButton }}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1D4ED8')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#2563EB')}
              >
                Next step
              </button>
            ) : (
              <button
                type="submit"
                disabled={loading}
                style={{ ...styles.button, ...(loading ? styles.primaryButtonDisabled : styles.primaryButton) }}
                onMouseEnter={(e) => {
                  if (!loading) e.currentTarget.style.backgroundColor = '#1D4ED8';
                }}
                onMouseLeave={(e) => {
                  if (!loading) e.currentTarget.style.backgroundColor = '#2563EB';
                }}
              >
                {loading ? (
                  <>
                    <Loader2 size={17} className="spinner" />
                    Submitting...
                  </>
                ) : (
                  <>
                    <Rocket size={16} />
                    Submit application
                  </>
                )}
              </button>
            )}
          </div>
        </form>
      </div>
    </div>
  );
};

export default PartnerRegistration;