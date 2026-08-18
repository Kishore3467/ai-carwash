import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// ✅ Create axios instance with sessionStorage interceptor
const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: {
    'Content-Type': 'application/json'
  }
});

// ✅ Request interceptor - Add token from sessionStorage
api.interceptors.request.use(
  (config) => {
    const token = sessionStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// ✅ Response interceptor - Handle 401 errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Clear session
      sessionStorage.removeItem('authToken');
      sessionStorage.removeItem('user');
      sessionStorage.removeItem('sessionExpiry');
      
      // Redirect to login if not already there
      if (!window.location.pathname.includes('/login') && 
          !window.location.pathname.includes('/register')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

/**
 * Search address using Geoapify via backend
 */
export const searchAddress = async (input) => {
  try {
    const response = await api.get('/api/address/autocomplete', {
      params: {
        text: input,
        limit: 10
      }
    });

    if (response.data.success) {
      return response.data.data;
    }
    return [];
  } catch (error) {
    console.error('Error searching address:', error);
    return [];
  }
};

/**
 * Get address by postcode
 */
export const getAddressByPostcode = async (postcode) => {
  try {
    const response = await api.get(`/api/address/postcode/${encodeURIComponent(postcode)}`, {
      params: {
        limit: 1
      }
    });

    if (response.data.success) {
      return response.data.data;
    }
    return null;
  } catch (error) {
    console.error('Error getting address by postcode:', error);
    return null;
  }
};

/**
 * Geocode address to get coordinates
 */
export const geocodeAddress = async (address) => {
  try {
    const response = await api.get('/api/address/geocode', {
      params: {
        address: address
      }
    });

    if (response.data.success) {
      return response.data.data;
    }
    return null;
  } catch (error) {
    console.error('Error geocoding address:', error);
    return null;
  }
};

/**
 * Find nearby partners based on coordinates - PUBLIC ROUTE (no auth needed)
 */
export const findNearbyPartners = async (lat, lng, radius = 10) => {
  try {
    console.log('🔍 findNearbyPartners called with:', { lat, lng, radius });
    
    // ✅ This route is public, no token needed
    const response = await api.get('/api/partner/nearby', {
      params: {
        lat,
        lng,
        radius
      }
    });

    console.log('📡 API Response:', response.data);

    if (response.data.success) {
      return response.data.data || [];
    }
    return [];
  } catch (error) {
    console.error('❌ Error finding nearby partners:', error);
    if (error.response) {
      console.error('Response status:', error.response.status);
      console.error('Response data:', error.response.data);
    }
    throw error;
  }
};

/**
 * Get partner by ID
 */
export const getPartnerById = async (partnerId) => {
  try {
    const response = await api.get(`/api/partner/${partnerId}`);

    if (response.data.success) {
      return response.data.data;
    }
    return null;
  } catch (error) {
    console.error('Error getting partner by ID:', error);
    return null;
  }
};

/**
 * Get partner status
 */
export const getPartnerStatus = async () => {
  try {
    const response = await api.get('/api/partner/status');

    if (response.data.success) {
      return response.data.data;
    }
    return null;
  } catch (error) {
    console.error('Error getting partner status:', error);
    return null;
  }
};

export default api;