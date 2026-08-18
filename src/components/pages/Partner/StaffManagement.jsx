import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../../../context/AuthContext';
import api from "../../../services/api";
import {
  Users,
  UserPlus,
  Edit2,
  Trash2,
  Loader2,
  AlertCircle,
  CheckCircle,
  XCircle,
  Search,
  Filter,
  Plus,
  Phone,
  Mail,
  Calendar,
  Star,
  UserCheck,
  UserX
} from 'lucide-react';

const StaffManagement = () => {
  const { user } = useContext(AuthContext);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    email: '',
    phone: '',
    role: 'technician',
    department: 'Operations',
    skills: [],
    isActive: true
  });

  useEffect(() => {
    fetchStaff();
  }, []);

  const fetchStaff = async () => {
    try {
      setLoading(true);
      const token = sessionStorage.getItem('authToken');
      const response = await api.get('/api/partner/staff', {
        headers: {
          'Authorization': token ? `Bearer ${token}` : undefined
        },
        withCredentials: true
      });

      if (response.data.success) {
        setStaff(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching staff:', error);
      setError('Failed to load staff');
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const token = sessionStorage.getItem('authToken');
      const url = editingStaff 
        ? `/api/partner/staff/${editingStaff._id}`
        : '/api/partner/staff';
      const method = editingStaff ? 'put' : 'post';

      const response = await api[method](url, formData, {
        headers: {
          'Authorization': token ? `Bearer ${token}` : undefined
        },
        withCredentials: true
      });

      if (response.data.success) {
        alert(editingStaff ? 'Staff updated!' : 'Staff created!');
        setShowAddModal(false);
        setEditingStaff(null);
        setFormData({
          firstName: '',
          lastName: '',
          email: '',
          phone: '',
          role: 'technician',
          department: 'Operations',
          skills: [],
          isActive: true
        });
        fetchStaff();
      }
    } catch (error) {
      console.error('Error saving staff:', error);
      alert(error.response?.data?.message || 'Failed to save staff');
    }
  };

  const handleDelete = async (staffId) => {
    if (!window.confirm('Are you sure you want to remove this staff member?')) return;

    try {
      const token = sessionStorage.getItem('authToken');
      const response = await api.delete(`/api/partner/staff/${staffId}`, {
        headers: {
          'Authorization': token ? `Bearer ${token}` : undefined
        },
        withCredentials: true
      });

      if (response.data.success) {
        alert('Staff removed successfully');
        fetchStaff();
      }
    } catch (error) {
      console.error('Error deleting staff:', error);
      alert(error.response?.data?.message || 'Failed to remove staff');
    }
  };

  const filteredStaff = staff.filter(s => {
    const search = searchTerm.toLowerCase();
    return (
      s.firstName?.toLowerCase().includes(search) ||
      s.lastName?.toLowerCase().includes(search) ||
      s.email?.toLowerCase().includes(search) ||
      s.role?.toLowerCase().includes(search)
    );
  });

  const getRoleBadge = (role) => {
    const styles = {
      manager: { bg: '#DBEAFE', color: '#1E40AF' },
      supervisor: { bg: '#D1FAE5', color: '#065F46' },
      technician: { bg: '#E0E7FF', color: '#3730A3' },
      driver: { bg: '#FEF3C7', color: '#92400E' },
      cleaner: { bg: '#FCE4EC', color: '#C62828' }
    };
    const style = styles[role] || styles.technician;
    return (
      <span style={{
        padding: '2px 10px',
        borderRadius: '12px',
        backgroundColor: style.bg,
        color: style.color,
        fontSize: '12px',
        fontWeight: '500'
      }}>
        {role.charAt(0).toUpperCase() + role.slice(1)}
      </span>
    );
  };

  const styles = {
    container: {
      padding: '24px',
      maxWidth: '1200px',
      margin: '0 auto'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '24px',
      flexWrap: 'wrap',
      gap: '16px'
    },
    title: {
      fontSize: '24px',
      fontWeight: '700',
      color: '#0F172A',
      display: 'flex',
      alignItems: 'center',
      gap: '12px'
    },
    subtitle: {
      fontSize: '14px',
      color: '#64748B'
    },
    controls: {
      display: 'flex',
      gap: '12px',
      alignItems: 'center',
      flexWrap: 'wrap'
    },
    searchBox: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      padding: '8px 14px',
      backgroundColor: '#F8FAFC',
      borderRadius: '8px',
      border: '1px solid #E2E8F0'
    },
    searchInput: {
      border: 'none',
      outline: 'none',
      backgroundColor: 'transparent',
      fontSize: '14px',
      width: '200px'
    },
    addBtn: {
      padding: '10px 20px',
      backgroundColor: '#2563EB',
      color: '#ffffff',
      border: 'none',
      borderRadius: '8px',
      fontSize: '14px',
      fontWeight: '500',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    staffGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
      gap: '16px'
    },
    staffCard: {
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      border: '1px solid #E2E8F0',
      padding: '20px',
      transition: 'all 0.3s'
    },
    staffHeader: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      marginBottom: '12px'
    },
    avatar: {
      width: '48px',
      height: '48px',
      borderRadius: '50%',
      backgroundColor: '#2563EB',
      color: '#ffffff',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '20px',
      fontWeight: '600'
    },
    staffName: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#0F172A'
    },
    staffDetails: {
      display: 'flex',
      flexDirection: 'column',
      gap: '4px',
      fontSize: '13px',
      color: '#64748B'
    },
    staffActions: {
      display: 'flex',
      gap: '8px',
      marginTop: '12px',
      paddingTop: '12px',
      borderTop: '1px solid #F1F5F9'
    },
    actionBtn: {
      padding: '6px 12px',
      borderRadius: '6px',
      border: 'none',
      fontSize: '12px',
      fontWeight: '500',
      cursor: 'pointer',
      display: 'flex',
      alignItems: 'center',
      gap: '4px'
    },
    editBtn: {
      backgroundColor: '#EFF6FF',
      color: '#2563EB'
    },
    deleteBtn: {
      backgroundColor: '#FEF2F2',
      color: '#DC2626'
    },
    modal: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.5)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 1000,
      padding: '20px'
    },
    modalContent: {
      backgroundColor: '#ffffff',
      borderRadius: '16px',
      padding: '32px',
      maxWidth: '500px',
      width: '100%',
      maxHeight: '90vh',
      overflow: 'auto'
    },
    formGroup: {
      marginBottom: '16px'
    },
    label: {
      display: 'block',
      fontSize: '14px',
      fontWeight: '500',
      color: '#0F172A',
      marginBottom: '4px'
    },
    input: {
      width: '100%',
      padding: '10px 14px',
      border: '2px solid #E2E8F0',
      borderRadius: '8px',
      fontSize: '14px',
      backgroundColor: '#F8FAFC',
      outline: 'none'
    },
    select: {
      width: '100%',
      padding: '10px 14px',
      border: '2px solid #E2E8F0',
      borderRadius: '8px',
      fontSize: '14px',
      backgroundColor: '#F8FAFC',
      outline: 'none'
    },
    submitBtn: {
      padding: '12px 24px',
      backgroundColor: '#2563EB',
      color: '#ffffff',
      border: 'none',
      borderRadius: '8px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer',
      width: '100%'
    },
    cancelBtn: {
      padding: '12px 24px',
      backgroundColor: '#F8FAFC',
      color: '#0F172A',
      border: '1px solid #E2E8F0',
      borderRadius: '8px',
      fontSize: '16px',
      fontWeight: '500',
      cursor: 'pointer',
      width: '100%'
    },
    modalFooter: {
      display: 'flex',
      gap: '12px',
      marginTop: '20px'
    },
    statusBadge: {
      padding: '2px 10px',
      borderRadius: '12px',
      fontSize: '12px',
      fontWeight: '500',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px'
    },
    activeBadge: {
      backgroundColor: '#D1FAE5',
      color: '#065F46'
    },
    inactiveBadge: {
      backgroundColor: '#FEE2E2',
      color: '#991B1B'
    },
    stats: {
      display: 'flex',
      gap: '12px',
      marginTop: '8px',
      fontSize: '12px',
      color: '#94A3B8'
    },
    noData: {
      textAlign: 'center',
      padding: '40px',
      color: '#94A3B8'
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '40px' }}>
        <Loader2 size={40} style={{ animation: 'spin 1s linear infinite', color: '#2563EB' }} />
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div>
          <h2 style={styles.title}>
            <Users size={24} color="#2563EB" />
            Staff Management
          </h2>
          <p style={styles.subtitle}>
            Manage your team members and assign them to bookings
          </p>
        </div>
        <div style={styles.controls}>
          <div style={styles.searchBox}>
            <Search size={18} color="#94A3B8" />
            <input
              type="text"
              placeholder="Search staff..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={styles.searchInput}
            />
          </div>
          <button
            style={styles.addBtn}
            onClick={() => {
              setEditingStaff(null);
              setFormData({
                firstName: '',
                lastName: '',
                email: '',
                phone: '',
                role: 'technician',
                department: 'Operations',
                skills: [],
                isActive: true
              });
              setShowAddModal(true);
            }}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1D4ED8'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2563EB'}
          >
            <UserPlus size={18} />
            Add Staff
          </button>
        </div>
      </div>

      {filteredStaff.length === 0 ? (
        <div style={styles.noData}>
          <Users size={48} color="#94A3B8" />
          <h3>No staff members found</h3>
          <p>Add your first team member to get started</p>
        </div>
      ) : (
        <div style={styles.staffGrid}>
          {filteredStaff.map((member) => (
            <div key={member._id} style={styles.staffCard}>
              <div style={styles.staffHeader}>
                <div style={styles.avatar}>
                  {member.firstName?.[0]}{member.lastName?.[0]}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={styles.staffName}>
                    {member.firstName} {member.lastName}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    {getRoleBadge(member.role)}
                    <span style={{
                      ...styles.statusBadge,
                      ...(member.isActive ? styles.activeBadge : styles.inactiveBadge)
                    }}>
                      {member.isActive ? <CheckCircle size={12} /> : <XCircle size={12} />}
                      {member.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </div>
                </div>
              </div>

              <div style={styles.staffDetails}>
                <div><Mail size={14} /> {member.email}</div>
                <div><Phone size={14} /> {member.phone}</div>
                <div style={{ fontSize: '12px', color: '#94A3B8' }}>
                  Employee ID: {member.employeeId || 'N/A'}
                </div>
                {member.skills && member.skills.length > 0 && (
                  <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginTop: '4px' }}>
                    {member.skills.map((skill, idx) => (
                      <span key={idx} style={{
                        padding: '1px 8px',
                        backgroundColor: '#F1F5F9',
                        borderRadius: '10px',
                        fontSize: '11px',
                        color: '#64748B'
                      }}>
                        {skill}
                      </span>
                    ))}
                  </div>
                )}
                <div style={styles.stats}>
                  <span>📊 {member.stats?.totalBookings || 0} bookings</span>
                  <span>⭐ {member.stats?.averageRating || 0}★</span>
                </div>
              </div>

              <div style={styles.staffActions}>
                <button
                  style={{ ...styles.actionBtn, ...styles.editBtn }}
                  onClick={() => {
                    setEditingStaff(member);
                    setFormData({
                      firstName: member.firstName,
                      lastName: member.lastName,
                      email: member.email,
                      phone: member.phone,
                      role: member.role,
                      department: member.department,
                      skills: member.skills || [],
                      isActive: member.isActive
                    });
                    setShowAddModal(true);
                  }}
                >
                  <Edit2 size={14} />
                  Edit
                </button>
                <button
                  style={{ ...styles.actionBtn, ...styles.deleteBtn }}
                  onClick={() => handleDelete(member._id)}
                >
                  <Trash2 size={14} />
                  Remove
                </button>
                <button
                  style={{ ...styles.actionBtn, backgroundColor: '#F8FAFC', color: '#0F172A' }}
                  onClick={() => window.location.href = `/partner/staff/${member._id}/bookings`}
                >
                  View Bookings
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div style={styles.modal} onClick={() => setShowAddModal(false)}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <h3 style={{ fontSize: '20px', fontWeight: '600', marginBottom: '20px' }}>
              {editingStaff ? 'Edit Staff' : 'Add New Staff'}
            </h3>
            <form onSubmit={handleSubmit}>
              <div style={styles.formGroup}>
                <label style={styles.label}>First Name *</label>
                <input
                  type="text"
                  value={formData.firstName}
                  onChange={(e) => setFormData({ ...formData, firstName: e.target.value })}
                  style={styles.input}
                  required
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Last Name *</label>
                <input
                  type="text"
                  value={formData.lastName}
                  onChange={(e) => setFormData({ ...formData, lastName: e.target.value })}
                  style={styles.input}
                  required
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Email *</label>
                <input
                  type="email"
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  style={styles.input}
                  required
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Phone *</label>
                <input
                  type="tel"
                  value={formData.phone}
                  onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                  style={styles.input}
                  required
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Role</label>
                <select
                  value={formData.role}
                  onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                  style={styles.select}
                >
                  <option value="manager">Manager</option>
                  <option value="supervisor">Supervisor</option>
                  <option value="technician">Technician</option>
                  <option value="driver">Driver</option>
                  <option value="cleaner">Cleaner</option>
                </select>
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Department</label>
                <input
                  type="text"
                  value={formData.department}
                  onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  style={styles.input}
                  placeholder="Operations"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={styles.label}>Skills (comma separated)</label>
                <input
                  type="text"
                  value={formData.skills.join(', ')}
                  onChange={(e) => setFormData({ 
                    ...formData, 
                    skills: e.target.value.split(',').map(s => s.trim()).filter(Boolean)
                  })}
                  style={styles.input}
                  placeholder="e.g., Exterior Wash, Interior Clean, Polish"
                />
              </div>

              <div style={styles.formGroup}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <input
                    type="checkbox"
                    checked={formData.isActive}
                    onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
                    style={{ width: '18px', height: '18px' }}
                  />
                  Active
                </label>
              </div>

              <div style={styles.modalFooter}>
                <button
                  type="button"
                  style={styles.cancelBtn}
                  onClick={() => setShowAddModal(false)}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  style={styles.submitBtn}
                >
                  {editingStaff ? 'Update Staff' : 'Add Staff'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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

export default StaffManagement;