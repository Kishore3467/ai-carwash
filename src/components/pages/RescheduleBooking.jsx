import React, { useState, useEffect, useContext } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { AuthContext } from "../../context/AuthContext";
import api from "../../services/api";
import {
  ChevronLeft,
  Calendar,
  Clock,
  Loader2,
  CheckCircle,
  AlertCircle,
  XCircle
} from "lucide-react";

const RescheduleBooking = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useContext(AuthContext);
  const [booking, setBooking] = useState(null);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [formData, setFormData] = useState({
    bookingDate: "",
    bookingTime: ""
  });

  const timeSlots = [
    "08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM",
    "12:00 PM", "01:00 PM", "02:00 PM", "03:00 PM",
    "04:00 PM", "05:00 PM", "06:00 PM"
  ];

  useEffect(() => {
    fetchBookingDetails();
  }, [id]);

  const fetchBookingDetails = async () => {
    try {
      const token = window.__authToken;
      const response = await api.get(
        `${process.env.VITE_API_URL}/api/bookings/${id}`,
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (response.data.success) {
        setBooking(response.data.data);
        // Pre-fill form with existing data
        const date = new Date(response.data.data.bookingDate);
        setFormData({
          bookingDate: date.toISOString().split('T')[0],
          bookingTime: response.data.data.bookingTime
        });
      }
    } catch (error) {
      setError('Failed to load booking');
    } finally {
      setLoading(false);
    }
  };

  const getTomorrowDate = () => {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    return date.toISOString().split('T')[0];
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.bookingDate || !formData.bookingTime) {
      setError('Please select both date and time');
      return;
    }

    setSubmitting(true);
    setError(null);

    try {
      const token = window.__authToken;
      const response = await api.put(
        `${process.env.VITE_API_URL}/api/bookings/${id}/reschedule`,
        formData,
        { headers: { Authorization: `Bearer ${token}` } }
      );

      if (response.data.success) {
        setSuccess(true);
        setTimeout(() => {
          navigate(`/bookings/${id}`);
        }, 2000);
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Failed to reschedule');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '60px' }}>
        <Loader2 size={40} className="spinner" color="#2563EB" />
      </div>
    );
  }

  if (!booking) {
    return <div>Booking not found</div>;
  }

  // Only allow reschedule for pending/confirmed bookings
  if (!['pending', 'confirmed'].includes(booking.status)) {
    return (
      <div style={{ maxWidth: '600px', margin: '80px auto', textAlign: 'center', padding: '20px' }}>
        <AlertCircle size={48} color="#DC2626" />
        <h2>Cannot Reschedule</h2>
        <p>This booking is {booking.status} and cannot be rescheduled.</p>
        <Link to={`/bookings/${id}`} style={{ color: '#2563EB', textDecoration: 'none' }}>
          Back to Booking Details
        </Link>
      </div>
    );
  }

  return (
    <div style={{ maxWidth: '600px', margin: '80px auto', padding: '20px' }}>
      <Link to={`/bookings/${id}`} style={{ display: 'flex', alignItems: 'center', gap: '8px', color: '#64748B', textDecoration: 'none', marginBottom: '24px' }}>
        <ChevronLeft size={16} />
        Back to Booking
      </Link>

      <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#0F172A', marginBottom: '8px' }}>
        Reschedule Booking
      </h1>
      <p style={{ color: '#64748B', marginBottom: '24px' }}>
        Change the date and time for your {booking.vehicleMake} {booking.vehicleModel}
      </p>

      {success && (
        <div style={{ padding: '16px', backgroundColor: '#D1FAE5', borderRadius: '8px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <CheckCircle size={20} color="#059669" />
          <span style={{ color: '#059669' }}>Booking rescheduled successfully! Redirecting...</span>
        </div>
      )}

      {error && (
        <div style={{ padding: '16px', backgroundColor: '#FEF2F2', borderRadius: '8px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <XCircle size={20} color="#DC2626" />
          <span style={{ color: '#DC2626' }}>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '16px', border: '1px solid #E2E8F0' }}>
        <div style={{ marginBottom: '20px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#0F172A', marginBottom: '6px' }}>
            Date <span style={{ color: '#EF4444' }}>*</span>
          </label>
          <input
            type="date"
            name="bookingDate"
            value={formData.bookingDate}
            onChange={handleChange}
            min={getTomorrowDate()}
            style={{
              width: '100%',
              padding: '12px 16px',
              border: '2px solid #E2E8F0',
              borderRadius: '8px',
              fontSize: '14px',
              backgroundColor: '#F8FAFC',
              outline: 'none',
            }}
            required
          />
        </div>

        <div style={{ marginBottom: '24px' }}>
          <label style={{ display: 'block', fontSize: '14px', fontWeight: '500', color: '#0F172A', marginBottom: '6px' }}>
            Time <span style={{ color: '#EF4444' }}>*</span>
          </label>
          <select
            name="bookingTime"
            value={formData.bookingTime}
            onChange={handleChange}
            style={{
              width: '100%',
              padding: '12px 16px',
              border: '2px solid #E2E8F0',
              borderRadius: '8px',
              fontSize: '14px',
              backgroundColor: '#F8FAFC',
              outline: 'none',
            }}
            required
          >
            <option value="">Select a time</option>
            {timeSlots.map(time => (
              <option key={time} value={time}>{time}</option>
            ))}
          </select>
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button
            type="button"
            onClick={() => navigate(`/bookings/${id}`)}
            style={{
              padding: '12px 24px',
              backgroundColor: '#F8FAFC',
              color: '#374151',
              border: '2px solid #E2E8F0',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '500',
              cursor: 'pointer',
              flex: 1,
            }}
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={submitting || success}
            style={{
              padding: '12px 24px',
              backgroundColor: '#2563EB',
              color: '#ffffff',
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              flex: 2,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px',
            }}
          >
            {submitting ? (
              <>
                <Loader2 size={18} className="spinner" />
                Rescheduling...
              </>
            ) : (
              <>
                <Calendar size={18} />
                Confirm New Date
              </>
            )}
          </button>
        </div>
      </form>

      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        .spinner { animation: spin 1s linear infinite; }
      `}</style>
    </div>
  );
};

export default RescheduleBooking;