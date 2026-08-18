import React, { useState, useEffect } from 'react';
import axios from 'axios';
import AddressSearch from '../AddressSearch';
import CarWashMap from '../CarWashMap';
import CarWashCard from '../CarWashCard';
import LoadingSpinner from '../LoadingSpinner';
import EmptyState from '../EmptyState';

const CarWashLocator = () => {
  const [address, setAddress] = useState('');
  const [radius, setRadius] = useState(10);
  const [carWashes, setCarWashes] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [searchCoordinates, setSearchCoordinates] = useState(null);
  const [selectedPlace, setSelectedPlace] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [history, setHistory] = useState([]);
  const itemsPerPage = 10;

  const radiusOptions = [
    { value: 5, label: '5 KM' },
    { value: 10, label: '10 KM' },
    { value: 15, label: '15 KM' },
    { value: 25, label: '25 KM' },
    { value: 50, label: '50 KM' }
  ];

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    try {
      const response = await axios.get('/api/carwash/history');
      if (response.data.success) {
        setHistory(response.data.data.history);
      }
    } catch (error) {
      console.error('Error fetching history:', error);
    }
  };

  const handleSearch = async () => {
    if (!address.trim()) {
      setError('Please enter an address');
      return;
    }

    setLoading(true);
    setError(null);
    setCarWashes([]);
    setCurrentPage(1);

    try {
      const response = await axios.get('/api/carwash/search', {
        params: {
          address: address,
          radius: radius
        }
      });

      if (response.data.success) {
        const { carWashes, coordinates } = response.data.data;
        setCarWashes(carWashes || []);
        setSearchCoordinates(coordinates);
        setSelectedPlace(null);
        await fetchHistory();
      }
    } catch (error) {
      console.error('Search error:', error);
      setError(error.response?.data?.message || 'Failed to search car washes. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handlePlaceSelect = (place) => {
    console.log('Selected place:', place);
    // Use the formatted address from the suggestion
    const selectedAddress = place.formatted || place.description || place.main_text;
    setAddress(selectedAddress);
  };

  const handleMarkerClick = (place) => {
    setSelectedPlace(place);
  };

  const handleCardClick = (place) => {
    setSelectedPlace(place);
    if (window.innerWidth < 768) {
      document.getElementById('map-container')?.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handlePageChange = (page) => {
    setCurrentPage(page);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleClearHistory = async () => {
    try {
      await axios.delete('/api/carwash/history');
      await fetchHistory();
    } catch (error) {
      console.error('Error clearing history:', error);
    }
  };

  const handleDeleteHistoryItem = async (id) => {
    try {
      await axios.delete(`/api/carwash/history/${id}`);
      await fetchHistory();
    } catch (error) {
      console.error('Error deleting history:', error);
    }
  };

  const handleUseHistorySearch = (historyItem) => {
    setAddress(historyItem.searchedAddress);
    setRadius(historyItem.radius);
    setTimeout(() => handleSearch(), 100);
  };

  // Pagination logic
  const indexOfLastItem = currentPage * itemsPerPage;
  const indexOfFirstItem = indexOfLastItem - itemsPerPage;
  const currentItems = carWashes.slice(indexOfFirstItem, indexOfLastItem);
  const totalPages = Math.ceil(carWashes.length / itemsPerPage);

  const styles = {
    container: {
      display: 'flex',
      height: '100vh',
      overflow: 'hidden',
      backgroundColor: '#f3f4f6',
      fontFamily: 'Inter, -apple-system, BlinkMacSystemFont, sans-serif'
    },
    leftPanel: {
      flex: '0 0 45%',
      maxWidth: '45%',
      height: '100vh',
      overflow: 'hidden',
      display: 'flex',
      flexDirection: 'column',
      backgroundColor: '#ffffff',
      boxShadow: '2px 0 10px rgba(0, 0, 0, 0.05)',
      borderRight: '1px solid #e5e7eb'
    },
    rightPanel: {
      flex: '1',
      height: '100vh',
      position: 'relative',
      backgroundColor: '#e5e7eb'
    },
    header: {
      padding: '20px 24px',
      backgroundColor: '#ffffff',
      borderBottom: '1px solid #e5e7eb',
      flexShrink: 0
    },
    headerTitle: {
      fontSize: '24px',
      fontWeight: '800',
      color: '#1f2937',
      marginBottom: '4px',
      display: 'flex',
      alignItems: 'center',
      gap: '10px'
    },
    headerSubtitle: {
      fontSize: '14px',
      color: '#6b7280',
      fontWeight: '400'
    },
    searchSection: {
      padding: '20px 24px',
      backgroundColor: '#f9fafb',
      borderBottom: '1px solid #e5e7eb',
      flexShrink: 0
    },
    searchGroup: {
      display: 'flex',
      gap: '12px',
      alignItems: 'flex-start',
      flexWrap: 'wrap'
    },
    searchInputWrapper: {
      flex: '1',
      minWidth: '200px'
    },
    label: {
      display: 'block',
      fontSize: '13px',
      fontWeight: '600',
      color: '#374151',
      marginBottom: '6px'
    },
    select: {
      padding: '10px 14px',
      fontSize: '14px',
      border: '2px solid #e5e7eb',
      borderRadius: '8px',
      outline: 'none',
      backgroundColor: '#ffffff',
      color: '#1f2937',
      cursor: 'pointer',
      minWidth: '120px'
    },
    searchButton: {
      padding: '10px 28px',
      fontSize: '14px',
      fontWeight: '600',
      color: '#ffffff',
      backgroundColor: '#2563eb',
      border: 'none',
      borderRadius: '8px',
      cursor: 'pointer',
      transition: 'all 0.2s',
      marginTop: '22px',
      whiteSpace: 'nowrap'
    },
    resultsSection: {
      flex: '1',
      overflowY: 'auto',
      padding: '16px 24px'
    },
    resultsHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '16px',
      paddingBottom: '12px',
      borderBottom: '1px solid #e5e7eb'
    },
    resultsCount: {
      fontSize: '14px',
      fontWeight: '600',
      color: '#374151'
    },
    resultsCountSpan: {
      color: '#2563eb'
    },
    cardsContainer: {
      display: 'flex',
      flexDirection: 'column',
      gap: '12px'
    },
    paginationContainer: {
      display: 'flex',
      justifyContent: 'center',
      alignItems: 'center',
      gap: '8px',
      padding: '16px 0',
      marginTop: '12px',
      borderTop: '1px solid #e5e7eb'
    },
    pageButton: {
      padding: '6px 14px',
      fontSize: '14px',
      border: '1px solid #e5e7eb',
      borderRadius: '6px',
      backgroundColor: '#ffffff',
      cursor: 'pointer',
      transition: 'all 0.2s',
      color: '#374151',
      fontWeight: '500'
    },
    pageButtonActive: {
      backgroundColor: '#2563eb',
      color: '#ffffff',
      borderColor: '#2563eb'
    },
    pageButtonDisabled: {
      opacity: '0.5',
      cursor: 'not-allowed'
    },
    errorMessage: {
      padding: '12px 16px',
      backgroundColor: '#fef2f2',
      border: '1px solid #fecaca',
      borderRadius: '8px',
      color: '#dc2626',
      fontSize: '14px',
      marginBottom: '16px'
    },
    historySection: {
      padding: '12px 24px',
      backgroundColor: '#f9fafb',
      borderTop: '1px solid #e5e7eb',
      flexShrink: 0,
      maxHeight: '150px',
      overflowY: 'auto'
    },
    historyHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '8px'
    },
    historyTitle: {
      fontSize: '13px',
      fontWeight: '600',
      color: '#374151'
    },
    historyList: {
      display: 'flex',
      flexWrap: 'wrap',
      gap: '8px'
    },
    historyItem: {
      padding: '4px 12px',
      fontSize: '12px',
      backgroundColor: '#ffffff',
      border: '1px solid #e5e7eb',
      borderRadius: '20px',
      cursor: 'pointer',
      transition: 'all 0.2s',
      color: '#374151',
      display: 'flex',
      alignItems: 'center',
      gap: '6px'
    },
    historyDelete: {
      cursor: 'pointer',
      color: '#ef4444',
      fontSize: '14px',
      fontWeight: 'bold',
      marginLeft: '4px'
    },
    clearHistory: {
      fontSize: '12px',
      color: '#ef4444',
      cursor: 'pointer',
      fontWeight: '500'
    },
    mapPlaceholder: {
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      height: '100%',
      backgroundColor: '#f3f4f6',
      color: '#6b7280',
      fontSize: '16px',
      flexDirection: 'column',
      gap: '12px'
    },
    mapIcon: {
      fontSize: '48px',
      opacity: 0.3
    }
  };

  return (
    <div style={styles.container}>
      {/* Left Panel */}
      <div style={styles.leftPanel}>
        <div style={styles.header}>
          <div style={styles.headerTitle}>
            🚗 AI Car Wash Locator
          </div>
          <div style={styles.headerSubtitle}>
            Find the best car wash near you in the UK
          </div>
        </div>

        <div style={styles.searchSection}>
          <div style={styles.searchGroup}>
            <div style={styles.searchInputWrapper}>
              <label style={styles.label}>📍 Search Address</label>
              <AddressSearch
                value={address}
                onChange={setAddress}
                onSelect={handlePlaceSelect}
                placeholder="Enter UK address..."
              />
            </div>
            <div>
              <label style={styles.label}>📏 Radius</label>
              <select 
                style={styles.select}
                value={radius}
                onChange={(e) => setRadius(Number(e.target.value))}
              >
                {radiusOptions.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
            <button 
              style={styles.searchButton}
              onClick={handleSearch}
              disabled={loading}
              onMouseEnter={(e) => {
                if (!loading) {
                  e.target.style.backgroundColor = '#1d4ed8';
                  e.target.style.transform = 'translateY(-1px)';
                  e.target.style.boxShadow = '0 4px 12px rgba(37, 99, 235, 0.3)';
                }
              }}
              onMouseLeave={(e) => {
                e.target.style.backgroundColor = '#2563eb';
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = 'none';
              }}
            >
              {loading ? 'Searching...' : '🔍 Search'}
            </button>
          </div>
        </div>

        <div style={styles.resultsSection}>
          {error && (
            <div style={styles.errorMessage}>
              ⚠️ {error}
            </div>
          )}

          {loading ? (
            <LoadingSpinner message="Searching for car washes..." />
          ) : carWashes.length === 0 && !error ? (
            <EmptyState 
              message="No car washes found"
              description="Try searching a different address or increasing the radius"
            />
          ) : (
            <>
              <div style={styles.resultsHeader}>
                <div style={styles.resultsCount}>
                  Found <span style={styles.resultsCountSpan}>{carWashes.length}</span> car washes
                </div>
                <div style={{ fontSize: '13px', color: '#6b7280' }}>
                  Page {currentPage} of {totalPages}
                </div>
              </div>

              <div style={styles.cardsContainer}>
                {currentItems.map((place, index) => (
                  <CarWashCard
                    key={place.placeId || index}
                    place={place}
                    onClick={() => handleCardClick(place)}
                    isSelected={selectedPlace?.placeId === place.placeId}
                  />
                ))}
              </div>

              {totalPages > 1 && (
                <div style={styles.paginationContainer}>
                  <button
                    style={{
                      ...styles.pageButton,
                      ...(currentPage === 1 ? styles.pageButtonDisabled : {})
                    }}
                    onClick={() => handlePageChange(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    Previous
                  </button>
                  {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                    <button
                      key={page}
                      style={{
                        ...styles.pageButton,
                        ...(currentPage === page ? styles.pageButtonActive : {})
                      }}
                      onClick={() => handlePageChange(page)}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    style={{
                      ...styles.pageButton,
                      ...(currentPage === totalPages ? styles.pageButtonDisabled : {})
                    }}
                    onClick={() => handlePageChange(currentPage + 1)}
                    disabled={currentPage === totalPages}
                  >
                    Next
                  </button>
                </div>
              )}
            </>
          )}
        </div>

        {history.length > 0 && (
          <div style={styles.historySection}>
            <div style={styles.historyHeader}>
              <div style={styles.historyTitle}>🕐 Recent Searches</div>
              <div 
                style={styles.clearHistory}
                onClick={handleClearHistory}
                onMouseEnter={(e) => e.target.style.textDecoration = 'underline'}
                onMouseLeave={(e) => e.target.style.textDecoration = 'none'}
              >
                Clear All
              </div>
            </div>
            <div style={styles.historyList}>
              {history.slice(0, 8).map((item) => (
                <div 
                  key={item._id}
                  style={styles.historyItem}
                  onClick={() => handleUseHistorySearch(item)}
                  onMouseEnter={(e) => {
                    e.target.style.backgroundColor = '#eff6ff';
                    e.target.style.borderColor = '#2563eb';
                  }}
                  onMouseLeave={(e) => {
                    e.target.style.backgroundColor = '#ffffff';
                    e.target.style.borderColor = '#e5e7eb';
                  }}
                >
                  {item.searchedAddress.substring(0, 30)}
                  {item.searchedAddress.length > 30 && '...'}
                  <span 
                    style={styles.historyDelete}
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDeleteHistoryItem(item._id);
                    }}
                  >
                    ×
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Right Panel - Map */}
      <div style={styles.rightPanel} id="map-container">
        {searchCoordinates ? (
          <CarWashMap
            carWashes={carWashes}
            center={searchCoordinates}
            onMarkerClick={handleMarkerClick}
            selectedPlace={selectedPlace}
          />
        ) : (
          <div style={styles.mapPlaceholder}>
            <div style={styles.mapIcon}>🗺️</div>
            <div>Search for car washes to see them on the map</div>
            <div style={{ fontSize: '14px', color: '#9ca3af' }}>
              Enter an address and click Search
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default CarWashLocator;