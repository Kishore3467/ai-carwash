import React, { useState } from 'react';
import api from "../../services/api";
import {
  Star,
  Loader2,
  AlertCircle,
  CheckCircle
} from 'lucide-react';

const ReviewForm = ({
  bookingId,
  customerEmail,
  onSuccess,
  onCancel
}) => {
  const [rating, setRating] = useState(0);
  const [hoverRating, setHoverRating] = useState(0);

  const [title, setTitle] = useState('');
  const [comment, setComment] = useState('');

  const [email, setEmail] = useState(
    customerEmail || ''
  );

  const [serviceQuality, setServiceQuality] =
    useState(5);

  const [punctuality, setPunctuality] =
    useState(5);

  const [professionalism, setProfessionalism] =
    useState(5);

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  // ============================================
  // SUBMIT REVIEW
  // ============================================

  const handleSubmit = async (e) => {
    e.preventDefault();

    setError(null);

    // --------------------------------------------
    // Validate Booking ID
    // --------------------------------------------

    if (!bookingId) {
      console.error(
        '❌ ReviewForm: bookingId is missing'
      );

      setError(
        'Booking ID is missing. Please reopen the completed booking and try again.'
      );

      return;
    }

    // --------------------------------------------
    // Validate Email
    // --------------------------------------------

    const finalEmail =
      String(
        email || customerEmail || ''
      )
        .trim()
        .toLowerCase();

    if (!finalEmail) {
      setError(
        'Please enter the email used for this booking.'
      );

      return;
    }

    // Basic email validation
    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(finalEmail)) {
      setError(
        'Please enter a valid email address.'
      );

      return;
    }

    // --------------------------------------------
    // Validate Rating
    // --------------------------------------------

    if (!rating || rating < 1 || rating > 5) {
      setError(
        'Please select a rating.'
      );

      return;
    }

    // --------------------------------------------
    // Validate Title
    // --------------------------------------------

    const finalTitle = title.trim();

    if (!finalTitle) {
      setError(
        'Please enter a review title.'
      );

      return;
    }

    // --------------------------------------------
    // Validate Comment
    // --------------------------------------------

    const finalComment =
      comment.trim();

    if (
      !finalComment ||
      finalComment.length < 10
    ) {
      setError(
        'Please write a review (minimum 10 characters).'
      );

      return;
    }

    // --------------------------------------------
    // Final payload
    // --------------------------------------------

    const reviewPayload = {
      bookingId: String(bookingId),

      customerEmail: finalEmail,

      rating: Number(rating),

      title: finalTitle,

      comment: finalComment,

      serviceQuality:
        Number(serviceQuality),

      punctuality:
        Number(punctuality),

      professionalism:
        Number(professionalism)
    };

    // IMPORTANT DEBUG LOG
    console.log(
      '📤 REVIEW PAYLOAD:',
      reviewPayload
    );

    // --------------------------------------------
    // Start loading
    // --------------------------------------------

    setLoading(true);

    try {
      // ------------------------------------------
      // Get token if logged-in
      // Guest users won't have a token
      // ------------------------------------------

      const token =
        sessionStorage.getItem(
          'authToken'
        ) ||
        localStorage.getItem(
          'authToken'
        ) ||
        null;

      // ------------------------------------------
      // Headers
      // ------------------------------------------

      const headers = {
        'Content-Type':
          'application/json'
      };

      if (token) {
        headers.Authorization =
          `Bearer ${token}`;
      }

      // ------------------------------------------
      // Submit review
      // ------------------------------------------

      const response =
        await api.post(
          '/api/reviews',
          reviewPayload,
          {
            headers,
            withCredentials: true
          }
        );

      console.log(
        '✅ Review response:',
        response.data
      );

      // ------------------------------------------
      // Success
      // ------------------------------------------

      if (response.data?.success) {
        setSuccess(true);

        setTimeout(() => {
          if (onSuccess) {
            onSuccess(
              response.data.data
            );
          }
        }, 1500);

        return;
      }

      setError(
        response.data?.message ||
        'Failed to submit review.'
      );

    } catch (error) {
      console.error(
        '❌ Review submission error:',
        error
      );

      console.error(
        '❌ Server response:',
        error.response?.data
      );

      setError(
        error.response?.data?.message ||
        'Failed to submit review. Please try again.'
      );

    } finally {
      setLoading(false);
    }
  };

  // ============================================
  // STAR COMPONENT
  // ============================================

  const renderStars = (
    selected,
    hover,
    onChange
  ) => {
    return (
      <div
        style={{
          display: 'flex',
          gap: '4px'
        }}
      >
        {[1, 2, 3, 4, 5].map(
          (star) => (
            <Star
              key={star}
              size={32}
              fill={
                star <=
                (hover || selected)
                  ? '#F59E0B'
                  : 'none'
              }
              color={
                star <=
                (hover || selected)
                  ? '#F59E0B'
                  : '#D1D5DB'
              }
              style={{
                cursor: 'pointer',
                transition:
                  'all 0.2s',
                transform:
                  star <=
                  (hover || selected)
                    ? 'scale(1.1)'
                    : 'scale(1)'
              }}
              onMouseEnter={() =>
                setHoverRating(star)
              }
              onMouseLeave={() =>
                setHoverRating(0)
              }
              onClick={() =>
                onChange(star)
              }
            />
          )
        )}
      </div>
    );
  };

  // ============================================
  // STYLES
  // ============================================

  const styles = {
    container: {
      backgroundColor: '#ffffff',
      padding: '24px',
      borderRadius: '16px',
      border:
        '1px solid #E2E8F0',
      maxWidth: '600px',
      width: '100%'
    },

    title: {
      fontSize: '20px',
      fontWeight: '600',
      color: '#0F172A',
      marginBottom: '4px'
    },

    subtitle: {
      fontSize: '14px',
      color: '#64748B',
      marginBottom: '20px'
    },

    formGroup: {
      marginBottom: '16px'
    },

    label: {
      display: 'block',
      fontSize: '14px',
      fontWeight: '500',
      color: '#0F172A',
      marginBottom: '6px'
    },

    input: {
      width: '100%',
      padding: '10px 14px',
      border:
        '2px solid #E2E8F0',
      borderRadius: '8px',
      fontSize: '14px',
      transition:
        'all 0.2s',
      backgroundColor:
        '#F8FAFC',
      outline: 'none',
      color: '#0F172A',
      boxSizing: 'border-box'
    },

    textarea: {
      width: '100%',
      padding: '10px 14px',
      border:
        '2px solid #E2E8F0',
      borderRadius: '8px',
      fontSize: '14px',
      transition:
        'all 0.2s',
      backgroundColor:
        '#F8FAFC',
      outline: 'none',
      color: '#0F172A',
      minHeight: '100px',
      resize: 'vertical',
      fontFamily: 'inherit',
      boxSizing: 'border-box'
    },

    ratingGrid: {
      display: 'grid',
      gridTemplateColumns:
        '1fr 1fr 1fr',
      gap: '12px'
    },

    ratingItem: {
      padding: '8px',
      borderRadius: '8px',
      backgroundColor:
        '#F8FAFC',
      border:
        '1px solid #E2E8F0'
    },

    ratingLabel: {
      fontSize: '12px',
      color: '#64748B',
      fontWeight: '500',
      display: 'block',
      marginBottom: '4px'
    },

    submitBtn: {
      width: '100%',
      padding: '12px',
      backgroundColor:
        '#8B5CF6',
      color: '#ffffff',
      border: 'none',
      borderRadius: '8px',
      fontSize: '16px',
      fontWeight: '600',
      cursor: 'pointer',
      transition:
        'all 0.2s',
      display: 'flex',
      alignItems: 'center',
      justifyContent:
        'center',
      gap: '8px'
    },

    cancelBtn: {
      width: '100%',
      padding: '12px',
      backgroundColor:
        '#F8FAFC',
      color: '#0F172A',
      border:
        '1px solid #E2E8F0',
      borderRadius: '8px',
      fontSize: '16px',
      fontWeight: '500',
      cursor: 'pointer',
      transition:
        'all 0.2s'
    },

    buttonGroup: {
      display: 'flex',
      gap: '12px',
      marginTop: '16px'
    },

    error: {
      padding: '10px 14px',
      backgroundColor:
        '#FEF2F2',
      border:
        '1px solid #FECACA',
      borderRadius: '8px',
      color: '#DC2626',
      fontSize: '14px',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginBottom: '12px'
    },

    success: {
      textAlign: 'center',
      padding: '40px 20px'
    },

    successIcon: {
      width: '64px',
      height: '64px',
      borderRadius: '50%',
      backgroundColor:
        '#D1FAE5',
      display: 'flex',
      alignItems: 'center',
      justifyContent:
        'center',
      margin:
        '0 auto 16px'
    }
  };

  // ============================================
  // SUCCESS SCREEN
  // ============================================

  if (success) {
    return (
      <div
        style={
          styles.container
        }
      >
        <div
          style={
            styles.success
          }
        >
          <div
            style={
              styles.successIcon
            }
          >
            <CheckCircle
              size={32}
              color="#059669"
            />
          </div>

          <h3
            style={{
              color: '#0F172A',
              marginBottom: '4px'
            }}
          >
            Review Submitted! 🎉
          </h3>

          <p
            style={{
              color: '#64748B'
            }}
          >
            Thank you for your
            feedback!
          </p>
        </div>
      </div>
    );
  }

  // ============================================
  // FORM
  // ============================================

  return (
    <div
      style={
        styles.container
      }
    >
      <h3
        style={
          styles.title
        }
      >
        Write a Review
      </h3>

      <p
        style={
          styles.subtitle
        }
      >
        Share your experience
        with this service
      </p>

      {error && (
        <div
          style={
            styles.error
          }
        >
          <AlertCircle
            size={18}
          />

          <span>
            {error}
          </span>
        </div>
      )}

      <form
        onSubmit={handleSubmit}
      >

        {/* ================================== */}
        {/* CUSTOMER EMAIL */}
        {/* ================================== */}

        <div
          style={
            styles.formGroup
          }
        >
          <label
            style={
              styles.label
            }
          >
            Booking Email *
          </label>

          <input
            type="email"
            value={email}
            onChange={(e) =>
              setEmail(
                e.target.value
              )
            }
            placeholder="Enter the email used for booking"
            style={
              styles.input
            }
            autoComplete="email"
          />

          <div
            style={{
              fontSize: '12px',
              color: '#64748B',
              marginTop: '5px'
            }}
          >
            Please enter the same
            email used when making
            this booking.
          </div>
        </div>

        {/* ================================== */}
        {/* RATING */}
        {/* ================================== */}

        <div
          style={
            styles.formGroup
          }
        >
          <label
            style={
              styles.label
            }
          >
            Overall Rating *
          </label>

          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}
          >
            {renderStars(
              rating,
              hoverRating,
              setRating
            )}

            <span
              style={{
                fontSize: '14px',
                color: '#64748B'
              }}
            >
              {rating > 0
                ? `${rating}/5`
                : 'Select rating'}
            </span>
          </div>
        </div>

        {/* ================================== */}
        {/* TITLE */}
        {/* ================================== */}

        <div
          style={
            styles.formGroup
          }
        >
          <label
            style={
              styles.label
            }
          >
            Review Title *
          </label>

          <input
            type="text"
            value={title}
            onChange={(e) =>
              setTitle(
                e.target.value
              )
            }
            placeholder="Summarize your experience..."
            style={
              styles.input
            }
            maxLength={100}
          />
        </div>

        {/* ================================== */}
        {/* COMMENT */}
        {/* ================================== */}

        <div
          style={
            styles.formGroup
          }
        >
          <label
            style={
              styles.label
            }
          >
            Your Review *
          </label>

          <textarea
            value={comment}
            onChange={(e) =>
              setComment(
                e.target.value
              )
            }
            placeholder="Tell us about your experience..."
            style={
              styles.textarea
            }
            maxLength={500}
          />

          <div
            style={{
              fontSize: '12px',
              color: '#94A3B8',
              marginTop: '4px'
            }}
          >
            {comment.length}/500
            characters
          </div>
        </div>

        {/* ================================== */}
        {/* DETAILED RATINGS */}
        {/* ================================== */}

        <div
          style={
            styles.formGroup
          }
        >
          <label
            style={
              styles.label
            }
          >
            Detailed Ratings
          </label>

          <div
            style={
              styles.ratingGrid
            }
          >

            {/* SERVICE QUALITY */}

            <div
              style={
                styles.ratingItem
              }
            >
              <span
                style={
                  styles.ratingLabel
                }
              >
                Service Quality
              </span>

              <div
                style={{
                  display:
                    'flex',
                  gap: '4px'
                }}
              >
                {[1, 2, 3, 4, 5].map(
                  (star) => (
                    <Star
                      key={star}
                      size={16}
                      fill={
                        star <=
                        serviceQuality
                          ? '#F59E0B'
                          : 'none'
                      }
                      color={
                        star <=
                        serviceQuality
                          ? '#F59E0B'
                          : '#D1D5DB'
                      }
                      style={{
                        cursor:
                          'pointer'
                      }}
                      onClick={() =>
                        setServiceQuality(
                          star
                        )
                      }
                    />
                  )
                )}
              </div>
            </div>

            {/* PUNCTUALITY */}

            <div
              style={
                styles.ratingItem
              }
            >
              <span
                style={
                  styles.ratingLabel
                }
              >
                Punctuality
              </span>

              <div
                style={{
                  display:
                    'flex',
                  gap: '4px'
                }}
              >
                {[1, 2, 3, 4, 5].map(
                  (star) => (
                    <Star
                      key={star}
                      size={16}
                      fill={
                        star <=
                        punctuality
                          ? '#F59E0B'
                          : 'none'
                      }
                      color={
                        star <=
                        punctuality
                          ? '#F59E0B'
                          : '#D1D5DB'
                      }
                      style={{
                        cursor:
                          'pointer'
                      }}
                      onClick={() =>
                        setPunctuality(
                          star
                        )
                      }
                    />
                  )
                )}
              </div>
            </div>

            {/* PROFESSIONALISM */}

            <div
              style={
                styles.ratingItem
              }
            >
              <span
                style={
                  styles.ratingLabel
                }
              >
                Professionalism
              </span>

              <div
                style={{
                  display:
                    'flex',
                  gap: '4px'
                }}
              >
                {[1, 2, 3, 4, 5].map(
                  (star) => (
                    <Star
                      key={star}
                      size={16}
                      fill={
                        star <=
                        professionalism
                          ? '#F59E0B'
                          : 'none'
                      }
                      color={
                        star <=
                        professionalism
                          ? '#F59E0B'
                          : '#D1D5DB'
                      }
                      style={{
                        cursor:
                          'pointer'
                      }}
                      onClick={() =>
                        setProfessionalism(
                          star
                        )
                      }
                    />
                  )
                )}
              </div>
            </div>

          </div>
        </div>

        {/* ================================== */}
        {/* BUTTONS */}
        {/* ================================== */}

        <div
          style={
            styles.buttonGroup
          }
        >

          {onCancel && (
            <button
              type="button"
              style={
                styles.cancelBtn
              }
              onClick={
                onCancel
              }
              disabled={loading}
            >
              Cancel
            </button>
          )}

          <button
            type="submit"
            style={
              styles.submitBtn
            }
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2
                  size={20}
                  style={{
                    animation:
                      'spin 1s linear infinite'
                  }}
                />

                Submitting...
              </>
            ) : (
              'Submit Review ⭐'
            )}
          </button>

        </div>

      </form>

      <style>
        {`
          @keyframes spin {
            from {
              transform: rotate(0deg);
            }

            to {
              transform: rotate(360deg);
            }
          }
        `}
      </style>

    </div>
  );
};

export default ReviewForm;