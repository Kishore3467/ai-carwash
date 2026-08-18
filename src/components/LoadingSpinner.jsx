import React from 'react';

const LoadingSpinner = ({ message = 'Loading...' }) => {
  const styles = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px 20px',
      minHeight: '200px'
    },
    spinner: {
      width: '50px',
      height: '50px',
      border: '4px solid #e5e7eb',
      borderTop: '4px solid #2563eb',
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite'
    },
    message: {
      marginTop: '16px',
      fontSize: '14px',
      color: '#6b7280',
      fontWeight: '500'
    },
    spinnerContainer: {
      position: 'relative',
      width: '50px',
      height: '50px'
    },
    spinnerRing: {
      position: 'absolute',
      width: '100%',
      height: '100%',
      border: '4px solid transparent',
      borderTopColor: '#2563eb',
      borderRadius: '50%',
      animation: 'spin 0.8s linear infinite'
    },
    spinnerRing2: {
      position: 'absolute',
      width: '100%',
      height: '100%',
      border: '4px solid transparent',
      borderBottomColor: '#3b82f6',
      borderRadius: '50%',
      animation: 'spin 1.2s linear infinite reverse'
    }
  };

  // Add keyframes for animation
  const keyframes = `
    @keyframes spin {
      0% { transform: rotate(0deg); }
      100% { transform: rotate(360deg); }
    }
  `;

  return (
    <div style={styles.container}>
      <style>{keyframes}</style>
      <div style={styles.spinnerContainer}>
        <div style={styles.spinnerRing}></div>
        <div style={styles.spinnerRing2}></div>
      </div>
      {message && <div style={styles.message}>{message}</div>}
    </div>
  );
};

export default LoadingSpinner;