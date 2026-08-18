import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

/**
 * Search address using Geoapify via backend
 */
export const searchAddress = async (input) => {
  try {
    const response = await axios.get(`${API_URL}/api/address/autocomplete`, {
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
    const response = await axios.get(`${API_URL}/api/address/postcode/${encodeURIComponent(postcode)}`, {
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
    const response = await axios.get(`${API_URL}/api/address/geocode`, {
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
 * Find nearby partners based on coordinates
 */
export const findNearbyPartners = async (lat, lng, radius = 10) => {
  try {
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_URL}/api/partner/nearby`, {
      params: {
        lat,
        lng,
        radius
      },
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.data.success) {
      return response.data.data;
    }
    return [];
  } catch (error) {
    console.error('Error finding nearby partners:', error);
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
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_URL}/api/partner/${partnerId}`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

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
    const token = localStorage.getItem('token');
    const response = await axios.get(`${API_URL}/api/partner/status`, {
      headers: {
        'Authorization': `Bearer ${token}`,
        'Content-Type': 'application/json'
      }
    });

    if (response.data.success) {
      return response.data.data;
    }
    return null;
  } catch (error) {
    console.error('Error getting partner status:', error);
    return null;
  }
};