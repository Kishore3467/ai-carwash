import React, { useState, useEffect, useRef } from 'react';
import { GoogleMap, Marker, InfoWindow, useJsApiLoader } from '@react-google-maps/api';

const CarWashMap = ({ carWashes, center, onMarkerClick, selectedPlace }) => {
  const mapRef = useRef(null);
  const [map, setMap] = useState(null);
  const [infoWindowOpen, setInfoWindowOpen] = useState(null);
  const [mapCenter, setMapCenter] = useState(center);

  const mapContainerStyle = {
    width: '100%',
    height: '100%'
  };

  const defaultCenter = {
    lat: center?.latitude || 51.5074,
    lng: center?.longitude || -0.1278
  };

  const mapOptions = {
    zoomControl: true,
    streetViewControl: false,
    mapTypeControl: false,
    fullscreenControl: true,
    styles: [
      {
        featureType: 'poi',
        elementType: 'labels',
        stylers: [{ visibility: 'off' }]
      }
    ]
  };

  useEffect(() => {
    if (center) {
      setMapCenter({
        lat: center.latitude,
        lng: center.longitude
      });
      if (map) {
        map.panTo({
          lat: center.latitude,
          lng: center.longitude
        });
        map.setZoom(12);
      }
    }
  }, [center, map]);

  useEffect(() => {
    if (selectedPlace && map) {
      map.panTo({
        lat: selectedPlace.latitude,
        lng: selectedPlace.longitude
      });
      map.setZoom(15);
      setInfoWindowOpen(selectedPlace.placeId);
    }
  }, [selectedPlace, map]);

  const onLoad = (mapInstance) => {
    setMap(mapInstance);
    mapRef.current = mapInstance;
  };

  const onUnmount = () => {
    setMap(null);
    mapRef.current = null;
  };

  const handleMarkerClick = (place) => {
    setInfoWindowOpen(place.placeId);
    if (onMarkerClick) {
      onMarkerClick(place);
    }
  };

  const handleInfoWindowClose = () => {
    setInfoWindowOpen(null);
  };

  // Custom marker icons
  const getMarkerIcon = (place) => {
    const isSelected = selectedPlace?.placeId === place.placeId;
    const rating = place.rating || 0;
    
    let color = '#2563eb'; // default blue
    if (rating >= 4.5) color = '#22c55e'; // green
    else if (rating >= 4.0) color = '#0ea5e9'; // light blue
    else if (rating >= 3.0) color = '#f59e0b'; // yellow
    else color = '#ef4444'; // red

    return {
      url: `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${isSelected ? 48 : 36}' height='${isSelected ? 48 : 36}'%3E%3Ccircle cx='${isSelected ? 24 : 18}' cy='${isSelected ? 24 : 18}' r='${isSelected ? 20 : 14}' fill='${color}' stroke='%23ffffff' stroke-width='3'/%3E%3Ctext x='${isSelected ? 24 : 18}' y='${isSelected ? 28 : 22}' text-anchor='middle' font-size='${isSelected ? 16 : 12}' font-weight='bold' fill='%23ffffff'%3E🚗%3C/text%3E%3C/svg%3E`,
      scaledSize: new window.google.maps.Size(isSelected ? 48 : 36, isSelected ? 48 : 36),
      anchor: new window.google.maps.Point(isSelected ? 24 : 18, isSelected ? 48 : 36)
    };
  };

  const styles = {
    infoWindowContent: {
      padding: '12px 8px',
      maxWidth: '250px'
    },
    infoWindowName: {
      fontSize: '16px',
      fontWeight: '700',
      color: '#1f2937',
      marginBottom: '4px'
    },
    infoWindowAddress: {
      fontSize: '13px',
      color: '#6b7280',
      marginBottom: '6px'
    },
    infoWindowRating: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginBottom: '4px'
    },
    ratingStars: {
      color: '#f59e0b',
      fontSize: '14px'
    },
    ratingText: {
      fontSize: '13px',
      color: '#374151'
    },
    infoWindowDistance: {
      fontSize: '13px',
      color: '#6b7280'
    },
    infoWindowOpen: {
      fontSize: '12px',
      padding: '2px 8px',
      borderRadius: '4px',
      display: 'inline-block',
      marginTop: '4px'
    },
    openNow: {
      backgroundColor: '#dcfce7',
      color: '#16a34a'
    },
    closedNow: {
      backgroundColor: '#fee2e2',
      color: '#dc2626'
    }
  };

  return (
    <GoogleMap
      mapContainerStyle={mapContainerStyle}
      center={mapCenter || defaultCenter}
      zoom={12}
      options={mapOptions}
      onLoad={onLoad}
      onUnmount={onUnmount}
    >
      {carWashes.map((place) => (
        <Marker
          key={place.placeId}
          position={{
            lat: place.latitude,
            lng: place.longitude
          }}
          icon={getMarkerIcon(place)}
          onClick={() => handleMarkerClick(place)}
          animation={window.google?.maps?.Animation?.DROP}
        />
      ))}

      {selectedPlace && infoWindowOpen === selectedPlace.placeId && (
        <InfoWindow
          position={{
            lat: selectedPlace.latitude,
            lng: selectedPlace.longitude
          }}
          onCloseClick={handleInfoWindowClose}
        >
          <div style={styles.infoWindowContent}>
            <div style={styles.infoWindowName}>
              {selectedPlace.name}
            </div>
            <div style={styles.infoWindowAddress}>
              {selectedPlace.address}
            </div>
            {selectedPlace.rating > 0 && (
              <div style={styles.infoWindowRating}>
                <span style={styles.ratingStars}>
                  {'★'.repeat(Math.round(selectedPlace.rating))}
                  {'☆'.repeat(5 - Math.round(selectedPlace.rating))}
                </span>
                <span style={styles.ratingText}>
                  {selectedPlace.rating} ({selectedPlace.totalRatings})
                </span>
              </div>
            )}
            <div style={styles.infoWindowDistance}>
              📍 {selectedPlace.distance} km away
            </div>
            {selectedPlace.openNow !== undefined && (
              <div
                style={{
                  ...styles.infoWindowOpen,
                  ...(selectedPlace.openNow ? styles.openNow : styles.closedNow)
                }}
              >
                {selectedPlace.openNow ? '🟢 Open Now' : '🔴 Closed'}
              </div>
            )}
            {selectedPlace.phoneNumber && (
              <div style={{ fontSize: '13px', color: '#374151', marginTop: '4px' }}>
                📞 {selectedPlace.phoneNumber}
              </div>
            )}
          </div>
        </InfoWindow>
      )}
    </GoogleMap>
  );
};

export default CarWashMap;