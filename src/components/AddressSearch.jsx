import React, { useState, useRef, useEffect } from 'react';
import api from "../services/api";

const AddressSearch = ({ value, onChange, onSelect, placeholder = 'Enter UK address...' }) => {
  const [suggestions, setSuggestions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef(null);
  const debounceTimer = useRef(null);

  const styles = {
    container: {
      position: 'relative',
      width: '100%'
    },
    input: {
      width: '100%',
      padding: '10px 14px',
      fontSize: '14px',
      border: '2px solid #e5e7eb',
      borderRadius: '8px',
      outline: 'none',
      transition: 'all 0.2s',
      backgroundColor: '#ffffff',
      color: '#1f2937',
      boxSizing: 'border-box'
    },
    inputFocus: {
      borderColor: '#2563eb',
      boxShadow: '0 0 0 3px rgba(37, 99, 235, 0.1)'
    },
    suggestionsList: {
      position: 'absolute',
      top: 'calc(100% + 4px)',
      left: '0',
      right: '0',
      backgroundColor: '#ffffff',
      border: '1px solid #e5e7eb',
      borderRadius: '8px',
      boxShadow: '0 4px 6px rgba(0, 0, 0, 0.1)',
      maxHeight: '300px',
      overflowY: 'auto',
      zIndex: '1000',
      padding: '0',
      margin: '0',
      listStyle: 'none'
    },
    suggestionItem: {
      padding: '10px 14px',
      cursor: 'pointer',
      transition: 'all 0.15s',
      fontSize: '14px',
      color: '#1f2937',
      borderBottom: '1px solid #f3f4f6'
    },
    suggestionItemLast: {
      borderBottom: 'none'
    },
    suggestionMainText: {
      fontWeight: '500'
    },
    suggestionSecondaryText: {
      fontSize: '12px',
      color: '#6b7280',
      marginTop: '2px'
    },
    loading: {
      padding: '10px 14px',
      color: '#6b7280',
      fontSize: '14px',
      textAlign: 'center'
    },
    noResults: {
      padding: '10px 14px',
      color: '#6b7280',
      fontSize: '14px',
      textAlign: 'center'
    }
  };

  const handleInputChange = (e) => {
    const newValue = e.target.value;
    onChange(newValue);
    setShowSuggestions(true);

    if (debounceTimer.current) {
      clearTimeout(debounceTimer.current);
    }

    if (newValue.length >= 2) {
      debounceTimer.current = setTimeout(() => {
        fetchSuggestions(newValue);
      }, 500);
    } else {
      setSuggestions([]);
    }
  };

  const fetchSuggestions = async (input) => {
    setIsLoading(true);
    try {
      console.log('🔍 Fetching suggestions for:', input);
      
      const response = await api.get('/api/places/autocomplete', {
        params: {
          input: input,
          limit: 10
        }
      });

      console.log('✅ Autocomplete response:', response.data);

      if (response.data.success && response.data.data) {
        // Filter out any invalid suggestions
        const validSuggestions = response.data.data.filter(
          s => s.main_text && s.main_text.length > 0
        );
        setSuggestions(validSuggestions);
        console.log(`📋 Found ${validSuggestions.length} valid suggestions`);
      } else {
        setSuggestions([]);
        console.log('❌ No suggestions found');
      }
    } catch (error) {
      console.error('❌ Error fetching suggestions:', error);
      setSuggestions([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    // Use the best available address string
    const fullAddress = suggestion.formatted || 
                       suggestion.description || 
                       suggestion.main_text || 
                       '';
    
    onChange(fullAddress);
    setShowSuggestions(false);
    setSuggestions([]);
    
    if (onSelect) {
      onSelect({
        description: fullAddress,
        latitude: suggestion.latitude,
        longitude: suggestion.longitude,
        ...suggestion
      });
    }
  };

  const handleBlur = () => {
    setTimeout(() => {
      setShowSuggestions(false);
    }, 200);
  };

  const handleFocus = () => {
    if (value.length >= 2 && suggestions.length > 0) {
      setShowSuggestions(true);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      setShowSuggestions(false);
      if (suggestions.length > 0) {
        handleSuggestionClick(suggestions[0]);
      }
    }
    if (e.key === 'Escape') {
      setShowSuggestions(false);
    }
  };

  const inputStyles = {
    ...styles.input,
    ...(document.activeElement === inputRef.current ? styles.inputFocus : {})
  };

  return (
    <div style={styles.container}>
      <input
        ref={inputRef}
        type="text"
        value={value}
        onChange={handleInputChange}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onKeyDown={handleKeyDown}
        placeholder={placeholder}
        style={inputStyles}
        aria-label="Search address"
        autoComplete="off"
      />
      
      {showSuggestions && (
        <ul style={styles.suggestionsList}>
          {isLoading ? (
            <li style={styles.loading}>Loading suggestions...</li>
          ) : suggestions.length === 0 && value.length >= 2 ? (
            <li style={styles.noResults}>No addresses found</li>
          ) : (
            suggestions.map((suggestion, index) => (
              <li
                key={suggestion.place_id || index}
                style={{
                  ...styles.suggestionItem,
                  ...(index === suggestions.length - 1 ? styles.suggestionItemLast : {})
                }}
                onClick={() => handleSuggestionClick(suggestion)}
                onMouseEnter={(e) => {
                  e.target.style.backgroundColor = '#eff6ff';
                }}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = '#ffffff';
                }}
              >
                <div style={styles.suggestionMainText}>
                  {suggestion.main_text || suggestion.description || suggestion.formatted}
                </div>
                {suggestion.secondary_text && (
                  <div style={styles.suggestionSecondaryText}>
                    {suggestion.secondary_text}
                  </div>
                )}
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
};

export default AddressSearch;