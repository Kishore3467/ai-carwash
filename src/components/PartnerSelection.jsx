import React, { useState, useEffect } from 'react';
import api from "../services/api";
import { 
  MapPin, 
  Star, 
  Phone, 
  Mail, 
  Globe, 
  Clock, 
  CheckCircle, 
  Loader2, 
  AlertCircle, 
  Image, 
  Users, 
  DollarSign, 
  Calendar,
  MessageSquare,
  ThumbsUp,
  Award,
  Store,
  ExternalLink,
  X,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { FaFacebook, FaInstagram, FaTwitter, FaYoutube, FaLinkedin, FaWhatsapp } from 'react-icons/fa';

const PartnerSelection = ({ address, coordinates, onSelectPartner, selectedPartner }) => {
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [radius, setRadius] = useState(10);
  const [selectedPartnerDetails, setSelectedPartnerDetails] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [modalLoading, setModalLoading] = useState(false);
  const [currentPhotoIndex, setCurrentPhotoIndex] = useState(0);

  useEffect(() => {
    console.log('🔍 PartnerSelection - Coordinates:', coordinates);
    console.log('🔍 PartnerSelection - Address:', address);
    
    if (coordinates?.lat && coordinates?.lng) {
      console.log('✅ Valid coordinates found, fetching partners...');
      fetchNearbyPartners();
    } else {
      console.log('❌ Invalid or missing coordinates');
    }
  }, [coordinates, radius]);

  const fetchNearbyPartners = async () => {
    setLoading(true);
    setError(null);
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await api.get(`${API_URL}/api/partner/nearby`, {
        params: {
          lat: coordinates.lat,
          lng: coordinates.lng,
          radius: radius
        }
      });
      
      console.log('📡 API Response:', response.data);
      
      if (response.data.success) {
        const results = response.data.data || [];
        console.log(`✅ Found ${results.length} partners`);
        setPartners(results);
        
        if (results.length === 0) {
          setError('No car wash partners found in this area. Try increasing the radius.');
        }
      } else {
        setError('Failed to fetch partners');
      }
    } catch (error) {
      console.error('❌ Error fetching partners:', error);
      setError(error.response?.data?.message || 'Failed to find nearby partners. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  // ✅ Fetch detailed shop information for a partner
  const fetchPartnerShopDetails = async (partnerId) => {
    setModalLoading(true);
    try {
      const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
      const response = await api.get(`${API_URL}/api/partner/shop/${partnerId}`);
      
      console.log('📡 Shop details response:', response.data);
      
      if (response.data.success) {
        setSelectedPartnerDetails({
          ...response.data.data,
          distance: partners.find(p => p._id === partnerId)?.distance || 0
        });
        setCurrentPhotoIndex(0);
        setShowModal(true);
      } else {
        alert('Failed to load partner details');
      }
    } catch (error) {
      console.error('❌ Error fetching partner details:', error);
      alert(error.response?.data?.message || 'Failed to load partner details. Please try again.');
    } finally {
      setModalLoading(false);
    }
  };

  // ✅ Open modal with partner details
  const openPartnerDetails = (partner) => {
    fetchPartnerShopDetails(partner._id);
  };

  // ✅ Close modal
  const closeModal = () => {
    setShowModal(false);
    setSelectedPartnerDetails(null);
    setCurrentPhotoIndex(0);
  };

  // ✅ Render stars
  const renderStars = (rating) => {
    const fullStars = Math.floor(rating || 0);
    const hasHalfStar = (rating || 0) % 1 >= 0.5;
    const emptyStars = 5 - fullStars - (hasHalfStar ? 1 : 0);
    
    return (
      <span style={{ color: '#F59E0B', fontSize: '18px', letterSpacing: '1px' }}>
        {'★'.repeat(fullStars)}
        {hasHalfStar && '½'}
        {'☆'.repeat(emptyStars)}
      </span>
    );
  };

  // ✅ Render social media icons
  const renderSocialMedia = (socialMedia) => {
    if (!socialMedia) return null;
    
    const icons = [];
    const socialMap = {
      facebook: <FaFacebook size={20} color="#1877F2" />,
      instagram: <FaInstagram size={20} color="#E4405F" />,
      twitter: <FaTwitter size={20} color="#1DA1F2" />,
      youtube: <FaYoutube size={20} color="#FF0000" />,
      linkedin: <FaLinkedin size={20} color="#0A66C2" />,
      whatsapp: <FaWhatsapp size={20} color="#25D366" />
    };
    
    Object.keys(socialMedia).forEach(key => {
      if (socialMedia[key] && socialMap[key]) {
        icons.push(
          <a 
            key={key} 
            href={socialMedia[key]} 
            target="_blank" 
            rel="noopener noreferrer"
            style={{ marginRight: '10px', display: 'inline-block', transition: 'transform 0.2s' }}
            onMouseEnter={(e) => e.currentTarget.style.transform = 'scale(1.1)'}
            onMouseLeave={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            {socialMap[key]}
          </a>
        );
      }
    });
    
    return icons.length > 0 ? (
      <div style={{ marginTop: '12px', padding: '8px 0' }}>
        <h4 style={{ fontSize: '14px', fontWeight: '600', color: '#0F172A', marginBottom: '8px' }}>
          Connect With Us
        </h4>
        <div>{icons}</div>
      </div>
    ) : null;
  };

  // ✅ Render hours
  const renderHours = (hours) => {
    console.log('⏰ Rendering hours with data:', hours);
    
    if (!hours) {
      console.log('⏰ No hours data found');
      return (
        <div style={{ marginTop: '16px', padding: '16px', backgroundColor: '#F8FAFC', borderRadius: '8px', textAlign: 'center' }}>
          <Clock size={32} color="#94A3B8" />
          <p style={{ color: '#64748B', marginTop: '8px' }}>Business hours not set</p>
        </div>
      );
    }

    const days = ['monday', 'tuesday', 'wednesday', 'thursday', 'friday', 'saturday', 'sunday'];
    const dayNames = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
    
    const hasData = days.some(day => hours[day] && (hours[day].open || hours[day].close));
    
    if (!hasData) {
      return (
        <div style={{ marginTop: '16px', padding: '16px', backgroundColor: '#F8FAFC', borderRadius: '8px', textAlign: 'center' }}>
          <Clock size={32} color="#94A3B8" />
          <p style={{ color: '#64748B', marginTop: '8px' }}>Business hours not set</p>
        </div>
      );
    }
    
    return (
      <div style={{ marginTop: '16px' }}>
        <h4 style={{ fontSize: '14px', fontWeight: '600', color: '#0F172A', marginBottom: '10px' }}>
          <Clock size={18} style={{ display: 'inline', marginRight: '8px' }} />
          Business Hours
        </h4>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: '1fr 1fr', 
          gap: '6px 20px',
          backgroundColor: '#F8FAFC',
          padding: '12px',
          borderRadius: '8px'
        }}>
          {days.map((day, index) => {
            const dayHours = hours[day] || { open: '09:00', close: '17:00', isOpen: true };
            const isOpen = dayHours.isOpen !== undefined ? dayHours.isOpen : (dayHours.open && dayHours.close);
            const openTime = dayHours.open || '09:00';
            const closeTime = dayHours.close || '17:00';
            
            return (
              <div key={day} style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                fontSize: '13px', 
                color: '#0F172A',
                padding: '6px 0',
                borderBottom: index < days.length - 1 ? '1px solid #E2E8F0' : 'none'
              }}>
                <span style={{ color: '#64748B', fontWeight: '500' }}>{dayNames[index]}</span>
                <span>
                  {isOpen ? (
                    <span style={{ color: '#059669', fontWeight: '500' }}>
                      {openTime} - {closeTime}
                    </span>
                  ) : (
                    <span style={{ color: '#DC2626', fontWeight: '500' }}>Closed</span>
                  )}
                </span>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  // ✅ Render services
  const renderServices = (services) => {
    if (!services || services.length === 0) return null;
    
    return (
      <div style={{ marginTop: '16px' }}>
        <h4 style={{ fontSize: '14px', fontWeight: '600', color: '#0F172A', marginBottom: '10px' }}>
          <DollarSign size={18} style={{ display: 'inline', marginRight: '8px' }} />
          Services & Pricing
        </h4>
        <div style={{ 
          display: 'grid', 
          gridTemplateColumns: '1fr 1fr', 
          gap: '8px'
        }}>
          {services.map((service, idx) => (
            <div key={idx} style={{
              display: 'flex',
              justifyContent: 'space-between',
              padding: '10px 14px',
              backgroundColor: '#F8FAFC',
              borderRadius: '8px',
              border: '1px solid #E2E8F0',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#EFF6FF';
              e.currentTarget.style.borderColor = '#2563EB';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#F8FAFC';
              e.currentTarget.style.borderColor = '#E2E8F0';
            }}
            >
              <span style={{ color: '#0F172A', fontWeight: '500' }}>{service.name}</span>
              <span style={{ color: '#2563EB', fontWeight: '700' }}>£{service.price}</span>
            </div>
          ))}
        </div>
      </div>
    );
  };

  // ✅ Render reviews
  const renderReviews = (reviews) => {
    if (!reviews || reviews.length === 0) {
      return (
        <div style={{ marginTop: '16px', padding: '16px', backgroundColor: '#F8FAFC', borderRadius: '8px', textAlign: 'center' }}>
          <MessageSquare size={32} color="#94A3B8" />
          <p style={{ color: '#64748B', marginTop: '8px' }}>No reviews yet</p>
        </div>
      );
    }
    
    return (
      <div style={{ marginTop: '16px' }}>
        <h4 style={{ fontSize: '14px', fontWeight: '600', color: '#0F172A', marginBottom: '10px' }}>
          <MessageSquare size={18} style={{ display: 'inline', marginRight: '8px' }} />
          Customer Reviews ({reviews.length})
        </h4>
        <div style={{ maxHeight: '250px', overflowY: 'auto' }}>
          {reviews.slice(0, 10).map((review, idx) => (
            <div key={idx} style={{
              padding: '12px 14px',
              backgroundColor: '#F8FAFC',
              borderRadius: '8px',
              marginBottom: '8px',
              border: '1px solid #E2E8F0'
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '16px' }}>{renderStars(review.rating || 5)}</span>
                <span style={{ fontSize: '13px', fontWeight: '500', color: '#0F172A' }}>
                  {review.userId?.firstName || 'Customer'} {review.userId?.lastName || ''}
                </span>
                <span style={{ fontSize: '11px', color: '#94A3B8', marginLeft: 'auto' }}>
                  {review.createdAt ? new Date(review.createdAt).toLocaleDateString('en-GB', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric'
                  }) : ''}
                </span>
              </div>
              <p style={{ fontSize: '13px', color: '#475569', marginTop: '6px', lineHeight: '1.5' }}>
                "{review.comment || 'Great service!'}"
              </p>
              {review.title && (
                <div style={{ fontSize: '12px', color: '#2563EB', fontWeight: '500', marginTop: '2px' }}>
                  {review.title}
                </div>
              )}
            </div>
          ))}
          {reviews.length > 10 && (
            <div style={{ textAlign: 'center', fontSize: '13px', color: '#94A3B8', padding: '8px' }}>
              +{reviews.length - 10} more reviews
            </div>
          )}
        </div>
      </div>
    );
  };

  // ✅ Render shop photos with slider
  const renderShopPhotos = (photos) => {
    if (!photos || photos.length === 0) return null;
    
    const nextPhoto = () => {
      setCurrentPhotoIndex(prev => (prev + 1) % photos.length);
    };
    
    const prevPhoto = () => {
      setCurrentPhotoIndex(prev => (prev - 1 + photos.length) % photos.length);
    };
    
    return (
      <div style={{ marginTop: '16px' }}>
        <h4 style={{ fontSize: '14px', fontWeight: '600', color: '#0F172A', marginBottom: '10px' }}>
          <Image size={18} style={{ display: 'inline', marginRight: '8px' }} />
          Shop Photos ({photos.length})
        </h4>
        <div style={{ 
          position: 'relative',
          borderRadius: '8px',
          overflow: 'hidden',
          backgroundColor: '#F1F5F9',
          aspectRatio: '16/9'
        }}>
          <img 
            src={photos[currentPhotoIndex]?.url} 
            alt={photos[currentPhotoIndex]?.caption || 'Shop photo'} 
            style={{ 
              width: '100%', 
              height: '100%', 
              objectFit: 'cover',
              transition: 'opacity 0.3s'
            }}
            onError={(e) => {
              e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="100" height="100" viewBox="0 0 24 24" fill="none" stroke="%2394A3B8" stroke-width="2"%3E%3Crect x="3" y="3" width="18" height="18" rx="2"/%3E%3Ccircle cx="8.5" cy="8.5" r="1.5"/%3E%3Cpolyline points="21 15 16 10 5 21"/%3E%3C/svg%3E';
            }}
          />
          {photos.length > 1 && (
            <>
              <button
                onClick={(e) => { e.stopPropagation(); prevPhoto(); }}
                style={{
                  position: 'absolute',
                  left: '8px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  backgroundColor: 'rgba(0,0,0,0.6)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '50%',
                  width: '36px',
                  height: '36px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.8)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.6)'}
              >
                <ChevronLeft size={20} />
              </button>
              <button
                onClick={(e) => { e.stopPropagation(); nextPhoto(); }}
                style={{
                  position: 'absolute',
                  right: '8px',
                  top: '50%',
                  transform: 'translateY(-50%)',
                  backgroundColor: 'rgba(0,0,0,0.6)',
                  color: '#ffffff',
                  border: 'none',
                  borderRadius: '50%',
                  width: '36px',
                  height: '36px',
                  cursor: 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  transition: 'all 0.2s'
                }}
                onMouseEnter={(e) => e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.8)'}
                onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'rgba(0,0,0,0.6)'}
              >
                <ChevronRight size={20} />
              </button>
            </>
          )}
        </div>
        {photos[currentPhotoIndex]?.caption && (
          <div style={{ 
            fontSize: '12px', 
            color: '#64748B', 
            textAlign: 'center', 
            marginTop: '4px' 
          }}>
            {photos[currentPhotoIndex].caption}
          </div>
        )}
        {/* Thumbnails */}
        {photos.length > 1 && (
          <div style={{ display: 'flex', gap: '6px', marginTop: '8px', overflowX: 'auto', paddingBottom: '4px' }}>
            {photos.map((photo, idx) => (
              <div
                key={idx}
                onClick={() => setCurrentPhotoIndex(idx)}
                style={{
                  width: '50px',
                  height: '50px',
                  borderRadius: '4px',
                  overflow: 'hidden',
                  cursor: 'pointer',
                  border: idx === currentPhotoIndex ? '2px solid #2563EB' : '1px solid #E2E8F0',
                  flexShrink: 0
                }}
              >
                <img 
                  src={photo.url} 
                  alt={photo.caption || 'Thumbnail'} 
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => {
                    e.target.src = 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="50" height="50" viewBox="0 0 24 24" fill="none" stroke="%2394A3B8" stroke-width="2"%3E%3Crect x="3" y="3" width="18" height="18" rx="2"/%3E%3Ccircle cx="8.5" cy="8.5" r="1.5"/%3E%3Cpolyline points="21 15 16 10 5 21"/%3E%3C/svg%3E';
                  }}
                />
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  // ✅ Render team members
  const renderTeamMembers = (team) => {
    if (!team || team.length === 0) return null;
    
    return (
      <div style={{ marginTop: '16px' }}>
        <h4 style={{ fontSize: '14px', fontWeight: '600', color: '#0F172A', marginBottom: '10px' }}>
          <Users size={18} style={{ display: 'inline', marginRight: '8px' }} />
          Team Members ({team.length})
        </h4>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '10px' }}>
          {team.map((member, idx) => (
            <div key={idx} style={{
              display: 'flex',
              alignItems: 'center',
              gap: '10px',
              padding: '8px 14px',
              backgroundColor: '#F8FAFC',
              borderRadius: '8px',
              border: '1px solid #E2E8F0',
              transition: 'all 0.2s'
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.backgroundColor = '#EFF6FF';
              e.currentTarget.style.borderColor = '#2563EB';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.backgroundColor = '#F8FAFC';
              e.currentTarget.style.borderColor = '#E2E8F0';
            }}
            >
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                backgroundColor: '#2563EB',
                color: '#ffffff',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '16px',
                fontWeight: '600'
              }}>
                {member.name?.charAt(0) || 'T'}
              </div>
              <div>
                <div style={{ fontSize: '14px', fontWeight: '500', color: '#0F172A' }}>{member.name}</div>
                <div style={{ fontSize: '12px', color: '#64748B' }}>{member.role || 'Team Member'}</div>
                {member.experience > 0 && (
                  <div style={{ fontSize: '11px', color: '#94A3B8' }}>{member.experience} years experience</div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    );
  };

  const styles = {
    container: {
      marginTop: '16px',
    },
    header: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '16px',
      flexWrap: 'wrap',
      gap: '12px',
    },
    title: {
      fontSize: '18px',
      fontWeight: '600',
      color: '#0F172A',
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
    },
    radiusSelector: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
    },
    radiusBtn: {
      padding: '4px 12px',
      borderRadius: '6px',
      border: '1px solid #E2E8F0',
      backgroundColor: '#ffffff',
      color: '#64748B',
      cursor: 'pointer',
      fontSize: '12px',
      fontWeight: '500',
      transition: 'all 0.2s',
    },
    radiusBtnActive: {
      backgroundColor: '#2563EB',
      color: '#ffffff',
      borderColor: '#2563EB',
    },
    partnerGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
      gap: '16px',
    },
    partnerCard: {
      backgroundColor: '#ffffff',
      borderRadius: '12px',
      border: '2px solid #E2E8F0',
      padding: '16px',
      cursor: 'pointer',
      transition: 'all 0.2s',
      position: 'relative',
    },
    partnerCardSelected: {
      borderColor: '#2563EB',
      boxShadow: '0 0 0 3px rgba(37, 99, 235, 0.1)',
    },
    partnerHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: '8px',
    },
    partnerName: {
      fontSize: '16px',
      fontWeight: '600',
      color: '#0F172A',
    },
    partnerDistance: {
      fontSize: '13px',
      color: '#2563EB',
      fontWeight: '500',
      backgroundColor: '#EFF6FF',
      padding: '2px 10px',
      borderRadius: '12px',
    },
    partnerAddress: {
      fontSize: '13px',
      color: '#64748B',
      marginBottom: '8px',
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
    },
    partnerRating: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginBottom: '8px',
      flexWrap: 'wrap',
    },
    stars: {
      color: '#F59E0B',
      fontSize: '16px',
      letterSpacing: '1px',
    },
    ratingText: {
      fontSize: '14px',
      color: '#0F172A',
      fontWeight: '500',
    },
    partnerDetails: {
      display: 'grid',
      gridTemplateColumns: '1fr 1fr',
      gap: '4px',
      fontSize: '13px',
      color: '#475569',
    },
    detailItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
    },
    partnerServices: {
      marginTop: '8px',
      display: 'flex',
      flexWrap: 'wrap',
      gap: '4px',
    },
    serviceTag: {
      padding: '2px 8px',
      backgroundColor: '#F1F5F9',
      borderRadius: '4px',
      fontSize: '11px',
      color: '#475569',
    },
    selectedBadge: {
      position: 'absolute',
      top: '12px',
      right: '12px',
      color: '#2563EB',
    },
    viewDetailsBtn: {
      marginTop: '12px',
      padding: '6px 12px',
      backgroundColor: '#F8FAFC',
      border: '1px solid #E2E8F0',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '13px',
      color: '#64748B',
      display: 'flex',
      alignItems: 'center',
      gap: '4px',
      justifyContent: 'center',
      width: '100%',
      transition: 'all 0.2s',
    },
    loadingContainer: {
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '40px',
      color: '#64748B',
    },
    errorContainer: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      padding: '12px 16px',
      backgroundColor: '#FEF2F2',
      borderRadius: '8px',
      color: '#DC2626',
      fontSize: '14px',
    },
    emptyState: {
      textAlign: 'center',
      padding: '40px',
      color: '#64748B',
    },
    modalOverlay: {
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0,0,0,0.6)',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      zIndex: 9999,
      padding: '20px',
      backdropFilter: 'blur(4px)',
    },
    modalContent: {
      backgroundColor: '#ffffff',
      borderRadius: '16px',
      maxWidth: '800px',
      width: '100%',
      maxHeight: '90vh',
      overflow: 'auto',
      position: 'relative',
      padding: '32px',
      animation: 'slideUp 0.3s ease-out',
    },
    modalClose: {
      position: 'sticky',
      top: 0,
      float: 'right',
      backgroundColor: '#F1F5F9',
      border: 'none',
      borderRadius: '50%',
      width: '40px',
      height: '40px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      cursor: 'pointer',
      fontSize: '18px',
      transition: 'all 0.2s',
      color: '#64748B',
      zIndex: 10,
    },
    modalTitle: {
      fontSize: '24px',
      fontWeight: '700',
      color: '#0F172A',
      marginBottom: '4px',
    },
    modalSubtitle: {
      fontSize: '14px',
      color: '#64748B',
      marginBottom: '16px',
    },
    modalHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'flex-start',
      marginBottom: '12px',
      flexWrap: 'wrap',
      gap: '12px',
    },
    modalRating: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      marginBottom: '8px',
    },
    modalStats: {
      display: 'flex',
      gap: '20px',
      flexWrap: 'wrap',
      padding: '12px 0',
      borderTop: '1px solid #E2E8F0',
      borderBottom: '1px solid #E2E8F0',
      marginTop: '12px',
    },
    modalStat: {
      display: 'flex',
      alignItems: 'center',
      gap: '6px',
      fontSize: '14px',
      color: '#64748B',
    },
    modalStatValue: {
      fontWeight: '600',
      color: '#0F172A',
    },
    selectBtn: {
      marginTop: '20px',
      padding: '12px 24px',
      backgroundColor: '#2563EB',
      color: '#ffffff',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      fontSize: '16px',
      fontWeight: '600',
      width: '100%',
      transition: 'all 0.2s',
    },
    description: {
      fontSize: '14px',
      color: '#475569',
      lineHeight: '1.6',
      marginTop: '12px',
      padding: '12px',
      backgroundColor: '#F8FAFC',
      borderRadius: '8px',
    },
  };

  if (loading) {
    return (
      <div style={styles.loadingContainer}>
        <Loader2 size={32} style={{ animation: 'spin 1s linear infinite', color: '#2563EB' }} />
        <p style={{ marginTop: '12px' }}>Finding nearby car wash partners...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div style={styles.errorContainer}>
        <AlertCircle size={18} />
        <span>{error}</span>
        <button
          onClick={fetchNearbyPartners}
          style={{
            marginLeft: 'auto',
            padding: '4px 12px',
            backgroundColor: '#2563EB',
            color: '#ffffff',
            border: 'none',
            borderRadius: '4px',
            cursor: 'pointer',
            fontSize: '12px',
          }}
          onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#1D4ED8'}
          onMouseLeave={(e) => e.currentTarget.style.backgroundColor = '#2563EB'}
        >
          Retry
        </button>
      </div>
    );
  }

  if (partners.length === 0) {
    return (
      <div style={styles.emptyState}>
        <MapPin size={48} color="#94A3B8" />
        <p style={{ marginTop: '12px', fontSize: '16px' }}>No car wash partners found nearby</p>
        <p style={{ fontSize: '14px', color: '#94A3B8', marginTop: '4px' }}>
          Try increasing the search radius or check your address
        </p>
      </div>
    );
  }

  return (
    <div style={styles.container}>
      <div style={styles.header}>
        <div style={styles.title}>
          <MapPin size={20} color="#2563EB" />
          Available Car Wash Partners ({partners.length})
        </div>
        <div style={styles.radiusSelector}>
          <span style={{ fontSize: '13px', color: '#64748B' }}>Radius:</span>
          {[5, 10, 15, 25].map((r) => (
            <button
              key={r}
              style={{
                ...styles.radiusBtn,
                ...(radius === r ? styles.radiusBtnActive : {}),
              }}
              onClick={() => setRadius(r)}
            >
              {r}km
            </button>
          ))}
        </div>
      </div>

      <div style={styles.partnerGrid}>
        {partners.map((partner) => (
          <div
            key={partner._id}
            style={{
              ...styles.partnerCard,
              ...(selectedPartner?._id === partner._id ? styles.partnerCardSelected : {}),
            }}
            onClick={() => {
              console.log('🖱️ Partner card clicked:', partner.businessName);
              console.log('🖱️ Partner ID:', partner._id);
              if (onSelectPartner) {
                onSelectPartner(partner);
              } else {
                console.error('❌ onSelectPartner is not defined!');
              }
            }}
            onMouseEnter={(e) => {
              if (selectedPartner?._id !== partner._id) {
                e.currentTarget.style.borderColor = '#94A3B8';
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 12px rgba(0,0,0,0.08)';
              }
            }}
            onMouseLeave={(e) => {
              if (selectedPartner?._id !== partner._id) {
                e.currentTarget.style.borderColor = '#E2E8F0';
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = 'none';
              }
            }}
          >
            {selectedPartner?._id === partner._id && (
              <CheckCircle size={20} style={styles.selectedBadge} />
            )}

            <div style={styles.partnerHeader}>
              <div style={styles.partnerName}>{partner.businessName}</div>
              <div style={styles.partnerDistance}>{partner.distance} km</div>
            </div>

            <div style={styles.partnerAddress}>
              <MapPin size={14} />
              {partner.businessAddress?.street}, {partner.businessAddress?.city}
            </div>

            <div style={styles.partnerRating}>
              <span style={styles.stars}>{renderStars(partner.averageRating || 0)}</span>
              <span style={styles.ratingText}>{partner.averageRating || 0}</span>
              <span style={{ fontSize: '12px', color: '#64748B' }}>
                ({partner.totalReviews || 0} reviews)
              </span>
            </div>

            <div style={styles.partnerDetails}>
              {partner.contactPhone && (
                <div style={styles.detailItem}>
                  <Phone size={14} color="#64748B" />
                  {partner.contactPhone}
                </div>
              )}
              {partner.contactEmail && (
                <div style={styles.detailItem}>
                  <Mail size={14} color="#64748B" />
                  {partner.contactEmail}
                </div>
              )}
              {partner.website && (
                <div style={styles.detailItem}>
                  <Globe size={14} color="#64748B" />
                  <a href={partner.website} target="_blank" rel="noopener noreferrer" style={{ color: '#2563EB', textDecoration: 'none' }}>
                    Website
                  </a>
                </div>
              )}
              {partner.operatingHours && (
                <div style={styles.detailItem}>
                  <Clock size={14} color="#64748B" />
                  {partner.operatingHours?.monday?.isOpen ? 'Open Now' : 'Closed'}
                </div>
              )}
            </div>

            {partner.servicesOffered && partner.servicesOffered.length > 0 && (
              <div style={styles.partnerServices}>
                {partner.servicesOffered.slice(0, 3).map((service, idx) => (
                  <span key={idx} style={styles.serviceTag}>
                    {service.name}
                  </span>
                ))}
                {partner.servicesOffered.length > 3 && (
                  <span style={styles.serviceTag}>
                    +{partner.servicesOffered.length - 3} more
                  </span>
                )}
              </div>
            )}

            {/* ✅ View Full Details Button */}
            <button
              style={styles.viewDetailsBtn}
              onClick={(e) => {
                e.stopPropagation();
                openPartnerDetails(partner);
              }}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#F1F5F9';
                e.currentTarget.style.borderColor = '#2563EB';
                e.currentTarget.style.color = '#2563EB';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#F8FAFC';
                e.currentTarget.style.borderColor = '#E2E8F0';
                e.currentTarget.style.color = '#64748B';
              }}
            >
              <ExternalLink size={16} />
              View Full Details
            </button>
          </div>
        ))}
      </div>

      {/* ✅ Full Details Modal */}
      {showModal && selectedPartnerDetails && (
        <div style={styles.modalOverlay} onClick={closeModal}>
          <div style={styles.modalContent} onClick={(e) => e.stopPropagation()}>
            <button 
              style={styles.modalClose} 
              onClick={closeModal}
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = '#FEE2E2';
                e.currentTarget.style.color = '#DC2626';
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = '#F1F5F9';
                e.currentTarget.style.color = '#64748B';
              }}
            >
              <X size={20} />
            </button>

            {modalLoading ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <Loader2 size={40} style={{ animation: 'spin 1s linear infinite', color: '#2563EB' }} />
                <p style={{ marginTop: '12px', color: '#64748B' }}>Loading details...</p>
              </div>
            ) : (
              <>
                {/* Header */}
                <div style={styles.modalHeader}>
                  <div>
                    <h2 style={styles.modalTitle}>{selectedPartnerDetails.businessName}</h2>
                    <div style={styles.modalSubtitle}>
                      <MapPin size={14} style={{ display: 'inline', marginRight: '4px' }} />
                      {selectedPartnerDetails.businessAddress?.street}, {selectedPartnerDetails.businessAddress?.city}, {selectedPartnerDetails.businessAddress?.postcode}
                    </div>
                  </div>
                  <div style={{ 
                    padding: '4px 12px', 
                    backgroundColor: '#EFF6FF', 
                    borderRadius: '20px',
                    fontSize: '13px',
                    color: '#2563EB',
                    fontWeight: '500'
                  }}>
                    {selectedPartnerDetails.distance} km away
                  </div>
                </div>

                {/* Rating & Stats */}
                <div style={styles.modalRating}>
                  <span style={{ fontSize: '20px' }}>{renderStars(selectedPartnerDetails.averageRating || 0)}</span>
                  <span style={{ fontSize: '18px', fontWeight: '600', color: '#0F172A' }}>
                    {selectedPartnerDetails.averageRating || 0}
                  </span>
                  <span style={{ fontSize: '14px', color: '#64748B' }}>
                    ({selectedPartnerDetails.totalReviews || 0} reviews)
                  </span>
                </div>

                <div style={styles.modalStats}>
                  <div style={styles.modalStat}>
                    <Store size={16} />
                    Bookings: <span style={styles.modalStatValue}>{selectedPartnerDetails.totalBookings || 0}</span>
                  </div>
                  <div style={styles.modalStat}>
                    <Users size={16} />
                    Team Size: <span style={styles.modalStatValue}>{selectedPartnerDetails.shopDetails?.teamSize || 0}</span>
                  </div>
                  <div style={styles.modalStat}>
                    <Award size={16} />
                    Status: <span style={styles.modalStatValue}>Verified</span>
                  </div>
                </div>

                {/* Description */}
                {selectedPartnerDetails.description && (
                  <div style={styles.description}>
                    <strong style={{ color: '#0F172A' }}>About:</strong> {selectedPartnerDetails.description}
                  </div>
                )}

                {/* Contact Details */}
                <div style={{ 
                  display: 'grid', 
                  gridTemplateColumns: '1fr 1fr', 
                  gap: '8px',
                  marginTop: '12px',
                  padding: '12px',
                  backgroundColor: '#F8FAFC',
                  borderRadius: '8px'
                }}>
                  <div><Phone size={16} style={{ display: 'inline', marginRight: '6px', color: '#64748B' }} /> {selectedPartnerDetails.contactPhone}</div>
                  <div><Mail size={16} style={{ display: 'inline', marginRight: '6px', color: '#64748B' }} /> {selectedPartnerDetails.contactEmail}</div>
                  {selectedPartnerDetails.website && (
                    <div style={{ gridColumn: 'span 2' }}>
                      <Globe size={16} style={{ display: 'inline', marginRight: '6px', color: '#64748B' }} />
                      <a href={selectedPartnerDetails.website} target="_blank" rel="noopener noreferrer" style={{ color: '#2563EB', textDecoration: 'none' }}>
                        {selectedPartnerDetails.website}
                      </a>
                    </div>
                  )}
                </div>

                {/* Services */}
                {renderServices(selectedPartnerDetails.servicesOffered)}

                {/* Shop Photos */}
                {renderShopPhotos(selectedPartnerDetails.shopPhotos || selectedPartnerDetails.photos)}

                {/* Team Members */}
                {renderTeamMembers(selectedPartnerDetails.teamMembers)}

                {/* Reviews */}
                {renderReviews(selectedPartnerDetails.reviews || [])}

                {/* Hours */}
                {renderHours(selectedPartnerDetails.shopHours || selectedPartnerDetails.operatingHours)}

                {/* Social Media */}
                {renderSocialMedia(selectedPartnerDetails.shopDetails?.socialMedia)}

                {/* Select Button */}
                <button
                  style={{
                    ...styles.selectBtn,
                    ...(selectedPartner?._id === selectedPartnerDetails._id ? {
                      backgroundColor: '#10B981'
                    } : {})
                  }}
                  onClick={() => {
                    onSelectPartner(selectedPartnerDetails);
                    closeModal();
                  }}
                  onMouseEnter={(e) => {
                    if (selectedPartner?._id !== selectedPartnerDetails._id) {
                      e.currentTarget.style.backgroundColor = '#1D4ED8';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (selectedPartner?._id !== selectedPartnerDetails._id) {
                      e.currentTarget.style.backgroundColor = '#2563EB';
                    }
                  }}
                >
                  {selectedPartner?._id === selectedPartnerDetails._id ? '✓ Currently Selected' : 'Select This Partner'}
                </button>
              </>
            )}
          </div>
        </div>
      )}

      <style>
        {`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
          @keyframes slideUp {
            from {
              transform: translateY(20px);
              opacity: 0;
            }
            to {
              transform: translateY(0);
              opacity: 1;
            }
          }
        `}
      </style>
    </div>
  );
};

export default PartnerSelection;