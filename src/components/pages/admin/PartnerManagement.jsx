import React, { useState, useEffect, useContext } from 'react';
import api from "../../../services/api";
import { AuthContext } from '../../../context/AuthContext';
import { 
  Building2, 
  Users, 
  CheckCircle, 
  XCircle, 
  Clock, 
  Mail,
  Phone,
  MapPin,
  Star,
  Eye,
  Loader2,
  AlertCircle,
  X
} from 'lucide-react';


const PartnerManagement = () => {
  const { token } = useContext(AuthContext);
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedApp, setSelectedApp] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [rejectionReason, setRejectionReason] = useState('');
  const [filter, setFilter] = useState('pending');

  useEffect(() => {
    fetchApplications();
  }, [filter]);

  const fetchApplications = async () => {
    setLoading(true);
    try {
     

      const response = await api.get(`/api/partner/admin/applications?status=${filter}`);
      
      if (response.data.success) {
        setApplications(response.data.data.applications);
      }
    } catch (error) {
      console.error('Error fetching applications:', error);
      setError(error.response?.data?.message || 'Failed to fetch applications');
    } finally {
      setLoading(false);
    }
  };

  const handleApprove = async (id) => {
    if (!window.confirm('Are you sure you want to approve this partner application?')) {
      return;
    }

    setProcessing(true);
    try {
  

      const response = await api.put(`/api/partner/admin/approve/${id}`);
      
      if (response.data.success) {
        alert('✅ Partner approved successfully! Email sent with credentials.');
        fetchApplications();
        setShowModal(false);
      }
    } catch (error) {
      console.error('Error approving:', error);
      alert(error.response?.data?.message || 'Failed to approve application');
    } finally {
      setProcessing(false);
    }
  };

  const handleReject = async (id) => {
    if (!window.confirm('Are you sure you want to reject this application?')) {
      return;
    }

    setProcessing(true);
    try {


      const response = await api.put(`/api/partner/admin/reject/${id}`, {
        rejectionReason: rejectionReason || 'Not specified'
      });
      
      if (response.data.success) {
        alert('❌ Partner application rejected');
        fetchApplications();
        setShowModal(false);
        setRejectionReason('');
      }
    } catch (error) {
      console.error('Error rejecting:', error);
      alert(error.response?.data?.message || 'Failed to reject application');
    } finally {
      setProcessing(false);
    }
  };

  const getStatusBadge = (status) => {
    const styles = {
      pending: { bg: '#FEF3C7', color: '#92400E', icon: <Clock size={13} /> },
      approved: { bg: '#D1FAE5', color: '#065F46', icon: <CheckCircle size={13} /> },
      rejected: { bg: '#FEE2E2', color: '#991B1B', icon: <XCircle size={13} /> },
      suspended: { bg: '#FEE2E2', color: '#991B1B', icon: <AlertCircle size={13} /> }
    };
    const style = styles[status] || styles.pending;
    return (
      <span style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        padding: '4px 12px',
        borderRadius: '20px',
        backgroundColor: style.bg,
        color: style.color,
        fontSize: '11.5px',
        fontWeight: '700'
      }}>
        {style.icon} {status.charAt(0).toUpperCase() + status.slice(1)}
      </span>
    );
  };

  const styles = {
    page: {
      background: '#F7F8FA',
      minHeight: '100vh',
      fontFamily: "'DM Sans', sans-serif",
    },
    container: {
      padding: '32px 24px 56px',
      maxWidth: '1280px',
      margin: '0 auto',
      marginTop: '72px',
      textAlign: 'left',
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '22px',
      flexWrap: 'wrap',
      gap: '16px'
    },
    title: {
      fontSize: '24px',
      fontWeight: '800',
      color: '#0F172A',
      letterSpacing: '-0.01em',
      margin: 0,
    },
    subtitle: {
      fontSize: '13px',
      color: '#667085',
      marginTop: '4px',
    },
    filters: {
      display: 'flex',
      gap: '4px',
      flexWrap: 'wrap',
      backgroundColor: '#ffffff',
      padding: '4px',
      borderRadius: '12px',
      border: '1.5px solid #E4E8EE',
    },
    filterBtn: {
      padding: '8px 16px',
      borderRadius: '9px',
      border: 'none',
      backgroundColor: 'transparent',
      color: '#667085',
      cursor: 'pointer',
      transition: 'background-color 0.15s ease, color 0.15s ease',
      fontSize: '12.5px',
      fontWeight: '600'
    },
    filterBtnActive: {
      backgroundColor: '#2563EB',
      color: '#ffffff',
    },
    tableWrapper: {
      backgroundColor: '#ffffff',
      borderRadius: '16px',
      border: '1px solid #EEF1F5',
      overflow: 'hidden',
      boxShadow: '0 1px 2px rgba(16,24,40,0.04)'
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse'
    },
    th: {
      padding: '13px 18px',
      textAlign: 'left',
      fontSize: '11px',
      fontWeight: '700',
      color: '#98A2B3',
      textTransform: 'uppercase',
      letterSpacing: '0.04em',
      borderBottom: '1px solid #EEF1F5',
      backgroundColor: '#FBFCFD'
    },
    td: {
      padding: '14px 18px',
      fontSize: '13.5px',
      color: '#101828',
      borderBottom: '1px solid #F5F6F8'
    },
    businessRow: {
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
    },
    businessBadge: {
      width: '32px',
      height: '32px',
      borderRadius: '9px',
      backgroundColor: '#EFF6FF',
      color: '#2563EB',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      flexShrink: 0,
    },
    businessName: {
      fontWeight: '700',
      color: '#101828',
      fontSize: '13.5px',
    },
    actionBtn: {
      padding: '7px 14px',
      borderRadius: '9px',
      border: 'none',
      cursor: 'pointer',
      fontSize: '12.5px',
      fontWeight: '600',
      marginRight: '6px',
      transition: 'background-color 0.15s ease'
    },
    approveBtn: {
      backgroundColor: '#059669',
      color: '#ffffff'
    },
    rejectBtn: {
      backgroundColor: '#DC2626',
      color: '#ffffff'
    },
    viewBtn: {
      backgroundColor: '#EFF6FF',
      color: '#2563EB'
    },
    modalOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(15, 23, 42, 0.55)',
      backdropFilter: 'blur(4px)',
      zIndex: 1000,
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '20px'
    },
    modal: {
      backgroundColor: '#ffffff',
      borderRadius: '20px',
      maxWidth: '580px',
      width: '100%',
      maxHeight: '90vh',
      overflowY: 'auto',
      padding: '28px',
      boxShadow: '0 30px 70px rgba(4,20,60,0.28)',
    },
    modalHeader: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'space-between',
      marginBottom: '18px',
    },
    modalTitle: {
      fontSize: '19px',
      fontWeight: '800',
      color: '#0F172A',
      display: 'flex',
      alignItems: 'center',
      gap: '10px',
      margin: 0,
    },
    modalCloseBtn: {
      width: '30px',
      height: '30px',
      borderRadius: '9px',
      border: 'none',
      backgroundColor: '#F1F4F8',
      color: '#667085',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      flexShrink: 0,
      transition: 'background-color 0.15s ease',
    },
    detailRow: {
      display: 'flex',
      padding: '10px 0',
      borderBottom: '1px solid #F5F6F8'
    },
    detailLabel: {
      width: '110px',
      flexShrink: 0,
      fontWeight: '600',
      color: '#98A2B3',
      fontSize: '12.5px',
    },
    detailValue: {
      flex: 1,
      color: '#101828',
      fontSize: '13.5px',
      display: 'flex',
      alignItems: 'center',
    },
    modalActions: {
      display: 'flex',
      gap: '10px',
      marginTop: '20px',
      paddingTop: '18px',
      borderTop: '1px solid #EEF1F5'
    },
    loadingContainer: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      padding: '70px',
      color: '#667085',
      gap: '10px',
      fontSize: '13.5px',
    },
    emptyState: {
      textAlign: 'center',
      padding: '64px 20px',
      color: '#667085'
    },
    textarea: {
      width: '100%',
      padding: '11px 14px',
      fontSize: '13.5px',
      border: '1.5px solid #E4E8EE',
      borderRadius: '10px',
      outline: 'none',
      minHeight: '80px',
      resize: 'vertical',
      fontFamily: 'inherit',
      marginTop: '8px',
      backgroundColor: '#F8FAFC',
      transition: 'border-color 0.15s ease',
    }
  };

  if (loading) {
    return (
      <div style={styles.page}>
        <div style={styles.loadingContainer}>
          <Loader2 size={28} style={{ animation: 'spin 1s linear infinite', color: '#2563EB' }} />
          <span>Loading applications...</span>
        </div>
        <style>{`@keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }`}</style>
      </div>
    );
  }

  return (
    <div style={styles.page}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700;800&display=swap');
        * { box-sizing: border-box; }
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .pm-row:hover { background-color: #FBFCFD; }
        .pm-textarea:focus { border-color: #2563EB !important; background-color: #FFFFFF !important; }
        @media (max-width: 720px) {
          .pm-table-wrapper { overflow-x: auto; }
        }
      `}</style>
      <div style={styles.container}>
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>Partner Applications</h1>
            <p style={styles.subtitle}>{applications.length} {filter !== 'all' ? filter : ''} application{applications.length !== 1 ? 's' : ''}</p>
          </div>
          <div style={styles.filters}>
            {['pending', 'approved', 'rejected', 'all'].map((status) => (
              <button
                key={status}
                style={{
                  ...styles.filterBtn,
                  ...(filter === status ? styles.filterBtnActive : {})
                }}
                onClick={() => setFilter(status)}
              >
                {status.charAt(0).toUpperCase() + status.slice(1)}
              </button>
            ))}
          </div>
        </div>

        <div className="pm-table-wrapper" style={styles.tableWrapper}>
          {applications.length === 0 ? (
            <div style={styles.emptyState}>
              <Building2 size={44} style={{ color: '#B8C4D9', marginBottom: '14px' }} />
              <p style={{ fontSize: '14.5px' }}>No {filter} applications found</p>
            </div>
          ) : (
            <table style={styles.table}>
              <thead>
                <tr>
                  <th style={styles.th}>Business Name</th>
                  <th style={styles.th}>Owner</th>
                  <th style={styles.th}>Email</th>
                  <th style={styles.th}>Status</th>
                  <th style={styles.th}>Submitted</th>
                  <th style={styles.th}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {applications.map((app) => (
                  <tr key={app._id} className="pm-row">
                    <td style={styles.td}>
                      <div style={styles.businessRow}>
                        <div style={styles.businessBadge}>
                          <Building2 size={15} />
                        </div>
                        <div style={styles.businessName}>{app.businessName}</div>
                      </div>
                    </td>
                    <td style={styles.td}>
                      {app.userId?.firstName} {app.userId?.lastName}
                    </td>
                    <td style={{ ...styles.td, color: '#667085' }}>{app.userId?.email}</td>
                    <td style={styles.td}>{getStatusBadge(app.status)}</td>
                    <td style={{ ...styles.td, color: '#667085' }}>
                      {new Date(app.createdAt).toLocaleDateString()}
                    </td>
                    <td style={styles.td}>
                      {app.status === 'pending' && (
                        <>
                          <button
                            style={{
                              ...styles.actionBtn,
                              ...styles.approveBtn
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#047857'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#059669'}
                            onClick={() => {
                              setSelectedApp(app);
                              setShowModal(true);
                            }}
                          >
                            Approve
                          </button>
                          <button
                            style={{
                              ...styles.actionBtn,
                              ...styles.rejectBtn
                            }}
                            onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#B91C1C'}
                            onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#DC2626'}
                            onClick={() => {
                              setSelectedApp(app);
                              setShowModal(true);
                            }}
                          >
                            Reject
                          </button>
                        </>
                      )}
                      <button
                        style={{
                          ...styles.actionBtn,
                          ...styles.viewBtn
                        }}
                        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#DBEAFE'}
                        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#EFF6FF'}
                        onClick={() => {
                          setSelectedApp(app);
                          setShowModal(true);
                        }}
                      >
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>

        {/* Modal */}
        {showModal && selectedApp && (
          <div style={styles.modalOverlay} onClick={() => setShowModal(false)}>
            <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
              <div style={styles.modalHeader}>
                <h2 style={styles.modalTitle}>
                  <Building2 size={20} color="#2563EB" />
                  Application Details
                </h2>
                <button
                  style={styles.modalCloseBtn}
                  onClick={() => setShowModal(false)}
                  onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#E4E8EE'}
                  onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#F1F4F8'}
                >
                  <X size={15} />
                </button>
              </div>

              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Business Name</span>
                <span style={styles.detailValue}>{selectedApp.businessName}</span>
              </div>

              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Owner</span>
                <span style={styles.detailValue}>
                  {selectedApp.userId?.firstName} {selectedApp.userId?.lastName}
                </span>
              </div>

              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Email</span>
                <span style={styles.detailValue}>
                  <Mail size={14} color="#98A2B3" style={{ marginRight: '7px' }} />
                  {selectedApp.userId?.email}
                </span>
              </div>

              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Phone</span>
                <span style={styles.detailValue}>
                  <Phone size={14} color="#98A2B3" style={{ marginRight: '7px' }} />
                  {selectedApp.contactPhone}
                </span>
              </div>

              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Address</span>
                <span style={styles.detailValue}>
                  <MapPin size={14} color="#98A2B3" style={{ marginRight: '7px', flexShrink: 0 }} />
                  {selectedApp.businessAddress?.street}, {selectedApp.businessAddress?.city}, {selectedApp.businessAddress?.postcode}
                </span>
              </div>

              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Status</span>
                <span style={styles.detailValue}>{getStatusBadge(selectedApp.status)}</span>
              </div>

              <div style={styles.detailRow}>
                <span style={styles.detailLabel}>Services</span>
                <span style={styles.detailValue}>
                  {selectedApp.servicesOffered?.map(s => s.name).join(', ') || 'N/A'}
                </span>
              </div>

              {selectedApp.description && (
                <div style={styles.detailRow}>
                  <span style={styles.detailLabel}>Description</span>
                  <span style={styles.detailValue}>{selectedApp.description}</span>
                </div>
              )}

              {selectedApp.status === 'pending' && (
                <>
                  <div style={{ marginTop: '18px' }}>
                    <label style={{ fontSize: '12.5px', fontWeight: '700', color: '#344054' }}>
                      Rejection reason (if rejecting)
                    </label>
                    <textarea
                      className="pm-textarea"
                      style={styles.textarea}
                      value={rejectionReason}
                      onChange={(e) => setRejectionReason(e.target.value)}
                      placeholder="Enter reason for rejection..."
                    />
                  </div>

                  <div style={styles.modalActions}>
                    <button
                      style={{
                        ...styles.actionBtn,
                        ...styles.approveBtn,
                        padding: '11px 24px',
                        fontSize: '13.5px',
                        flex: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#047857'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#059669'}
                      onClick={() => handleApprove(selectedApp._id)}
                      disabled={processing}
                    >
                      {processing ? <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> : <><CheckCircle size={15} /> Approve</>}
                    </button>
                    <button
                      style={{
                        ...styles.actionBtn,
                        ...styles.rejectBtn,
                        padding: '11px 24px',
                        fontSize: '13.5px',
                        flex: 1,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '6px',
                      }}
                      onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#B91C1C'}
                      onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#DC2626'}
                      onClick={() => handleReject(selectedApp._id)}
                      disabled={processing}
                    >
                      {processing ? <Loader2 size={15} style={{ animation: 'spin 1s linear infinite' }} /> : <><XCircle size={15} /> Reject</>}
                    </button>
                  </div>
                </>
              )}

              <button
                style={{
                  marginTop: '16px',
                  padding: '10px 20px',
                  backgroundColor: '#F1F4F8',
                  color: '#344054',
                  border: 'none',
                  borderRadius: '10px',
                  cursor: 'pointer',
                  fontSize: '13.5px',
                  fontWeight: '600',
                  width: '100%',
                  transition: 'background-color 0.15s ease',
                }}
                onClick={() => setShowModal(false)}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#E4E8EE'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#F1F4F8'}
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default PartnerManagement;