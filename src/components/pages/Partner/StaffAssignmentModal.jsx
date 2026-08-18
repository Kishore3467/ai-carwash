import React, { useState, useEffect } from 'react';
import api from "../../../services/api";
import { X, Users, Check, Loader2, UserCheck, UserPlus, Star, ChevronRight, AlertCircle } from 'lucide-react';

const StaffAssignmentModal = ({ booking, onClose, onAssign }) => {
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedStaff, setSelectedStaff] = useState([]);
  const [teamLead, setTeamLead] = useState(null);
  const [staffNotes, setStaffNotes] = useState('');
  const [assigning, setAssigning] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchStaff();
    // If booking has existing assignments
    if (booking?.assignedStaff?.length > 0) {
      const existingIds = booking.assignedStaff.map(s => s.staffId?._id || s.staffId);
      setSelectedStaff(existingIds);
      const lead = booking.assignedStaff.find(s => s.role === 'primary');
      if (lead) setTeamLead(lead.staffId?._id || lead.staffId);
    }
    if (booking?.staffNotes) {
      setStaffNotes(booking.staffNotes);
    }
  }, [booking]);

  const fetchStaff = async () => {
    try {
      const token = sessionStorage.getItem('authToken');
      const response = await axios.get('/api/partner/staff', {
        headers: {
          'Authorization': token ? `Bearer ${token}` : undefined
        },
        withCredentials: true
      });

      if (response.data.success) {
        setStaff(response.data.data || []);
      }
    } catch (error) {
      console.error('Error fetching staff:', error);
      setError('Failed to load staff');
    } finally {
      setLoading(false);
    }
  };

  const toggleStaff = (staffId) => {
    setSelectedStaff(prev => {
      if (prev.includes(staffId)) {
        // If removing team lead, clear team lead
        if (teamLead === staffId) setTeamLead(null);
        return prev.filter(id => id !== staffId);
      } else {
        return [...prev, staffId];
      }
    });
  };

  const handleSubmit = async () => {
    if (selectedStaff.length === 0) {
      setError('Please select at least one staff member');
      return;
    }

    setAssigning(true);
    setError(null);

    try {
      const token = sessionStorage.getItem('authToken');
      const response = await axios.post(
        `/api/partner/bookings/${booking._id}/assign-staff`,
        {
          staffIds: selectedStaff,
          teamLeadId: teamLead,
          staffNotes: staffNotes
        },
        {
          headers: {
            'Authorization': token ? `Bearer ${token}` : undefined
          },
          withCredentials: true
        }
      );

      if (response.data.success) {
        alert('✅ Staff assigned successfully!');
        if (onAssign) onAssign(response.data.data);
        onClose();
      }
    } catch (error) {
      console.error('Error assigning staff:', error);
      setError(error.response?.data?.message || 'Failed to assign staff');
    } finally {
      setAssigning(false);
    }
  };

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
        padding: '2px 8px',
        borderRadius: '10px',
        backgroundColor: style.bg,
        color: style.color,
        fontSize: '11px',
        fontWeight: '500'
      }}>
        {role}
      </span>
    );
  };

  const styles = {
    overlay: {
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
      padding: '20px',
      backdropFilter: 'blur(4px)'
    },
    modal: {
      backgroundColor: '#ffffff',
      borderRadius: '16px',
      maxWidth: '600px',
      width: '100%',
      maxHeight: '90vh',
      overflow: 'auto',
      padding: '24px'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'start',
      marginBottom: '20px'
    },
    title: {
      fontSize: '20px',
      fontWeight: '600',
      color: '#0F172A'
    },
    subtitle: {
      fontSize: '14px',
      color: '#64748B',
      marginTop: '4px'
    },
    closeBtn: {
      background: 'none',
      border: 'none',
      fontSize: '24px',
      cursor: 'pointer',
      color: '#94A3B8',
      padding: '4px',
      borderRadius: '8px',
      transition: 'all 0.2s'
    },
    staffList: {
      marginTop: '16px',
      maxHeight: '300px',
      overflowY: 'auto'
    },
    staffItem: {
      display: 'flex',
      alignItems: 'center',
      padding: '12px',
      border: '2px solid #E2E8F0',
      borderRadius: '10px',
      marginBottom: '8px',
      cursor: 'pointer',
      transition: 'all 0.2s',
      backgroundColor: '#F8FAFC'
    },
    staffItemSelected: {
      borderColor: '#2563EB',
      backgroundColor: '#EFF6FF'
    },
    staffItemDisabled: {
      opacity: 0.5,
      cursor: 'not-allowed'
    },
    staffAvatar: {
      width: '40px',
      height: '40px',
      borderRadius: '50%',
      backgroundColor: '#2563EB',
      color: '#ffffff',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '16px',
      fontWeight: '600',
      flexShrink: 0
    },
    staffInfo: {
      marginLeft: '12px',
      flex: 1
    },
    staffName: {
      fontSize: '15px',
      fontWeight: '500',
      color: '#0F172A'
    },
    staffDetails: {
      fontSize: '12px',
      color: '#64748B',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      flexWrap: 'wrap',
      marginTop: '2px'
    },
    staffCheck: {
      width: '24px',
      height: '24px',
      borderRadius: '50%',
      border: '2px solid #E2E8F0',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
      transition: 'all 0.2s'
    },
    staffCheckSelected: {
      backgroundColor: '#2563EB',
      borderColor: '#2563EB',
      color: '#ffffff'
    },
    teamLeadBadge: {
      padding: '2px 10px',
      backgroundColor: '#FEF3C7',
      color: '#92400E',
      borderRadius: '12px',
      fontSize: '11px',
      fontWeight: '500',
      display: 'inline-flex',
      alignItems: 'center',
      gap: '4px'
    },
    notesTextarea: {
      width: '100%',
      padding: '10px 14px',
      border: '2px solid #E2E8F0',
      borderRadius: '8px',
      fontSize: '14px',
      minHeight: '60px',
      resize: 'vertical',
      fontFamily: 'inherit',
      backgroundColor: '#F8FAFC',
      outline: 'none',
      transition: 'border-color 0.2s',
      marginTop: '12px'
    },
    errorMessage: {
      padding: '10px 14px',
      backgroundColor: '#FEF2F2',
      border: '1px solid #FECACA',
      borderRadius: '8px',
      color: '#DC2626',
      fontSize: '14px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginTop: '12px'
    },
    footer: {
      display: 'flex',
      gap: '12px',
      marginTop: '20px',
      paddingTop: '16px',
      borderTop: '1px solid #E2E8F0'
    },
    cancelBtn: {
      padding: '10px 20px',
      backgroundColor: '#F8FAFC',
      color: '#0F172A',
      border: '1px solid #E2E8F0',
      borderRadius: '8px',
      fontSize: '14px',
      fontWeight: '500',
      cursor: 'pointer',
      flex: 1,
      transition: 'all 0.2s'
    },
    assignBtn: {
      padding: '10px 20px',
      backgroundColor: '#2563EB',
      color: '#ffffff',
      border: 'none',
      borderRadius: '8px',
      fontSize: '14px',
      fontWeight: '600',
      cursor: 'pointer',
      flex: 2,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '8px',
      transition: 'all 0.2s'
    },
    loadingContainer: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '40px'
    },
    noStaff: {
      textAlign: 'center',
      padding: '40px',
      color: '#94A3B8'
    },
    selectedCount: {
      fontSize: '13px',
      color: '#64748B',
      marginTop: '8px'
    }
  };

  if (loading) {
    return (
      <div style={styles.overlay} onClick={onClose}>
        <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
          <div style={styles.loadingContainer}>
            <Loader2 size={32} style={{ animation: 'spin 1s linear infinite', color: '#2563EB' }} />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <div style={styles.header}>
          <div>
            <h3 style={styles.title}>Assign Staff to Booking</h3>
            <p style={styles.subtitle}>
              #{booking?._id?.slice(-8).toUpperCase()} • {booking?.vehicleMake} {booking?.vehicleModel}
            </p>
          </div>
          <button style={styles.closeBtn} onClick={onClose}>✕</button>
        </div>

        {error && (
          <div style={styles.errorMessage}>
            <AlertCircle size={18} />
            <span>{error}</span>
          </div>
        )}

        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span style={{ fontSize: '14px', fontWeight: '500', color: '#0F172A' }}>
              Select Staff Members
            </span>
            <span style={styles.selectedCount}>
              {selectedStaff.length} selected
            </span>
          </div>

          {staff.length === 0 ? (
            <div style={styles.noStaff}>
              <Users size={48} color="#94A3B8" />
              <p>No staff members available</p>
              <button
                onClick={() => window.location.href = '/partner/dashboard?tab=staff'}
                style={{
                  marginTop: '12px',
                  padding: '8px 16px',
                  backgroundColor: '#2563EB',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer'
                }}
              >
                Add Staff Members
              </button>
            </div>
          ) : (
            <div style={styles.staffList}>
              {staff.map((member) => (
                <div
                  key={member._id}
                  style={{
                    ...styles.staffItem,
                    ...(selectedStaff.includes(member._id) ? styles.staffItemSelected : {}),
                    ...(!member.isActive ? styles.staffItemDisabled : {})
                  }}
                  onClick={() => member.isActive && toggleStaff(member._id)}
                >
                  <div style={styles.staffAvatar}>
                    {member.firstName?.[0]}{member.lastName?.[0]}
                  </div>
                  <div style={styles.staffInfo}>
                    <div style={styles.staffName}>
                      {member.firstName} {member.lastName}
                      {teamLead === member._id && (
                        <span style={styles.teamLeadBadge}>
                          <Star size={12} /> Team Lead
                        </span>
                      )}
                    </div>
                    <div style={styles.staffDetails}>
                      <span>{member.email}</span>
                      <span>•</span>
                      {getRoleBadge(member.role)}
                      <span>•</span>
                      <span style={{ fontSize: '11px', color: '#94A3B8' }}>
                        {member.employeeId || 'N/A'}
                      </span>
                      {!member.isActive && (
                        <span style={{ color: '#DC2626', fontSize: '11px' }}>Inactive</span>
                      )}
                    </div>
                  </div>
                  <div>
                    <div style={{
                      ...styles.staffCheck,
                      ...(selectedStaff.includes(member._id) ? styles.staffCheckSelected : {})
                    }}>
                      {selectedStaff.includes(member._id) && <Check size={14} />}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          {selectedStaff.length > 1 && (
            <div style={{ marginTop: '12px' }}>
              <label style={{ fontSize: '13px', fontWeight: '500', color: '#0F172A' }}>
                Team Lead
              </label>
              <select
                value={teamLead || ''}
                onChange={(e) => setTeamLead(e.target.value || null)}
                style={{
                  width: '100%',
                  padding: '8px 12px',
                  border: '2px solid #E2E8F0',
                  borderRadius: '8px',
                  fontSize: '14px',
                  backgroundColor: '#F8FAFC',
                  marginTop: '4px',
                  outline: 'none'
                }}
              >
                <option value="">Select Team Lead</option>
                {staff
                  .filter(m => selectedStaff.includes(m._id))
                  .map(m => (
                    <option key={m._id} value={m._id}>
                      {m.firstName} {m.lastName}
                    </option>
                  ))
                }
              </select>
            </div>
          )}

          <div>
            <label style={{ fontSize: '13px', fontWeight: '500', color: '#0F172A', display: 'block', marginTop: '12px' }}>
              Staff Notes (Optional)
            </label>
            <textarea
              value={staffNotes}
              onChange={(e) => setStaffNotes(e.target.value)}
              placeholder="Add any special instructions for the staff..."
              style={styles.notesTextarea}
              maxLength="500"
            />
          </div>
        </div>

        <div style={styles.footer}>
          <button
            style={styles.cancelBtn}
            onClick={onClose}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#F1F5F9'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#F8FAFC'}
          >
            Cancel
          </button>
          <button
            style={styles.assignBtn}
            onClick={handleSubmit}
            disabled={assigning || selectedStaff.length === 0}
            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1D4ED8'}
            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2563EB'}
          >
            {assigning ? (
              <>
                <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
                Assigning...
              </>
            ) : (
              <>
                <UserCheck size={18} />
                Assign Staff ({selectedStaff.length})
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
};

export default StaffAssignmentModal;