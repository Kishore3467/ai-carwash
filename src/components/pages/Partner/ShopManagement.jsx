import React, { useState, useEffect, useContext, useRef } from 'react';
import { AuthContext } from '../../../context/AuthContext';
import api from "../../../services/api";
import {
  Store,
  Save,
  Plus,
  Edit2,
  Trash2,
  Camera,
  Image,
  Users,
  Clock,
  DollarSign,
  Loader2,
  AlertCircle,
  CheckCircle,
  Upload,
  UserPlus,
  UserCheck,
  Info,
} from 'lucide-react';

const ShopManagement = () => {
  const { user } = useContext(AuthContext);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [shopData, setShopData] = useState(null);
  const [activeTab, setActiveTab] = useState('basic');
  const [uploading, setUploading] = useState(false);
  const fileInputRef = useRef(null);

  const [allStaff, setAllStaff] = useState([]);
  const [staffLoading, setStaffLoading] = useState(false);
  const [showStaffSelector, setShowStaffSelector] = useState(false);
  const [selectedStaffIds, setSelectedStaffIds] = useState([]);

  const [workingHours, setWorkingHours] = useState({
    monday: { open: '09:00', close: '17:00', isOpen: true },
    tuesday: { open: '09:00', close: '17:00', isOpen: true },
    wednesday: { open: '09:00', close: '17:00', isOpen: true },
    thursday: { open: '09:00', close: '17:00', isOpen: true },
    friday: { open: '09:00', close: '17:00', isOpen: true },
    saturday: { open: '09:00', close: '17:00', isOpen: false },
    sunday: { open: '09:00', close: '17:00', isOpen: false },
  });
  const [hoursSaving, setHoursSaving] = useState(false);

  const [formData, setFormData] = useState({
    businessName: '',
    businessType: 'car_wash',
    businessAddress: { street: '', city: '', postcode: '', country: 'United Kingdom' },
    contactPhone: '',
    contactEmail: '',
    website: '',
    description: '',
    shopDetails: {
      establishedYear: '',
      teamSize: 1,
      languages: [],
      paymentMethods: ['cash', 'card'],
      specialties: [],
      socialMedia: { facebook: '', instagram: '', twitter: '', youtube: '', linkedin: '', whatsapp: '' },
    },
  });

  const [serviceForm, setServiceForm] = useState({
    name: '',
    price: '',
    description: '',
    duration: 30,
    category: 'exterior',
    isActive: true,
  });
  const [editingService, setEditingService] = useState(null);

  const [beforeAfterForm, setBeforeAfterForm] = useState({
    before: { file: null, preview: '', caption: '' },
    after: { file: null, preview: '', caption: '' },
    serviceName: '',
    description: '',
    category: 'other',
    isFeatured: false,
  });

  useEffect(() => {
    fetchShopDetails();
    fetchAllStaff();
  }, []);

  const fetchAllStaff = async () => {
    try {
      setStaffLoading(true);
      const token = sessionStorage.getItem('authToken');
      const response = await api.get('/api/partner/staff', {
        headers: { Authorization: token ? `Bearer ${token}` : undefined },
        withCredentials: true,
      });
      if (response.data.success) setAllStaff(response.data.data || []);
    } catch (error) {
      console.error('Error fetching staff:', error);
    } finally {
      setStaffLoading(false);
    }
  };

  const fetchShopDetails = async () => {
    try {
      setLoading(true);
      const token = sessionStorage.getItem('authToken');
      const response = await api.get('/api/partner/shop', {
        headers: { Authorization: token ? `Bearer ${token}` : undefined },
        withCredentials: true,
      });

      if (response.data.success) {
        const data = response.data.data;
        setShopData(data);

        if (data.shopHours) setWorkingHours(data.shopHours);

        setFormData({
          businessName: data.businessName || '',
          businessType: data.businessType || 'car_wash',
          businessAddress: data.businessAddress || { street: '', city: '', postcode: '', country: 'United Kingdom' },
          contactPhone: data.contactPhone || '',
          contactEmail: data.contactEmail || '',
          website: data.website || '',
          description: data.description || '',
          shopDetails: data.shopDetails || {
            establishedYear: '',
            teamSize: 1,
            languages: [],
            paymentMethods: ['cash', 'card'],
            specialties: [],
            socialMedia: {},
          },
        });
      }
    } catch (error) {
      console.error('Error fetching shop details:', error);
      setError('Failed to load shop details');
    } finally {
      setLoading(false);
    }
  };

  const handleShopPhotoUpload = async (e) => {
    const files = Array.from(e.target.files);
    if (files.length === 0) return;

    setUploading(true);
    setError(null);

    try {
      const token = sessionStorage.getItem('authToken');
      const formDataUpload = new FormData();
      files.forEach((file) => formDataUpload.append('photos', file));

      const response = await api.post('/api/partner/shop/photos', formDataUpload, {
        headers: { Authorization: token ? `Bearer ${token}` : undefined, 'Content-Type': 'multipart/form-data' },
        withCredentials: true,
      });

      if (response.data.success) {
        setSuccess('Photos uploaded successfully');
        setTimeout(() => setSuccess(null), 3000);
        fetchShopDetails();
      }
    } catch (error) {
      console.error('Upload error:', error);
      setError(error.response?.data?.message || 'Failed to upload photos');
    } finally {
      setUploading(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  const handleBeforeAfterUpload = async () => {
    if (!beforeAfterForm.before.file || !beforeAfterForm.after.file) {
      setError('Please select both before and after photos');
      return;
    }

    setUploading(true);
    setError(null);

    try {
      const token = sessionStorage.getItem('authToken');
      const formDataUpload = new FormData();
      formDataUpload.append('beforeImage', beforeAfterForm.before.file);
      formDataUpload.append('afterImage', beforeAfterForm.after.file);
      formDataUpload.append('serviceName', beforeAfterForm.serviceName);
      formDataUpload.append('description', beforeAfterForm.description);
      formDataUpload.append('category', beforeAfterForm.category);
      formDataUpload.append('isFeatured', beforeAfterForm.isFeatured);

      const response = await api.post('/api/partner/shop/before-after', formDataUpload, {
        headers: { Authorization: token ? `Bearer ${token}` : undefined, 'Content-Type': 'multipart/form-data' },
        withCredentials: true,
      });

      if (response.data.success) {
        setSuccess('Before/after photos uploaded successfully');
        setTimeout(() => setSuccess(null), 3000);
        setBeforeAfterForm({
          before: { file: null, preview: '', caption: '' },
          after: { file: null, preview: '', caption: '' },
          serviceName: '',
          description: '',
          category: 'other',
          isFeatured: false,
        });
        fetchShopDetails();
      }
    } catch (error) {
      console.error('Upload error:', error);
      setError(error.response?.data?.message || 'Failed to upload before/after photos');
    } finally {
      setUploading(false);
    }
  };

  const handleBeforeAfterFileSelect = (type, file) => {
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setBeforeAfterForm((prev) => ({ ...prev, [type]: { ...prev[type], file, preview: reader.result } }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDeleteShopPhoto = async (photoId) => {
    if (!window.confirm('Are you sure you want to delete this photo?')) return;

    try {
      const token = sessionStorage.getItem('authToken');
      const response = await api.delete(`/api/partner/shop/photos/${photoId}`, {
        headers: { Authorization: token ? `Bearer ${token}` : undefined },
        withCredentials: true,
      });

      if (response.data.success) {
        setSuccess('Photo deleted successfully');
        setTimeout(() => setSuccess(null), 3000);
        fetchShopDetails();
      }
    } catch (error) {
      console.error('Delete error:', error);
      setError(error.response?.data?.message || 'Failed to delete photo');
    }
  };

  const handleAddStaffToTeam = async () => {
    if (selectedStaffIds.length === 0) {
      setError('Please select at least one staff member');
      return;
    }

    try {
      const token = sessionStorage.getItem('authToken');
      const selectedStaff = allStaff.filter((s) => selectedStaffIds.includes(s._id));

      for (const staff of selectedStaff) {
        await api.post(
          '/api/partner/shop/team',
          {
            name: `${staff.firstName} ${staff.lastName}`,
            role: staff.role || 'Team Member',
            photo: staff.profileImage || '',
            bio: `${staff.department || 'Operations'} team member`,
            experience: 0,
            expertise: staff.skills || [],
          },
          {
            headers: { Authorization: token ? `Bearer ${token}` : undefined },
            withCredentials: true,
          }
        );
      }

      setSuccess('Staff added to team successfully');
      setTimeout(() => setSuccess(null), 3000);
      setShowStaffSelector(false);
      setSelectedStaffIds([]);
      fetchShopDetails();
    } catch (error) {
      console.error('Error adding staff to team:', error);
      setError(error.response?.data?.message || 'Failed to add staff to team');
    }
  };

  const handleRemoveTeamMember = async (memberId) => {
    if (!window.confirm('Are you sure you want to remove this team member?')) return;

    try {
      const token = sessionStorage.getItem('authToken');
      const response = await api.delete(`/api/partner/shop/team/${memberId}`, {
        headers: { Authorization: token ? `Bearer ${token}` : undefined },
        withCredentials: true,
      });

      if (response.data.success) {
        setSuccess('Team member removed successfully');
        setTimeout(() => setSuccess(null), 3000);
        fetchShopDetails();
      }
    } catch (error) {
      console.error('Error removing team member:', error);
      setError(error.response?.data?.message || 'Failed to remove team member');
    }
  };

  const handleSaveHours = async () => {
    setHoursSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const token = sessionStorage.getItem('authToken');
      const response = await api.put(
        '/api/partner/shop',
        { shopHours: workingHours },
        {
          headers: { Authorization: token ? `Bearer ${token}` : undefined },
          withCredentials: true,
        }
      );

      if (response.data.success) {
        setSuccess('Business hours updated successfully');
        setTimeout(() => setSuccess(null), 3000);
        setShopData(response.data.data);
      }
    } catch (error) {
      console.error('Error saving hours:', error);
      setError(error.response?.data?.message || 'Failed to save hours');
    } finally {
      setHoursSaving(false);
    }
  };

  const handleSaveBasic = async () => {
    setSaving(true);
    setError(null);
    setSuccess(null);

    try {
      const token = sessionStorage.getItem('authToken');
      const response = await api.put('/api/partner/shop', formData, {
        headers: { Authorization: token ? `Bearer ${token}` : undefined },
        withCredentials: true,
      });

      if (response.data.success) {
        setSuccess('Shop details updated successfully');
        setShopData(response.data.data);
        setTimeout(() => setSuccess(null), 3000);
      }
    } catch (error) {
      console.error('Error saving shop details:', error);
      setError(error.response?.data?.message || 'Failed to save shop details');
    } finally {
      setSaving(false);
    }
  };

  const handleAddService = async () => {
    try {
      const token = sessionStorage.getItem('authToken');
      const url = editingService ? `/api/partner/shop/services/${editingService._id}` : '/api/partner/shop/services';
      const method = editingService ? 'put' : 'post';

      const response = await api[method](url, serviceForm, {
        headers: { Authorization: token ? `Bearer ${token}` : undefined },
        withCredentials: true,
      });

      if (response.data.success) {
        setShopData((prev) => ({ ...prev, servicesOffered: response.data.data }));
        setServiceForm({ name: '', price: '', description: '', duration: 30, category: 'exterior', isActive: true });
        setEditingService(null);
        setSuccess('Service saved successfully');
        setTimeout(() => setSuccess(null), 3000);
      }
    } catch (error) {
      console.error('Error saving service:', error);
      setError(error.response?.data?.message || 'Failed to save service');
    }
  };

  const handleDeleteService = async (serviceId) => {
    if (!window.confirm('Are you sure you want to delete this service?')) return;

    try {
      const token = sessionStorage.getItem('authToken');
      const response = await api.delete(`/api/partner/shop/services/${serviceId}`, {
        headers: { Authorization: token ? `Bearer ${token}` : undefined },
        withCredentials: true,
      });

      if (response.data.success) {
        setShopData((prev) => ({ ...prev, servicesOffered: response.data.data }));
        setSuccess('Service deleted successfully');
        setTimeout(() => setSuccess(null), 3000);
      }
    } catch (error) {
      console.error('Error deleting service:', error);
      setError(error.response?.data?.message || 'Failed to delete service');
    }
  };

  const toggleStaffSelection = (staffId) => {
    setSelectedStaffIds((prev) => (prev.includes(staffId) ? prev.filter((id) => id !== staffId) : [...prev, staffId]));
  };

  const styles = {
    page: {
      fontFamily: "'DM Sans', sans-serif",
    },
    container: {
      padding: '4px',
      maxWidth: '1100px',
      margin: '0 auto',
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '20px',
      flexWrap: 'wrap',
      gap: '14px',
    },
    titleRow: {
      display: 'flex',
      alignItems: 'center',
      gap: '13px',
    },
    titleIcon: {
      width: '42px',
      height: '42px',
      borderRadius: '12px',
      backgroundColor: '#EFF4FF',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    title: {
      fontSize: '19px',
      fontWeight: '800',
      color: '#0F172A',
      margin: 0,
    },
    subtitle: {
      fontSize: '12.5px',
      color: '#667085',
      margin: 0,
    },
    tabs: {
      display: 'flex',
      gap: '4px',
      marginBottom: '20px',
      backgroundColor: '#ffffff',
      padding: '4px',
      borderRadius: '13px',
      border: '1px solid #EEF1F5',
      flexWrap: 'wrap',
      overflowX: 'auto',
      width: 'fit-content',
    },
    tab: {
      padding: '9px 16px',
      borderRadius: '9px',
      border: 'none',
      fontSize: '13px',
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
    card: {
      backgroundColor: '#ffffff',
      borderRadius: '16px',
      border: '1px solid #EEF1F5',
      padding: '22px',
      marginBottom: '18px',
      boxShadow: '0 1px 2px rgba(16,24,40,0.04)',
    },
    cardTitle: {
      fontSize: '14.5px',
      fontWeight: '700',
      color: '#0F172A',
      marginBottom: '16px',
      display: 'flex',
      alignItems: 'center',
      gap: '9px',
      textTransform: 'uppercase',
      letterSpacing: '0.03em',
    },
    formGroup: {
      marginBottom: '16px',
    },
    label: {
      display: 'block',
      fontSize: '12.5px',
      fontWeight: '700',
      color: '#374151',
      marginBottom: '6px',
    },
    input: {
      width: '100%',
      padding: '10px 14px',
      border: '1.5px solid #E4E8EE',
      borderRadius: '10px',
      fontSize: '13.5px',
      backgroundColor: '#ffffff',
      outline: 'none',
      transition: 'border-color 0.15s ease',
      fontFamily: 'inherit',
    },
    textarea: {
      width: '100%',
      padding: '10px 14px',
      border: '1.5px solid #E4E8EE',
      borderRadius: '10px',
      fontSize: '13.5px',
      backgroundColor: '#ffffff',
      outline: 'none',
      minHeight: '100px',
      resize: 'vertical',
      fontFamily: 'inherit',
    },
    select: {
      width: '100%',
      padding: '10px 14px',
      border: '1.5px solid #E4E8EE',
      borderRadius: '10px',
      fontSize: '13.5px',
      backgroundColor: '#ffffff',
      outline: 'none',
      cursor: 'pointer',
    },
    grid2: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '14px',
    },
    grid3: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr 1fr',
      gap: '14px',
    },
    btn: {
      padding: '10px 18px',
      borderRadius: '10px',
      border: 'none',
      fontSize: '13px',
      fontWeight: '700',
      cursor: 'pointer',
      transition: 'background-color 0.15s ease',
      display: 'flex',
      alignItems: 'center',
      gap: '7px',
    },
    btnPrimary: { backgroundColor: '#2563EB', color: '#ffffff' },
    btnDanger: { backgroundColor: '#FEF2F2', color: '#DC2626' },
    btnOutline: { backgroundColor: '#ffffff', color: '#0F172A', border: '1.5px solid #E4E8EE' },
    serviceCard: {
      padding: '16px',
      border: '1px solid #EEF1F5',
      borderRadius: '13px',
      marginBottom: '10px',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      backgroundColor: '#F7F8FA',
      gap: '12px',
      flexWrap: 'wrap',
    },
    serviceInfo: { flex: 1, minWidth: '160px' },
    serviceName: {
      fontSize: '13.5px',
      fontWeight: '700',
      color: '#0F172A',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
    },
    servicePrice: { fontSize: '13px', color: '#2563EB', fontWeight: '700', marginTop: '2px' },
    serviceDesc: { fontSize: '12px', color: '#98A2B3', marginTop: '2px' },
    serviceActions: { display: 'flex', gap: '7px' },
    loadingContainer: { display: 'flex', justifyContent: 'center', alignItems: 'center', padding: '60px' },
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
      marginBottom: '16px',
      fontWeight: '600',
    },
    successMessage: {
      padding: '12px 16px',
      backgroundColor: '#D1FAE5',
      border: '1.5px solid #A7F3D0',
      borderRadius: '12px',
      color: '#059669',
      fontSize: '13.5px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginBottom: '16px',
      fontWeight: '600',
    },
    emptyState: { textAlign: 'center', padding: '40px 20px', color: '#98A2B3' },
    photoGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(150px, 1fr))',
      gap: '12px',
    },
    photoItem: {
      position: 'relative',
      borderRadius: '12px',
      overflow: 'hidden',
      aspectRatio: '1',
      backgroundColor: '#F1F4F8',
      border: '1px solid #EEF1F5',
    },
    photoImage: { width: '100%', height: '100%', objectFit: 'cover' },
    photoCaption: {
      position: 'absolute',
      bottom: 0,
      left: 0,
      right: 0,
      padding: '8px',
      backgroundColor: 'rgba(15,23,42,0.72)',
      color: '#ffffff',
      fontSize: '11.5px',
      fontWeight: '600',
    },
    badge: {
      padding: '3px 10px',
      borderRadius: '50px',
      fontSize: '10.5px',
      fontWeight: '700',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px',
    },
    badgeSuccess: { backgroundColor: '#D1FAE5', color: '#059669' },
    badgeWarning: { backgroundColor: '#FEF3C7', color: '#D97706' },
    uploadArea: {
      border: '1.5px dashed #C7D2E4',
      borderRadius: '14px',
      padding: '26px',
      textAlign: 'center',
      cursor: 'pointer',
      transition: 'all 0.15s ease',
      backgroundColor: '#F7F8FA',
    },
    beforeAfterGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' },
    staffSelector: {
      marginTop: '12px',
      maxHeight: '210px',
      overflowY: 'auto',
      border: '1px solid #EEF1F5',
      borderRadius: '12px',
      padding: '8px',
    },
    staffItem: {
      display: 'flex',
      alignItems: 'center',
      padding: '9px 12px',
      borderRadius: '10px',
      cursor: 'pointer',
      transition: 'all 0.15s ease',
      marginBottom: '4px',
      border: '1.5px solid transparent',
    },
    staffItemSelected: { backgroundColor: '#EFF4FF', border: '1.5px solid #2563EB' },
    charCount: { fontSize: '11.5px', color: '#98A2B3', textAlign: 'right', marginTop: '4px' },
    tipBox: {
      marginTop: '16px',
      padding: '12px 14px',
      backgroundColor: '#EFF4FF',
      borderRadius: '12px',
      fontSize: '12.5px',
      color: '#1D4ED8',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      fontWeight: '600',
    },
  };

  if (loading) {
    return (
      <div style={styles.page}>
        <div style={styles.loadingContainer}>
          <Loader2 size={36} className="spinner" color="#2563EB" />
        </div>
        <style>{`@keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } } .spinner { animation: spin 1s linear infinite; }`}</style>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');`}</style>
      <div style={styles.container}>
        <div style={styles.header}>
          <div style={styles.titleRow}>
            <div style={styles.titleIcon}>
              <Store size={20} color="#2563EB" />
            </div>
            <div>
              <h2 style={styles.title}>Shop management</h2>
              <p style={styles.subtitle}>Manage your business profile, services, photos and team</p>
            </div>
          </div>
          {activeTab === 'basic' && (
            <button
              style={{ ...styles.btn, ...styles.btnPrimary }}
              onClick={handleSaveBasic}
              disabled={saving}
              onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1D4ED8')}
              onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#2563EB')}
            >
              {saving ? (
                <>
                  <Loader2 size={16} className="spinner" />
                  Saving...
                </>
              ) : (
                <>
                  <Save size={16} />
                  Save changes
                </>
              )}
            </button>
          )}
        </div>

        {error && (
          <div style={styles.errorMessage}>
            <AlertCircle size={17} />
            <span>{error}</span>
          </div>
        )}

        {success && (
          <div style={styles.successMessage}>
            <CheckCircle size={17} />
            <span>{success}</span>
          </div>
        )}

        {/* Tabs */}
        <div style={styles.tabs}>
          <button style={{ ...styles.tab, ...(activeTab === 'basic' ? styles.tabActive : {}) }} onClick={() => setActiveTab('basic')}>
            <Store size={14} /> Basic info
          </button>
          <button style={{ ...styles.tab, ...(activeTab === 'services' ? styles.tabActive : {}) }} onClick={() => setActiveTab('services')}>
            <DollarSign size={14} /> Services & pricing
          </button>
          <button style={{ ...styles.tab, ...(activeTab === 'photos' ? styles.tabActive : {}) }} onClick={() => setActiveTab('photos')}>
            <Image size={14} /> Shop photos
          </button>
          <button style={{ ...styles.tab, ...(activeTab === 'team' ? styles.tabActive : {}) }} onClick={() => setActiveTab('team')}>
            <Users size={14} /> Team
          </button>
          <button style={{ ...styles.tab, ...(activeTab === 'hours' ? styles.tabActive : {}) }} onClick={() => setActiveTab('hours')}>
            <Clock size={14} /> Hours
          </button>
        </div>

        {/* Basic Info Tab */}
        {activeTab === 'basic' && (
          <div style={styles.card}>
            <h3 style={styles.cardTitle}>Business information</h3>

            <div style={styles.grid2}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Business name *</label>
                <input
                  type="text"
                  value={formData.businessName}
                  onChange={(e) => setFormData({ ...formData, businessName: e.target.value })}
                  style={styles.input}
                  placeholder="Your business name"
                  onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                  onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Business type</label>
                <select
                  value={formData.businessType}
                  onChange={(e) => setFormData({ ...formData, businessType: e.target.value })}
                  style={styles.select}
                >
                  <option value="car_wash">Car Wash</option>
                  <option value="detailing">Detailing</option>
                  <option value="mobile_wash">Mobile Wash</option>
                  <option value="self_service">Self Service</option>
                  <option value="other">Other</option>
                </select>
              </div>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Address</label>
              <input
                type="text"
                value={formData.businessAddress.street}
                onChange={(e) => setFormData({ ...formData, businessAddress: { ...formData.businessAddress, street: e.target.value } })}
                style={styles.input}
                placeholder="Street address"
                onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
              />
            </div>
            <div style={styles.grid3}>
              <div style={styles.formGroup}>
                <input
                  type="text"
                  value={formData.businessAddress.city}
                  onChange={(e) => setFormData({ ...formData, businessAddress: { ...formData.businessAddress, city: e.target.value } })}
                  style={styles.input}
                  placeholder="City"
                  onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                  onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
                />
              </div>
              <div style={styles.formGroup}>
                <input
                  type="text"
                  value={formData.businessAddress.postcode}
                  onChange={(e) => setFormData({ ...formData, businessAddress: { ...formData.businessAddress, postcode: e.target.value } })}
                  style={styles.input}
                  placeholder="Postcode"
                  onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                  onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
                />
              </div>
              <div style={styles.formGroup}>
                <input
                  type="text"
                  value={formData.businessAddress.country}
                  onChange={(e) => setFormData({ ...formData, businessAddress: { ...formData.businessAddress, country: e.target.value } })}
                  style={styles.input}
                  placeholder="Country"
                  onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                  onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
                />
              </div>
            </div>

            <div style={styles.grid2}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Phone</label>
                <input
                  type="tel"
                  value={formData.contactPhone}
                  onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                  style={styles.input}
                  placeholder="Phone number"
                  onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                  onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Email</label>
                <input
                  type="email"
                  value={formData.contactEmail}
                  onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                  style={styles.input}
                  placeholder="Email address"
                  onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                  onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
                />
              </div>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Website</label>
              <input
                type="url"
                value={formData.website}
                onChange={(e) => setFormData({ ...formData, website: e.target.value })}
                style={styles.input}
                placeholder="https://example.com"
                onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
              />
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Description</label>
              <textarea
                value={formData.description}
                onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                style={styles.textarea}
                placeholder="Describe your business..."
                maxLength="2000"
                onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
              />
              <div style={styles.charCount}>{formData.description?.length || 0}/2000</div>
            </div>

            <div style={styles.grid2}>
              <div style={styles.formGroup}>
                <label style={styles.label}>Established year</label>
                <input
                  type="number"
                  value={formData.shopDetails.establishedYear}
                  onChange={(e) =>
                    setFormData({ ...formData, shopDetails: { ...formData.shopDetails, establishedYear: parseInt(e.target.value) || '' } })
                  }
                  style={styles.input}
                  placeholder="2020"
                  onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                  onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
                />
              </div>
              <div style={styles.formGroup}>
                <label style={styles.label}>Team size</label>
                <input
                  type="number"
                  value={formData.shopDetails.teamSize}
                  onChange={(e) =>
                    setFormData({ ...formData, shopDetails: { ...formData.shopDetails, teamSize: parseInt(e.target.value) || 1 } })
                  }
                  style={styles.input}
                  placeholder="5"
                  min="1"
                  onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                  onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
                />
              </div>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Payment methods</label>
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                {['cash', 'card', 'upi', 'bank_transfer', 'paypal', 'google_pay', 'apple_pay'].map((method) => {
                  const checked = formData.shopDetails.paymentMethods?.includes(method) || false;
                  return (
                    <label
                      key={method}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '6px',
                        fontSize: '12px',
                        fontWeight: '600',
                        padding: '7px 12px',
                        borderRadius: '9px',
                        backgroundColor: checked ? '#EFF4FF' : '#F7F8FA',
                        border: `1.5px solid ${checked ? '#93B4F5' : '#EEF1F5'}`,
                        color: checked ? '#1D4ED8' : '#667085',
                        cursor: 'pointer',
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={(e) => {
                          const current = formData.shopDetails.paymentMethods || [];
                          const updated = e.target.checked ? [...current, method] : current.filter((m) => m !== method);
                          setFormData({ ...formData, shopDetails: { ...formData.shopDetails, paymentMethods: updated } });
                        }}
                        style={{ accentColor: '#2563EB' }}
                      />
                      {method.replace('_', ' ').toUpperCase()}
                    </label>
                  );
                })}
              </div>
            </div>

            <div style={styles.formGroup}>
              <label style={styles.label}>Social media</label>
              <div style={styles.grid2}>
                <input
                  type="url"
                  value={formData.shopDetails.socialMedia?.facebook || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      shopDetails: { ...formData.shopDetails, socialMedia: { ...formData.shopDetails.socialMedia, facebook: e.target.value } },
                    })
                  }
                  style={styles.input}
                  placeholder="Facebook URL"
                  onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                  onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
                />
                <input
                  type="url"
                  value={formData.shopDetails.socialMedia?.instagram || ''}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      shopDetails: { ...formData.shopDetails, socialMedia: { ...formData.shopDetails.socialMedia, instagram: e.target.value } },
                    })
                  }
                  style={styles.input}
                  placeholder="Instagram URL"
                  onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                  onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
                />
              </div>
            </div>
          </div>
        )}

        {/* Services Tab */}
        {activeTab === 'services' && (
          <div>
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>
                <Plus size={15} color="#2563EB" />
                {editingService ? 'Edit service' : 'Add new service'}
              </h3>

              <div style={styles.grid2}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Service name *</label>
                  <input
                    type="text"
                    value={serviceForm.name}
                    onChange={(e) => setServiceForm({ ...serviceForm, name: e.target.value })}
                    style={styles.input}
                    placeholder="e.g., Exterior Wash"
                    onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                    onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Price (£) *</label>
                  <input
                    type="number"
                    value={serviceForm.price}
                    onChange={(e) => setServiceForm({ ...serviceForm, price: parseFloat(e.target.value) || '' })}
                    style={styles.input}
                    placeholder="29.99"
                    min="0"
                    step="0.01"
                    onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                    onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
                  />
                </div>
              </div>

              <div style={styles.grid2}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Duration (minutes)</label>
                  <input
                    type="number"
                    value={serviceForm.duration}
                    onChange={(e) => setServiceForm({ ...serviceForm, duration: parseInt(e.target.value) || 30 })}
                    style={styles.input}
                    placeholder="30"
                    min="5"
                    onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                    onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Category</label>
                  <select
                    value={serviceForm.category}
                    onChange={(e) => setServiceForm({ ...serviceForm, category: e.target.value })}
                    style={styles.select}
                  >
                    <option value="exterior">Exterior</option>
                    <option value="interior">Interior</option>
                    <option value="full">Full Service</option>
                    <option value="premium">Premium</option>
                    <option value="addon">Add-on</option>
                  </select>
                </div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Description</label>
                <input
                  type="text"
                  value={serviceForm.description}
                  onChange={(e) => setServiceForm({ ...serviceForm, description: e.target.value })}
                  style={styles.input}
                  placeholder="Brief description of the service"
                  onFocus={(e) => (e.target.style.borderColor = '#2563EB')}
                  onBlur={(e) => (e.target.style.borderColor = '#E4E8EE')}
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '4px' }}>
                <button
                  style={{ ...styles.btn, ...styles.btnPrimary }}
                  onClick={handleAddService}
                  onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1D4ED8')}
                  onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#2563EB')}
                >
                  {editingService ? 'Update service' : 'Add service'}
                </button>
                {editingService && (
                  <button
                    style={{ ...styles.btn, ...styles.btnOutline }}
                    onClick={() => {
                      setEditingService(null);
                      setServiceForm({ name: '', price: '', description: '', duration: 30, category: 'exterior', isActive: true });
                    }}
                  >
                    Cancel
                  </button>
                )}
              </div>
            </div>

            <div style={styles.card}>
              <h3 style={styles.cardTitle}>Your services</h3>
              {shopData?.servicesOffered?.length === 0 ? (
                <div style={styles.emptyState}>
                  <DollarSign size={40} color="#B8C4D9" />
                  <p style={{ fontSize: '13.5px', fontWeight: '600', color: '#667085', marginTop: '10px' }}>No services added yet</p>
                  <p style={{ fontSize: '12px' }}>Add your first service above</p>
                </div>
              ) : (
                shopData?.servicesOffered?.map((service) => (
                  <div key={service._id} style={styles.serviceCard}>
                    <div style={styles.serviceInfo}>
                      <div style={styles.serviceName}>
                        {service.name}
                        {!service.isActive && <span style={{ ...styles.badge, ...styles.badgeWarning }}>Inactive</span>}
                      </div>
                      <div style={styles.servicePrice}>£{service.price}</div>
                      <div style={styles.serviceDesc}>
                        {service.duration} min • {service.category}
                        {service.description && ` • ${service.description}`}
                      </div>
                    </div>
                    <div style={styles.serviceActions}>
                      <button
                        style={{ ...styles.btn, ...styles.btnOutline, padding: '7px 11px' }}
                        onClick={() => {
                          setEditingService(service);
                          setServiceForm({
                            name: service.name,
                            price: service.price,
                            description: service.description || '',
                            duration: service.duration || 30,
                            category: service.category || 'exterior',
                            isActive: service.isActive !== false,
                          });
                        }}
                      >
                        <Edit2 size={13} />
                      </button>
                      <button
                        style={{ ...styles.btn, ...styles.btnDanger, padding: '7px 11px' }}
                        onClick={() => handleDeleteService(service._id)}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FEE2E2')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#FEF2F2')}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Photos Tab */}
        {activeTab === 'photos' && (
          <div>
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>
                <Camera size={15} color="#2563EB" />
                Shop photos
              </h3>
              <p style={{ fontSize: '13px', color: '#667085', marginBottom: '16px' }}>
                Upload photos of your shop, team, and work environment
              </p>

              <div
                style={styles.uploadArea}
                onClick={() => fileInputRef.current?.click()}
                onMouseEnter={(e) => {
                  e.currentTarget.style.borderColor = '#2563EB';
                  e.currentTarget.style.backgroundColor = '#EFF4FF';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.borderColor = '#C7D2E4';
                  e.currentTarget.style.backgroundColor = '#F7F8FA';
                }}
              >
                <input ref={fileInputRef} type="file" multiple accept="image/*" onChange={handleShopPhotoUpload} style={{ display: 'none' }} />
                {uploading ? (
                  <div>
                    <Loader2 size={30} className="spinner" color="#2563EB" />
                    <p style={{ marginTop: '10px', color: '#667085', fontSize: '13px', fontWeight: '600' }}>Uploading photos...</p>
                  </div>
                ) : (
                  <div>
                    <Upload size={28} color="#98A2B3" />
                    <p style={{ marginTop: '10px', color: '#374151', fontSize: '13px', fontWeight: '700' }}>
                      Click to upload photos (JPG, PNG, WEBP)
                    </p>
                    <p style={{ fontSize: '11.5px', color: '#98A2B3', marginTop: '2px' }}>Max 5MB each</p>
                  </div>
                )}
              </div>

              {shopData?.shopPhotos?.length === 0 ? (
                <div style={styles.emptyState}>
                  <Camera size={40} color="#B8C4D9" />
                  <p style={{ fontSize: '13.5px', fontWeight: '600', color: '#667085', marginTop: '10px' }}>No shop photos uploaded</p>
                  <p style={{ fontSize: '12px' }}>Click the upload area above to add photos</p>
                </div>
              ) : (
                <div style={{ ...styles.photoGrid, marginTop: '16px' }}>
                  {shopData?.shopPhotos?.map((photo, index) => (
                    <div key={photo._id || index} style={styles.photoItem}>
                      <img src={photo.url} alt={photo.caption || 'Shop photo'} style={styles.photoImage} />
                      {photo.isPrimary && (
                        <span style={{ ...styles.badge, ...styles.badgeSuccess, position: 'absolute', top: '6px', right: '6px' }}>Primary</span>
                      )}
                      {photo.caption && <div style={styles.photoCaption}>{photo.caption}</div>}
                      <button
                        onClick={() => handleDeleteShopPhoto(photo._id)}
                        style={{
                          position: 'absolute',
                          top: '6px',
                          left: '6px',
                          backgroundColor: 'rgba(220,38,38,0.9)',
                          color: '#ffffff',
                          border: 'none',
                          borderRadius: '50%',
                          width: '28px',
                          height: '28px',
                          cursor: 'pointer',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                        }}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#DC2626')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = 'rgba(220,38,38,0.9)')}
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Before/After Photos */}
            <div style={styles.card}>
              <h3 style={styles.cardTitle}>
                <Image size={15} color="#2563EB" />
                Before/after photos
              </h3>
              <p style={{ fontSize: '13px', color: '#667085', marginBottom: '16px' }}>
                Showcase your work with before and after photos
              </p>

              <div style={styles.beforeAfterGrid}>
                <div>
                  <label style={styles.label}>Before photo</label>
                  <div
                    style={styles.uploadArea}
                    onClick={() => document.getElementById('beforeInput')?.click()}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#2563EB';
                      e.currentTarget.style.backgroundColor = '#EFF4FF';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = '#C7D2E4';
                      e.currentTarget.style.backgroundColor = '#F7F8FA';
                    }}
                  >
                    <input
                      id="beforeInput"
                      type="file"
                      accept="image/*"
                      onChange={(e) => e.target.files[0] && handleBeforeAfterFileSelect('before', e.target.files[0])}
                      style={{ display: 'none' }}
                    />
                    {beforeAfterForm.before.preview ? (
                      <img src={beforeAfterForm.before.preview} alt="Before" style={{ maxHeight: '150px', objectFit: 'contain' }} />
                    ) : (
                      <div>
                        <Camera size={22} color="#98A2B3" />
                        <p style={{ marginTop: '6px', color: '#667085', fontSize: '12.5px', fontWeight: '600' }}>Select before photo</p>
                      </div>
                    )}
                  </div>
                  <input
                    type="text"
                    value={beforeAfterForm.before.caption}
                    onChange={(e) => setBeforeAfterForm((prev) => ({ ...prev, before: { ...prev.before, caption: e.target.value } }))}
                    style={{ ...styles.input, marginTop: '10px' }}
                    placeholder="Before caption"
                  />
                </div>

                <div>
                  <label style={styles.label}>After photo</label>
                  <div
                    style={styles.uploadArea}
                    onClick={() => document.getElementById('afterInput')?.click()}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.borderColor = '#2563EB';
                      e.currentTarget.style.backgroundColor = '#EFF4FF';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.borderColor = '#C7D2E4';
                      e.currentTarget.style.backgroundColor = '#F7F8FA';
                    }}
                  >
                    <input
                      id="afterInput"
                      type="file"
                      accept="image/*"
                      onChange={(e) => e.target.files[0] && handleBeforeAfterFileSelect('after', e.target.files[0])}
                      style={{ display: 'none' }}
                    />
                    {beforeAfterForm.after.preview ? (
                      <img src={beforeAfterForm.after.preview} alt="After" style={{ maxHeight: '150px', objectFit: 'contain' }} />
                    ) : (
                      <div>
                        <Camera size={22} color="#98A2B3" />
                        <p style={{ marginTop: '6px', color: '#667085', fontSize: '12.5px', fontWeight: '600' }}>Select after photo</p>
                      </div>
                    )}
                  </div>
                  <input
                    type="text"
                    value={beforeAfterForm.after.caption}
                    onChange={(e) => setBeforeAfterForm((prev) => ({ ...prev, after: { ...prev.after, caption: e.target.value } }))}
                    style={{ ...styles.input, marginTop: '10px' }}
                    placeholder="After caption"
                  />
                </div>
              </div>

              <div style={{ ...styles.grid2, marginTop: '14px' }}>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Service name</label>
                  <input
                    type="text"
                    value={beforeAfterForm.serviceName}
                    onChange={(e) => setBeforeAfterForm({ ...beforeAfterForm, serviceName: e.target.value })}
                    style={styles.input}
                    placeholder="e.g., Exterior Polish"
                  />
                </div>
                <div style={styles.formGroup}>
                  <label style={styles.label}>Category</label>
                  <select
                    value={beforeAfterForm.category}
                    onChange={(e) => setBeforeAfterForm({ ...beforeAfterForm, category: e.target.value })}
                    style={styles.select}
                  >
                    <option value="exterior">Exterior</option>
                    <option value="interior">Interior</option>
                    <option value="engine">Engine</option>
                    <option value="headlight">Headlight</option>
                    <option value="ceramic">Ceramic Coating</option>
                    <option value="full_detail">Full Detail</option>
                    <option value="other">Other</option>
                  </select>
                </div>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Description</label>
                <input
                  type="text"
                  value={beforeAfterForm.description}
                  onChange={(e) => setBeforeAfterForm({ ...beforeAfterForm, description: e.target.value })}
                  style={styles.input}
                  placeholder="Describe the work done"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', fontWeight: '600', color: '#374151' }}>
                  <input
                    type="checkbox"
                    checked={beforeAfterForm.isFeatured}
                    onChange={(e) => setBeforeAfterForm({ ...beforeAfterForm, isFeatured: e.target.checked })}
                    style={{ width: '16px', height: '16px', accentColor: '#2563EB' }}
                  />
                  Featured (show on front page)
                </label>
              </div>

              <button
                style={{ ...styles.btn, ...styles.btnPrimary }}
                onClick={handleBeforeAfterUpload}
                disabled={uploading || !beforeAfterForm.before.file || !beforeAfterForm.after.file}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1D4ED8')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#2563EB')}
              >
                {uploading ? (
                  <>
                    <Loader2 size={16} className="spinner" />
                    Uploading...
                  </>
                ) : (
                  <>
                    <Upload size={16} />
                    Upload before/after
                  </>
                )}
              </button>

              {shopData?.beforeAfterPhotos?.length > 0 && (
                <div style={{ marginTop: '18px' }}>
                  <h4 style={{ ...styles.label, marginBottom: '12px' }}>Uploaded before/after</h4>
                  <div style={styles.photoGrid}>
                    {shopData?.beforeAfterPhotos?.map((item, index) => (
                      <div key={item._id || index} style={styles.photoItem}>
                        <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
                          <div style={{ flex: 1, position: 'relative' }}>
                            <img src={item.before.url} alt="Before" style={{ width: '100%', height: '50%', objectFit: 'cover' }} />
                            <img src={item.after.url} alt="After" style={{ width: '100%', height: '50%', objectFit: 'cover' }} />
                            {item.isFeatured && (
                              <span style={{ ...styles.badge, ...styles.badgeSuccess, position: 'absolute', top: '6px', right: '6px' }}>
                                Featured
                              </span>
                            )}
                          </div>
                          {item.serviceName && <div style={styles.photoCaption}>{item.serviceName}</div>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Team Tab */}
        {activeTab === 'team' && (
          <div>
            <div style={styles.card}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '10px' }}>
                <h3 style={{ ...styles.cardTitle, marginBottom: 0 }}>
                  <Users size={15} color="#2563EB" />
                  Team members
                </h3>
                <button style={{ ...styles.btn, ...styles.btnPrimary }} onClick={() => setShowStaffSelector(!showStaffSelector)}>
                  <UserPlus size={15} />
                  Add from staff
                </button>
              </div>
              <p style={{ fontSize: '13px', color: '#667085', marginBottom: '16px' }}>Showcase your team members and their expertise</p>

              {showStaffSelector && (
                <div style={{ marginBottom: '16px', padding: '16px', backgroundColor: '#F7F8FA', borderRadius: '13px', border: '1px solid #EEF1F5' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span style={{ fontWeight: '700', color: '#0F172A', fontSize: '13.5px' }}>Select staff to add to team</span>
                    <span style={{ fontSize: '12px', color: '#667085', fontWeight: '600' }}>{selectedStaffIds.length} selected</span>
                  </div>

                  {staffLoading ? (
                    <div style={{ textAlign: 'center', padding: '20px' }}>
                      <Loader2 size={24} className="spinner" color="#2563EB" />
                    </div>
                  ) : allStaff.length === 0 ? (
                    <div style={styles.emptyState}>
                      <Users size={30} color="#B8C4D9" />
                      <p style={{ fontSize: '13px', fontWeight: '600', color: '#667085', marginTop: '8px' }}>No staff members found</p>
                      <p style={{ fontSize: '11.5px' }}>Add staff first from the Staff tab</p>
                    </div>
                  ) : (
                    <div style={styles.staffSelector}>
                      {allStaff.map((staff) => {
                        const selected = selectedStaffIds.includes(staff._id);
                        return (
                          <div
                            key={staff._id}
                            style={{ ...styles.staffItem, ...(selected ? styles.staffItemSelected : {}) }}
                            onClick={() => toggleStaffSelection(staff._id)}
                            onMouseEnter={(e) => {
                              if (!selected) e.currentTarget.style.backgroundColor = '#F1F4F8';
                            }}
                            onMouseLeave={(e) => {
                              if (!selected) e.currentTarget.style.backgroundColor = 'transparent';
                            }}
                          >
                            <div
                              style={{
                                width: '34px',
                                height: '34px',
                                borderRadius: '10px',
                                backgroundColor: '#2563EB',
                                color: '#ffffff',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: '700',
                                fontSize: '13px',
                                marginRight: '11px',
                                flexShrink: 0,
                              }}
                            >
                              {staff.firstName?.[0]}
                              {staff.lastName?.[0]}
                            </div>
                            <div style={{ flex: 1, minWidth: 0 }}>
                              <div style={{ fontSize: '13px', fontWeight: '700', color: '#0F172A' }}>
                                {staff.firstName} {staff.lastName}
                              </div>
                              <div style={{ fontSize: '11.5px', color: '#98A2B3' }}>
                                {staff.role || 'Team Member'} • {staff.employeeId || 'N/A'}
                              </div>
                            </div>
                            {selected && <UserCheck size={17} color="#2563EB" />}
                          </div>
                        );
                      })}
                    </div>
                  )}

                  <div style={{ display: 'flex', gap: '10px', marginTop: '12px' }}>
                    <button style={{ ...styles.btn, ...styles.btnPrimary }} onClick={handleAddStaffToTeam} disabled={selectedStaffIds.length === 0}>
                      <UserPlus size={15} />
                      Add selected
                    </button>
                    <button
                      style={{ ...styles.btn, ...styles.btnOutline }}
                      onClick={() => {
                        setShowStaffSelector(false);
                        setSelectedStaffIds([]);
                      }}
                    >
                      Cancel
                    </button>
                  </div>
                </div>
              )}

              {shopData?.teamMembers?.length === 0 ? (
                <div style={styles.emptyState}>
                  <Users size={40} color="#B8C4D9" />
                  <p style={{ fontSize: '13.5px', fontWeight: '600', color: '#667085', marginTop: '10px' }}>No team members added</p>
                  <p style={{ fontSize: '12px' }}>Click "Add from staff" to add team members</p>
                </div>
              ) : (
                shopData?.teamMembers?.map((member) => (
                  <div key={member._id} style={styles.serviceCard}>
                    <div style={styles.serviceInfo}>
                      <div style={styles.serviceName}>{member.name}</div>
                      <div style={styles.servicePrice}>{member.role}</div>
                      <div style={styles.serviceDesc}>
                        {member.experience} years experience
                        {member.expertise?.length > 0 && ` • ${member.expertise.join(', ')}`}
                      </div>
                    </div>
                    <div style={styles.serviceActions}>
                      <button
                        style={{ ...styles.btn, ...styles.btnDanger, padding: '7px 12px' }}
                        onClick={() => handleRemoveTeamMember(member._id)}
                        onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#FEE2E2')}
                        onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#FEF2F2')}
                      >
                        <Trash2 size={13} />
                        Remove
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* Hours Tab */}
        {activeTab === 'hours' && (
          <div style={styles.card}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px', flexWrap: 'wrap', gap: '10px' }}>
              <h3 style={{ ...styles.cardTitle, marginBottom: 0 }}>
                <Clock size={15} color="#2563EB" />
                Business hours
              </h3>
              <button
                style={{ ...styles.btn, ...styles.btnPrimary }}
                onClick={handleSaveHours}
                disabled={hoursSaving}
                onMouseEnter={(e) => (e.currentTarget.style.backgroundColor = '#1D4ED8')}
                onMouseLeave={(e) => (e.currentTarget.style.backgroundColor = '#2563EB')}
              >
                {hoursSaving ? (
                  <>
                    <Loader2 size={15} className="spinner" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save size={15} />
                    Save hours
                  </>
                )}
              </button>
            </div>
            <p style={{ fontSize: '13px', color: '#667085', marginBottom: '16px' }}>Set your operating hours for each day</p>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px' }} className="sm-hours-grid">
              {['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'].map((day) => {
                const hours = workingHours[day] || { open: '09:00', close: '17:00', isOpen: true };
                return (
                  <div
                    key={day}
                    style={{
                      padding: '14px',
                      border: `1.5px solid ${hours.isOpen ? '#EEF1F5' : '#F1F4F8'}`,
                      borderRadius: '13px',
                      backgroundColor: hours.isOpen ? '#ffffff' : '#F7F8FA',
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '9px', marginBottom: '10px' }}>
                      <input
                        type="checkbox"
                        checked={hours.isOpen}
                        onChange={(e) =>
                          setWorkingHours((prev) => ({ ...prev, [day]: { ...prev[day], isOpen: e.target.checked } }))
                        }
                        style={{ width: '16px', height: '16px', accentColor: '#2563EB' }}
                      />
                      <strong style={{ textTransform: 'capitalize', flex: 1, fontSize: '13.5px', color: '#0F172A' }}>{day}</strong>
                      {!hours.isOpen && <span style={{ ...styles.badge, backgroundColor: '#F1F4F8', color: '#98A2B3' }}>Closed</span>}
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <input
                        type="time"
                        value={hours.open || '09:00'}
                        onChange={(e) => setWorkingHours((prev) => ({ ...prev, [day]: { ...prev[day], open: e.target.value } }))}
                        style={{ ...styles.input, padding: '7px 10px', width: '50%' }}
                        disabled={!hours.isOpen}
                      />
                      <input
                        type="time"
                        value={hours.close || '17:00'}
                        onChange={(e) => setWorkingHours((prev) => ({ ...prev, [day]: { ...prev[day], close: e.target.value } }))}
                        style={{ ...styles.input, padding: '7px 10px', width: '50%' }}
                        disabled={!hours.isOpen}
                      />
                    </div>
                  </div>
                );
              })}
            </div>

            <div style={styles.tipBox}>
              <Info size={15} />
              Tip: click the checkbox to open/close a day. Changes will be saved when you click "Save hours".
            </div>
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
        .spinner { animation: spin 1s linear infinite; }
        @media (max-width: 600px) {
          .sm-hours-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>
    </div>
  );
};

export default ShopManagement;