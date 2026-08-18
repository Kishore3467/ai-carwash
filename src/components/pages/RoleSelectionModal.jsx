import React from 'react';
import { User, Store, X } from 'lucide-react';

const RoleSelectionModal = ({ isOpen, onClose, onSelectRole, onLoginClick }) => {
  if (!isOpen) return null;

  const handleRoleSelect = (role) => {
    onSelectRole(role);
  };

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} onClick={(e) => e.stopPropagation()}>
        <button 
          style={styles.closeBtn} 
          onClick={onClose}
          onMouseEnter={(e) => {
            e.currentTarget.style.backgroundColor = '#F1F5F9';
          }}
          onMouseLeave={(e) => {
            e.currentTarget.style.backgroundColor = 'transparent';
          }}
        >
          <X size={24} />
        </button>

        <div style={styles.header}>
          <h2 style={styles.title}>Join Washora 🚗</h2>
          <p style={styles.subtitle}>Choose how you want to use our service</p>
        </div>

        <div style={styles.optionsContainer}>
          {/* Customer Option */}
          <div 
            style={styles.optionCard}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.borderColor = '#2563EB';
              e.currentTarget.style.boxShadow = '0 8px 30px rgba(37, 99, 235, 0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.borderColor = '#E2E8F0';
              e.currentTarget.style.boxShadow = 'none';
            }}
            onClick={() => handleRoleSelect('customer')}
          >
            <div style={styles.iconWrapper}>
              <User size={40} style={{ color: '#2563EB' }} />
            </div>
            <h3 style={styles.optionTitle}>Customer</h3>
            <p style={styles.optionDesc}>
              Book car wash services, track orders, and enjoy premium cleaning
            </p>
            <div style={styles.featureList}>
              <span>✅ Book Services</span>
              <span>✅ Track Orders</span>
              <span>✅ Rate & Review</span>
            </div>
            <button 
              style={styles.selectBtnCustomer}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#1d4ed8';
                e.currentTarget.style.transform = 'scale(1.02)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#2563EB';
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              Register as Customer
            </button>
          </div>

          {/* Partner Option */}
          <div 
            style={styles.optionCard}
            onMouseEnter={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.borderColor = '#F59E0B';
              e.currentTarget.style.boxShadow = '0 8px 30px rgba(245, 158, 11, 0.15)';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.borderColor = '#E2E8F0';
              e.currentTarget.style.boxShadow = 'none';
            }}
            onClick={() => handleRoleSelect('partner')}
          >
            <div style={styles.iconWrapper}>
              <Store size={40} style={{ color: '#F59E0B' }} />
            </div>
            <h3 style={styles.optionTitle}>Partner</h3>
            <p style={styles.optionDesc}>
              List your car wash business, manage bookings, and grow revenue
            </p>
            <div style={styles.featureList}>
              <span>✅ List Your Shop</span>
              <span>✅ Manage Bookings</span>
              <span>✅ Track Earnings</span>
            </div>
            <button 
              style={styles.selectBtnPartner}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#D97706';
                e.currentTarget.style.transform = 'scale(1.02)';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#F59E0B';
                e.currentTarget.style.transform = 'scale(1)';
              }}
            >
              Register as Partner
            </button>
          </div>
        </div>

        <p style={styles.footerText}>
          Already have an account?{' '}
          <span 
            style={styles.loginLink} 
            onClick={onLoginClick}
            onMouseEnter={(e) => {
              e.currentTarget.style.textDecoration = 'underline';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.textDecoration = 'none';
            }}
          >
            Login here
          </span>
        </p>
      </div>
    </div>
  );
};

const styles = {
  overlay: {
    position: 'fixed',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0, 0, 0, 0.6)',
    backdropFilter: 'blur(8px)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 9999,
    padding: '20px',
    animation: 'fadeIn 0.3s ease',
  },
  modal: {
    backgroundColor: '#ffffff',
    borderRadius: '24px',
    maxWidth: '800px',
    width: '100%',
    padding: '40px',
    position: 'relative',
    animation: 'slideUp 0.4s ease',
    maxHeight: '90vh',
    overflowY: 'auto',
  },
  closeBtn: {
    position: 'absolute',
    top: '16px',
    right: '16px',
    background: 'none',
    border: 'none',
    cursor: 'pointer',
    color: '#94A3B8',
    padding: '8px',
    borderRadius: '50%',
    transition: 'all 0.2s',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
  },
  header: {
    textAlign: 'center',
    marginBottom: '32px',
  },
  title: {
    fontSize: '28px',
    fontWeight: '700',
    color: '#0F172A',
    marginBottom: '8px',
  },
  subtitle: {
    fontSize: '16px',
    color: '#64748B',
    margin: 0,
  },
  optionsContainer: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '24px',
    marginBottom: '32px',
  },
  optionCard: {
    border: '2px solid #E2E8F0',
    borderRadius: '16px',
    padding: '28px 24px',
    textAlign: 'center',
    cursor: 'pointer',
    transition: 'all 0.3s ease',
    backgroundColor: '#ffffff',
  },
  iconWrapper: {
    width: '72px',
    height: '72px',
    borderRadius: '50%',
    backgroundColor: '#F8FAFC',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    margin: '0 auto 16px',
  },
  optionTitle: {
    fontSize: '20px',
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: '8px',
  },
  optionDesc: {
    fontSize: '14px',
    color: '#64748B',
    marginBottom: '16px',
    lineHeight: '1.5',
  },
  featureList: {
    display: 'flex',
    flexDirection: 'column',
    gap: '6px',
    fontSize: '13px',
    color: '#475569',
    marginBottom: '20px',
    textAlign: 'left',
    paddingLeft: '8px',
  },
  selectBtnCustomer: {
    width: '100%',
    padding: '12px',
    backgroundColor: '#2563EB',
    color: '#ffffff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  selectBtnPartner: {
    width: '100%',
    padding: '12px',
    backgroundColor: '#F59E0B',
    color: '#ffffff',
    border: 'none',
    borderRadius: '10px',
    fontSize: '14px',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
  footerText: {
    textAlign: 'center',
    fontSize: '14px',
    color: '#64748B',
    margin: 0,
  },
  loginLink: {
    color: '#2563EB',
    fontWeight: '600',
    cursor: 'pointer',
    transition: 'all 0.2s',
  },
};

// Add animations
if (typeof document !== 'undefined') {
  const styleSheet = document.createElement("style");
  styleSheet.textContent = `
    @keyframes fadeIn {
      from { opacity: 0; }
      to { opacity: 1; }
    }
    @keyframes slideUp {
      from { 
        opacity: 0;
        transform: translateY(20px);
      }
      to { 
        opacity: 1;
        transform: translateY(0);
      }
    }
    @media (max-width: 640px) {
      .role-selection-modal .options-container {
        grid-template-columns: 1fr !important;
      }
    }
  `;
  document.head.appendChild(styleSheet);
}

export default RoleSelectionModal;