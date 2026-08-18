import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

// ✅ Create Stripe Checkout Session
export const createCheckoutSession = async (bookingId) => {
  try {
    const token = sessionStorage.getItem('authToken');
    const response = await axios.post(
      `${API_URL}/api/payments/create-checkout-session`,
      { bookingId },
      {
        headers: {
          'Authorization': token ? `Bearer ${token}` : undefined
        },
        withCredentials: true
      }
    );

    return response.data;
  } catch (error) {
    console.error('Create checkout session error:', error);
    throw error.response?.data || error;
  }
};

// ✅ Verify Payment Status
export const verifyPayment = async (bookingId) => {
  try {
    const token = sessionStorage.getItem('authToken');
    const response = await axios.get(
      `${API_URL}/api/payments/verify/${bookingId}`,
      {
        headers: {
          'Authorization': token ? `Bearer ${token}` : undefined
        },
        withCredentials: true
      }
    );

    return response.data;
  } catch (error) {
    console.error('Verify payment error:', error);
    throw error.response?.data || error;
  }
};

// ✅ Get Payment Status (Public)
export const getPaymentStatus = async (sessionId) => {
  try {
    const response = await axios.get(
      `${API_URL}/api/payments/status`,
      {
        params: { session_id: sessionId }
      }
    );

    return response.data;
  } catch (error) {
    console.error('Get payment status error:', error);
    throw error.response?.data || error;
  }
};