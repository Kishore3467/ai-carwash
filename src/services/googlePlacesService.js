import axios from 'axios';

export const googlePlacesService = {
  /**
   * Search for address suggestions using Google Places Autocomplete
   */
  searchAddress: async (input) => {
    try {
      const response = await axios.get('/api/places/autocomplete', {
        params: {
          input: input,
          types: 'geocode',
          components: 'country:uk'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error searching address:', error);
      throw error;
    }
  },

  /**
   * Geocode an address to get coordinates
   */
  geocodeAddress: async (address) => {
    try {
      const response = await axios.get('/api/places/geocode', {
        params: {
          address: address
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error geocoding address:', error);
      throw error;
    }
  },

  /**
   * Find nearby car washes using Google Places API
   */
  findNearbyCarWashes: async (latitude, longitude, radius = 10000) => {
    try {
      const response = await axios.get('/api/places/nearby', {
        params: {
          lat: latitude,
          lng: longitude,
          radius: radius,
          keyword: 'car wash',
          type: 'car_wash'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error finding nearby car washes:', error);
      throw error;
    }
  },

  /**
   * Calculate distance between two coordinates
   */
  calculateDistance: (lat1, lon1, lat2, lon2) => {
    const R = 6371; // Earth's radius in kilometers
    const dLat = (lat2 - lat1) * Math.PI / 180;
    const dLon = (lon2 - lon1) * Math.PI / 180;
    const a = 
      Math.sin(dLat/2) * Math.sin(dLat/2) +
      Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
      Math.sin(dLon/2) * Math.sin(dLon/2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
    const distance = R * c;
    return Math.round(distance * 10) / 10; // Round to 1 decimal place
  },

  /**
   * Get place details by place ID
   */
  getPlaceDetails: async (placeId) => {
    try {
      const response = await axios.get('/api/places/details', {
        params: {
          place_id: placeId
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error getting place details:', error);
      throw error;
    }
  },

  /**
   * Format place data for display
   */
  formatPlaceData: (place) => {
    return {
      placeId: place.place_id || place.id,
      name: place.name || 'Unnamed Car Wash',
      address: place.vicinity || place.formatted_address || 'Address not available',
      latitude: place.geometry?.location?.lat || place.latitude || 0,
      longitude: place.geometry?.location?.lng || place.longitude || 0,
      rating: place.rating || 0,
      totalRatings: place.user_ratings_total || 0,
      phoneNumber: place.formatted_phone_number || place.phone_number || null,
      website: place.website || null,
      openingHours: place.opening_hours?.weekday_text || place.opening_hours || [],
      openNow: place.opening_hours?.open_now || false,
      photos: place.photos ? place.photos.map(photo => 
        `https://maps.googleapis.com/maps/api/place/photo?maxwidth=400&photoreference=${photo.photo_reference}&key=${process.env.GOOGLE_MAPS_API_KEY}`
      ) : [],
      priceLevel: place.price_level || 0,
      types: place.types || [],
      distance: place.distance || 0
    };
  }
};

export default googlePlacesService;