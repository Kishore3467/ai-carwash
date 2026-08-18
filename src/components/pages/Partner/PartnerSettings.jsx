import React, { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import api from "../../../services/api";
import { AuthContext } from '../../../context/AuthContext';
import {
  ArrowLeft,
  Settings,
  Save,
  AlertCircle,
  Loader2,
  Store,
  Phone,
  Mail,
  Globe,
  MapPin,
  Clock,
  DollarSign
} from 'lucide-react';

const PartnerSettings = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [profile, setProfile] = useState(null);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    businessName: '',
    contactPhone: '',
    contactEmail: '',
    website: '',
    description: '',
    businessAddress: {
      street: '',
      city: '',
      postcode: '',
      country: 'United Kingdom'
    },
    operatingHours: {
      monday: { open: '09:00', close: '17:00', isOpen: true },
      tuesday: { open: '09:00', close: '17:00', isOpen: true },
      wednesday: { open: '09:00', close: '17:00', isOpen: true },
      thursday: { open: '09:00', close: '17:00', isOpen: true },
      friday: { open: '09:00', close: '17:00', isOpen: true },
      saturday: { open: '09:00', close: '17:00', isOpen: false },
      sunday: { open: '09:00', close: '17:00', isOpen: false }
    }
  });

  useEffect(() => {
    if (!isAuthenticated) {
      navigate('/login');
      return;
    }
    fetchProfile();
  }, [isAuthenticated]);

  const fetchProfile = async () => {
    try {
      const token = sessionStorage.getItem('authToken');
      const response = await api.get('/api/partner/profile', {
        headers: {
          'Authorization': token ? `Bearer ${token}` : undefined
        },
        withCredentials: true
      });

      if (response.data.success) {
        const data = response.data.data;
        setProfile(data);
        setFormData({
          businessName: data.businessName || '',
          contactPhone: data.contactPhone || '',
          contactEmail: data.contactEmail || '',
          website: data.website || '',
          description: data.description || '',
          businessAddress: data.businessAddress || {
            street: '',
            city: '',
            postcode: '',
            country: 'United Kingdom'
          },
          operatingHours: data.operatingHours || formData.operatingHours
        });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      setError('Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleAddressChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      businessAddress: {
        ...prev.businessAddress,
        [name]: value
      }
    }));
  };

  const handleHoursChange = (day, field, value) => {
    setFormData(prev => ({
      ...prev,
      operatingHours: {
        ...prev.operatingHours,
        [day]: {
          ...prev.operatingHours[day],
          [field]: value
        }
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setSuccess(false);

    try {
      const token = sessionStorage.getItem('authToken');
      const response = await api.put('/api/partner/profile', formData, {
        headers: {
          'Authorization': token ? `Bearer ${token}` : undefined
        },
        withCredentials: true
      });

      if (response.data.success) {
        setSuccess(true);
        setProfile(response.data.data);
        setTimeout(() => setSuccess(false), 3000);
      }
    } catch (error) {
      console.error('Error saving profile:', error);
      setError(error.response?.data?.message || 'Failed to save settings');
    } finally {
      setSaving(false);
    }
  };

  const styles = {
    container: {
      minHeight: '100vh',
      backgroundColor: '#F8FAFC',
      padding: '24px',
      marginTop: '80px'
    },
    header: {
      display: 'flex',
      alignItems: 'center',
      gap: '16px',
      marginBottom: '24px'
    },
    backLink: {
      display: 'inline-flex',
      alignItems: 'center',
      gap: '8px',
      color: '#64748B',
      textDecoration: 'none',
      fontSize: '14px',
      fontWeight: '500',
      padding: '8px 16px',
      backgroundColor: '#ffffff',
      borderRadius: '8px',
      border: '1px solid #E2E8F0'
    },
    title: {
      fontSize: '24px',
      fontWeight: '700',
      color: '#0F172A',
      margin: 0
    },
    subtitle: {
      fontSize: '14px',
      color: '#64748B',
      marginTop: '4px'
    },
    card: {
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      border: '1px solid #E2E8F0',
      padding: '24px',
      maxWidth: '800px'
    },
    formGroup: {
      marginBottom: '20px'
    },
    label: {
      display: 'block',
      fontSize: '14px',
      fontWeight: '500',
      color: '#0F172A',
      marginBottom: '6px'
    },
    input: {
      width: '100%',
      padding: '10px 14px',
      border: '2px solid #E2E8F0',
      borderRadius: '8px',
      fontSize: '14px',
      transition: 'all 0.2s',
      backgroundColor: '#F8FAFC',
      outline: 'none',
      color: '#0F172A'
    },
    textarea: {
      width: '100%',
      padding: '10px 14px',
      border: '2px solid #E2E8F0',
      borderRadius: '8px',
      fontSize: '14px',
      transition: 'all 0.2s',
      backgroundColor: '#F8FAFC',
      outline: 'none',
      color: '#0F172A',
      minHeight: '100px',
      resize: 'vertical',
      fontFamily: 'inherit'
    },
    grid2: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '16px'
    },
    grid3: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr 1fr',
      gap: '12px'
    },
    saveBtn: {
      padding: '12px 32px',
      backgroundColor: '#2563EB',
      color: '#ffffff',
      border: 'none',
      borderRadius: '8px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer',
      transition: 'all 0.2s',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    errorMessage: {
      padding: '12px 16px',
      backgroundColor: '#FEF2F2',
      border: '1px solid #FECACA',
      borderRadius: '8px',
      color: '#DC2626',
      fontSize: '14px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginBottom: '16px'
    },
    successMessage: {
      padding: '12px 16px',
      backgroundColor: '#D1FAE5',
      border: '1px solid #6EE7B7',
      borderRadius: '8px',
      color: '#065F46',
      fontSize: '14px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginBottom: '16px'
    },
    hoursRow: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      padding: '8px 0',
      borderBottom: '1px solid #F1F5F9'
    },
    hoursDay: {
      width: '80px',
      fontWeight: '500',
      fontSize: '14px',
      color: '#0F172A'
    },
    hoursInput: {
      padding: '6px 10px',
      border: '1px solid #E2E8F0',
      borderRadius: '6px',
      fontSize: '13px',
      width: '80px',
      backgroundColor: '#F8FAFC'
    },
    hoursCheckbox: {
      width: '18px',
      height: '18px',
      cursor: 'pointer',
      accentColor: '#2563EB'
    }
  };

  if (loading) {
    return (
      <div style={styles.container}>
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '400px' }}>
          <Loader2 size={40} style={{ animation: 'spin 1s linear infinite', color: '#2563EB' }} />
          <span style={{ marginLeft: '12px', color: '#64748B' }}>Loading settings...</span>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <Link to="/partner/dashboard" style={styles.backLink}>
          <ArrowLeft size={16} /> Back to Dashboard
        </Link>
        <div>
          <h1 style={styles.title}>
            <Settings size={24} color="#2563EB" style={{ display: 'inline', marginRight: '8px' }} />
            Partner Settings
          </h1>
          <p style={styles.subtitle}>Manage your business profile and preferences</p>
        </div>
      </div>

      <div style={styles.card}>
        <form onSubmit={handleSubmit}>
          {error && (
            <div style={styles.errorMessage}>
              <AlertCircle size={18} />
              <span>{error}</span>
            </div>
          )}

          {success && (
            <div style={styles.successMessage}>
              <Save size={18} />
              <span>Settings saved successfully!</span>
            </div>
          )}

          <div style={styles.formGroup}>
            <label style={styles.label}>Business Name</label>
            <input
              type="text"
              name="businessName"
              value={formData.businessName}
              onChange={handleChange}
              style={styles.input}
              required
            />
          </div>

          <div style={styles.grid2}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Phone</label>
              <input
                type="tel"
                name="contactPhone"
                value={formData.contactPhone}
                onChange={handleChange}
                style={styles.input}
                required
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Email</label>
              <input
                type="email"
                name="contactEmail"
                value={formData.contactEmail}
                onChange={handleChange}
                style={styles.input}
                required
              />
            </div>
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
            />
          </div>

          <div style={styles.formGroup}>
            <label style={styles.label}>Description</label>
            <textarea
              name="description"
              value={formData.description}
              onChange={handleChange}
              style={styles.textarea}
              placeholder="Tell customers about your business..."
            />
          </div>

          <h3 style={{ fontSize: '16px', fontWeight: '600', margin: '20px 0 12px', color: '#0F172A' }}>
            <MapPin size={16} style={{ display: 'inline', marginRight: '8px' }} />
            Business Address
          </h3>

          <div style={styles.grid2}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Street</label>
              <input
                type="text"
                name="street"
                value={formData.businessAddress.street}
                onChange={handleAddressChange}
                style={styles.input}
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>City</label>
              <input
                type="text"
                name="city"
                value={formData.businessAddress.city}
                onChange={handleAddressChange}
                style={styles.input}
              />
            </div>
          </div>

          <div style={styles.grid2}>
            <div style={styles.formGroup}>
              <label style={styles.label}>Postcode</label>
              <input
                type="text"
                name="postcode"
                value={formData.businessAddress.postcode}
                onChange={handleAddressChange}
                style={styles.input}
              />
            </div>
            <div style={styles.formGroup}>
              <label style={styles.label}>Country</label>
              <input
                type="text"
                name="country"
                value={formData.businessAddress.country}
                onChange={handleAddressChange}
                style={styles.input}
              />
            </div>
          </div>

          <h3 style={{ fontSize: '16px', fontWeight: '600', margin: '20px 0 12px', color: '#0F172A' }}>
            <Clock size={16} style={{ display: 'inline', marginRight: '8px' }} />
            Operating Hours
          </h3>

          {Object.entries(formData.operatingHours).map(([day, hours]) => (
            <div key={day} style={styles.hoursRow}>
              <span style={styles.hoursDay}>{day.charAt(0).toUpperCase() + day.slice(1)}</span>
              <input
                type="time"
                value={hours.open}
                onChange={(e) => handleHoursChange(day, 'open', e.target.value)}
                style={styles.hoursInput}
                disabled={!hours.isOpen}
              />
              <span style={{ color: '#64748B' }}>to</span>
              <input
                type="time"
                value={hours.close}
                onChange={(e) => handleHoursChange(day, 'close', e.target.value)}
                style={styles.hoursInput}
                disabled={!hours.isOpen}
              />
              <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#0F172A' }}>
                <input
                  type="checkbox"
                  checked={hours.isOpen}
                  onChange={(e) => handleHoursChange(day, 'isOpen', e.target.checked)}
                  style={styles.hoursCheckbox}
                />
                Open
              </label>
            </div>
          ))}

          <div style={{ marginTop: '24px' }}>
            <button
              type="submit"
              style={styles.saveBtn}
              disabled={saving}
              onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1D4ED8'}
              onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2563EB'}
            >
              {saving ? (
                <>
                  <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={20} />
                  Save Settings
                </>
              )}
            </button>
          </div>
        </form>
      </div>

      <style>
        {`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}
      </style>
    </div>
  );
};

export default PartnerSettings;