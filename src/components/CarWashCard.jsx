import React, { useState } from 'react';

const CarWashCard = ({ place, onClick, isSelected }) => {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [imageError, setImageError] = useState(false);

  const styles = {
    card: {
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      padding: '16px',
      border: '2px solid #e5e7eb',
      cursor: 'pointer',
      transition: 'all 0.25s cubic-bezier(0.4, 0, 0.2, 1)',
      position: 'relative',
      ...(isSelected && {
        borderColor: '#2563eb',
        boxShadow: '0 0 0 3px rgba(37, 99, 235, 0.15), 0 4px 12px rgba(37, 99, 235, 0.1)'
      })
    },
    cardHover: {
      transform: 'translateY(-2px)',
      boxShadow: '0 4px 12px rgba(0, 0, 0, 0.08)',
      borderColor: '#2563eb'
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: '8px',
      gap: '12px'
    },
    name: {
      fontSize: '16px',
      fontWeight: '700',
      color: '#1f2937',
      flex: '1',
      lineHeight: '1.3'
    },
    distance: {
      fontSize: '13px',
      fontWeight: '600',
      color: '#2563eb',
      backgroundColor: '#eff6ff',
      padding: '2px 10px',
      borderRadius: '20px',
      whiteSpace: 'nowrap'
    },
    address: {
      fontSize: '13px',
      color: '#6b7280',
      marginBottom: '8px',
      lineHeight: '1.4'
    },
    ratingSection: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginBottom: '8px',
      flexWrap: 'wrap'
    },
    stars: {
      color: '#f59e0b',
      fontSize: '14px',
      letterSpacing: '1px'
    },
    ratingText: {
      fontSize: '13px',
      color: '#374151',
      fontWeight: '500'
    },
    statusBadge: {
      fontSize: '12px',
      padding: '2px 10px',
      borderRadius: '20px',
      fontWeight: '600'
    },
    openNow: {
      backgroundColor: '#dcfce7',
      color: '#16a34a'
    },
    closedNow: {
      backgroundColor: '#fee2e2',
      color: '#dc2626'
    },
    details: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '6px',
      marginTop: '10px',
      paddingTop: '10px',
      borderTop: '1px solid #f3f4f6'
    },
    detailItem: {
      fontSize: '13px',
      color: '#374151',
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      whiteSpace: 'nowrap'
    },
    detailIcon: {
      fontSize: '16px'
    },
    actions: {
      display: 'flex',
      gap: '8px',
      marginTop: '12px',
      flexWrap: 'wrap'
    },
    actionButton: {
      flex: '1',
      padding: '6px 12px',
      fontSize: '12px',
      fontWeight: '600',
      border: 'none',
      borderRadius: '6px',
      cursor: 'pointer',
      transition: 'all 0.2s',
      textAlign: 'center',
      minWidth: '60px'
    },
    bookButton: {
      backgroundColor: '#2563eb',
      color: '#ffffff'
    },
    bookButtonHover: {
      backgroundColor: '#1d4ed8',
      transform: 'translateY(-1px)',
      boxShadow: '0 2px 8px rgba(37, 99, 235, 0.3)'
    },
    directionsButton: {
      backgroundColor: '#10b981',
      color: '#ffffff'
    },
    directionsButtonHover: {
      backgroundColor: '#059669',
      transform: 'translateY(-1px)',
      boxShadow: '0 2px 8px rgba(16, 185, 129, 0.3)'
    },
    callButton: {
      backgroundColor: '#8b5cf6',
      color: '#ffffff'
    },
    callButtonHover: {
      backgroundColor: '#7c3aed',
      transform: 'translateY(-1px)',
      boxShadow: '0 2px 8px rgba(139, 92, 246, 0.3)'
    },
    websiteButton: {
      backgroundColor: '#f59e0b',
      color: '#ffffff'
    },
    websiteButtonHover: {
      backgroundColor: '#d97706',
      transform: 'translateY(-1px)',
      boxShadow: '0 2px 8px rgba(245, 158, 11, 0.3)'
    },
    photo: {
      width: '100%',
      height: '120px',
      objectFit: 'cover',
      borderRadius: '8px',
      marginBottom: '10px',
      backgroundColor: '#f3f4f6'
    },
    photoPlaceholder: {
      width: '100%',
      height: '120px',
      borderRadius: '8px',
      marginBottom: '10px',
      backgroundColor: '#e5e7eb',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '14px',
      color: '#6b7280'
    },
    priceLevel: {
      fontSize: '12px',
      color: '#6b7280'
    }
  };

  const handleActionClick = (e, action) => {
    e.stopPropagation();
    
    switch(action) {
      case 'book':
        alert(`Booking service for ${place.name}\nThis feature is coming soon!`);
        break;
      case 'directions':
        const url = `https://www.google.com/maps/dir/?api=1&destination=${place.latitude},${place.longitude}`;
        window.open(url, '_blank');
        break;
      case 'call':
        if (place.phoneNumber) {
          window.location.href = `tel:${place.phoneNumber}`;
        } else {
          alert('Phone number not available');
        }
        break;
      case 'website':
        if (place.website) {
          window.open(place.website, '_blank');
        } else {
          alert('Website not available');
        }
        break;
      default:
        break;
    }
  };

  const handleCardClick = () => {
    if (onClick) {
      onClick(place);
    }
  };

  return (
    <div 
      style={styles.card}
      onClick={handleCardClick}
      onMouseEnter={(e) => {
        if (!isSelected) {
          e.currentTarget.style.transform = 'translateY(-2px)';
          e.currentTarget.style.boxShadow = '0 4px 12px rgba(0, 0, 0, 0.08)';
          e.currentTarget.style.borderColor = '#2563eb';
        }
      }}
      onMouseLeave={(e) => {
        if (!isSelected) {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = 'none';
          e.currentTarget.style.borderColor = '#e5e7eb';
        }
      }}
    >
      {place.photos && place.photos.length > 0 && !imageError ? (
        <img 
          src={place.photos[0]} 
          alt={place.name}
          style={styles.photo}
          onLoad={() => setImageLoaded(true)}
          onError={() => setImageError(true)}
        />
      ) : (
        <div style={styles.photoPlaceholder}>
          🚗 {place.name}
        </div>
      )}

      <div style={styles.header}>
        <div style={styles.name}>{place.name}</div>
        <div style={styles.distance}>{place.distance} km</div>
      </div>

      <div style={styles.address}>
        📍 {place.address}
      </div>

      <div style={styles.ratingSection}>
        <span style={styles.stars}>
          {'★'.repeat(Math.round(place.rating))}
          {'☆'.repeat(5 - Math.round(place.rating))}
        </span>
        <span style={styles.ratingText}>
          {place.rating} ({place.totalRatings} reviews)
        </span>
        {place.openNow !== undefined && (
          <span style={{
            ...styles.statusBadge,
            ...(place.openNow ? styles.openNow : styles.closedNow)
          }}>
            {place.openNow ? '🟢 Open' : '🔴 Closed'}
          </span>
        )}
      </div>

      <div style={styles.details}>
        {place.phoneNumber && (
          <div style={styles.detailItem}>
            <span style={styles.detailIcon}>📞</span>
            {place.phoneNumber}
          </div>
        )}
        {place.priceLevel > 0 && (
          <div style={styles.detailItem}>
            <span style={styles.detailIcon}>💰</span>
            {'£'.repeat(place.priceLevel)}
          </div>
        )}
        {place.website && (
          <div style={styles.detailItem}>
            <span style={styles.detailIcon}>🌐</span>
            Website
          </div>
        )}
        <div style={styles.detailItem}>
          <span style={styles.detailIcon}>🆔</span>
          {place.placeId?.substring(0, 8)}...
        </div>
      </div>

      <div style={styles.actions}>
        <button
          style={{
            ...styles.actionButton,
            ...styles.bookButton
          }}
          onClick={(e) => handleActionClick(e, 'book')}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = '#1d4ed8';
            e.target.style.transform = 'translateY(-1px)';
            e.target.style.boxShadow = '0 2px 8px rgba(37, 99, 235, 0.3)';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = '#2563eb';
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = 'none';
          }}
        >
          📅 Book Now
        </button>
        <button
          style={{
            ...styles.actionButton,
            ...styles.directionsButton
          }}
          onClick={(e) => handleActionClick(e, 'directions')}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = '#059669';
            e.target.style.transform = 'translateY(-1px)';
            e.target.style.boxShadow = '0 2px 8px rgba(16, 185, 129, 0.3)';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = '#10b981';
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = 'none';
          }}
        >
          🧭 Directions
        </button>
        <button
          style={{
            ...styles.actionButton,
            ...styles.callButton
          }}
          onClick={(e) => handleActionClick(e, 'call')}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = '#7c3aed';
            e.target.style.transform = 'translateY(-1px)';
            e.target.style.boxShadow = '0 2px 8px rgba(139, 92, 246, 0.3)';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = '#8b5cf6';
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = 'none';
          }}
        >
          📞 Call
        </button>
        <button
          style={{
            ...styles.actionButton,
            ...styles.websiteButton
          }}
          onClick={(e) => handleActionClick(e, 'website')}
          onMouseEnter={(e) => {
            e.target.style.backgroundColor = '#d97706';
            e.target.style.transform = 'translateY(-1px)';
            e.target.style.boxShadow = '0 2px 8px rgba(245, 158, 11, 0.3)';
          }}
          onMouseLeave={(e) => {
            e.target.style.backgroundColor = '#f59e0b';
            e.target.style.transform = 'translateY(0)';
            e.target.style.boxShadow = 'none';
          }}
        >
          🌐 Website
        </button>
      </div>
    </div>
  );
};

export default CarWashCard;