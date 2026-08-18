export const formatDistance = (distance) => {
  if (!distance && distance !== 0) return 'N/A';
  return `${distance.toFixed(1)} km`;
};

export const formatRating = (rating) => {
  if (!rating) return 'No rating';
  return rating.toFixed(1);
};

export const getStarRating = (rating) => {
  const fullStars = Math.round(rating || 0);
  const emptyStars = 5 - fullStars;
  return '★'.repeat(fullStars) + '☆'.repeat(emptyStars);
};

export const formatPhoneNumber = (phone) => {
  if (!phone) return 'No phone number';
  // Simple formatting - can be enhanced
  return phone.replace(/\s/g, '');
};

export const truncateText = (text, maxLength = 100) => {
  if (!text) return '';
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
};

export const getMarkerColor = (rating) => {
  if (rating >= 4.5) return '#22c55e';
  if (rating >= 4.0) return '#0ea5e9';
  if (rating >= 3.0) return '#f59e0b';
  return '#ef4444';
};

export const isOpenNow = (openingHours) => {
  if (!openingHours || !openingHours.length) return false;
  // Simple implementation - can be enhanced with actual time checking
  return true;
};

export const getPriceLevel = (level) => {
  if (!level) return 'Not specified';
  return '£'.repeat(level) || 'Not specified';
};

export const debounce = (func, wait) => {
  let timeout;
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout);
      func(...args);
    };
    clearTimeout(timeout);
    timeout = setTimeout(later, wait);
  };
};

export const capitalizeWords = (str) => {
  if (!str) return '';
  return str.replace(/\b\w/g, l => l.toUpperCase());
};

export const getCoordinatesFromPlace = (place) => {
  if (!place) return null;
  return {
    latitude: place.latitude || place.geometry?.location?.lat || null,
    longitude: place.longitude || place.geometry?.location?.lng || null
  };
};

export const sortByDistance = (places) => {
  if (!places || !places.length) return [];
  return [...places].sort((a, b) => (a.distance || 0) - (b.distance || 0));
};

export const filterByRating = (places, minRating = 0) => {
  if (!places || !places.length) return [];
  return places.filter(place => (place.rating || 0) >= minRating);
};

export const getUniqueTypes = (places) => {
  if (!places || !places.length) return [];
  const types = new Set();
  places.forEach(place => {
    if (place.types && place.types.length) {
      place.types.forEach(type => types.add(type));
    }
  });
  return Array.from(types);
};