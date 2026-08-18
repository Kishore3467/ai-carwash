import React from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import ReviewForm from "../Review/ReviewForm";

const ReviewPage = () => {
  const { bookingId } = useParams();
  const navigate = useNavigate();

  console.log('🔗 REVIEW BOOKING ID:', bookingId);

  const handleReviewSuccess = (review) => {
    console.log('✅ Review submitted:', review);

    setTimeout(() => {
      navigate('/');
    }, 1500);
  };

  return (
    <div
      style={{
        minHeight: '100vh',
        background: '#F8FAFC',
        padding: '40px 20px',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'flex-start'
      }}
    >
      <ReviewForm
        bookingId={bookingId}
        customerEmail=""
        onSuccess={handleReviewSuccess}
        onCancel={() => navigate('/')}
      />
    </div>
  );
};

export default ReviewPage;