import React from 'react';

const EmptyState = ({ 
  message = 'No results found', 
  description = 'Try adjusting your search criteria',
  icon = '🔍'
}) => {
  const styles = {
    container: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '60px 20px',
      textAlign: 'center',
      minHeight: '300px'
    },
    icon: {
      fontSize: '64px',
      marginBottom: '16px',
      opacity: '0.6'
    },
    message: {
      fontSize: '20px',
      fontWeight: '600',
      color: '#1f2937',
      marginBottom: '8px'
    },
    description: {
      fontSize: '14px',
      color: '#6b7280',
      maxWidth: '400px',
      lineHeight: '1.6'
    },
    suggestions: {
      marginTop: '20px',
      padding: '16px',
      backgroundColor: '#f9fafb',
      borderRadius: '8px',
      maxWidth: '400px'
    },
    suggestionTitle: {
      fontSize: '13px',
      fontWeight: '600',
      color: '#374151',
      marginBottom: '8px'
    },
    suggestionList: {
      listStyle: 'none',
      padding: '0',
      margin: '0',
      textAlign: 'left'
    },
    suggestionItem: {
      fontSize: '13px',
      color: '#6b7280',
      padding: '4px 0',
      display: 'flex',
      alignItems: 'center',
      gap: '8px'
    },
    suggestionIcon: {
      fontSize: '16px'
    }
  };

  return (
    <div style={styles.container}>
      <div style={styles.icon}>{icon}</div>
      <div style={styles.message}>{message}</div>
      <div style={styles.description}>{description}</div>
      
      <div style={styles.suggestions}>
        <div style={styles.suggestionTitle}>💡 Suggestions:</div>
        <ul style={styles.suggestionList}>
          <li style={styles.suggestionItem}>
            <span style={styles.suggestionIcon}>📍</span>
            Check the spelling of your address
          </li>
          <li style={styles.suggestionItem}>
            <span style={styles.suggestionIcon}>📏</span>
            Try increasing the search radius
          </li>
          <li style={styles.suggestionItem}>
            <span style={styles.suggestionIcon}>🗺️</span>
            Try a different location
          </li>
          <li style={styles.suggestionItem}>
            <span style={styles.suggestionIcon}>🔄</span>
            Use a more general area name
          </li>
        </ul>
      </div>
    </div>
  );
};

export default EmptyState;