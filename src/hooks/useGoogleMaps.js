import { useState, useEffect, useCallback } from 'react';

export const useGoogleMaps = (apiKey) => {
  const [isLoaded, setIsLoaded] = useState(false);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    if (!apiKey) {
      setLoadError('Google Maps API key is required');
      return;
    }

    // Check if already loaded
    if (window.google && window.google.maps) {
      setIsLoaded(true);
      return;
    }

    // Load Google Maps API
    const script = document.createElement('script');
    script.src = `https://maps.googleapis.com/maps/api/js?key=${apiKey}&libraries=places,geometry&callback=initGoogleMaps`;
    script.async = true;
    script.defer = true;

    window.initGoogleMaps = () => {
      setIsLoaded(true);
      delete window.initGoogleMaps;
    };

    script.onerror = () => {
      setLoadError('Failed to load Google Maps API');
      delete window.initGoogleMaps;
    };

    document.head.appendChild(script);

    return () => {
      if (script.parentNode) {
        script.parentNode.removeChild(script);
      }
      delete window.initGoogleMaps;
    };
  }, [apiKey]);

  const getGeocoder = useCallback(() => {
    if (!isLoaded) return null;
    return new window.google.maps.Geocoder();
  }, [isLoaded]);

  const getPlacesService = useCallback((mapElement) => {
    if (!isLoaded || !mapElement) return null;
    return new window.google.maps.places.PlacesService(mapElement);
  }, [isLoaded]);

  const getAutocompleteService = useCallback(() => {
    if (!isLoaded) return null;
    return new window.google.maps.places.AutocompleteService();
  }, [isLoaded]);

  const getDirectionsService = useCallback(() => {
    if (!isLoaded) return null;
    return new window.google.maps.DirectionsService();
  }, [isLoaded]);

  const getDirectionsRenderer = useCallback((mapElement) => {
    if (!isLoaded || !mapElement) return null;
    return new window.google.maps.DirectionsRenderer();
  }, [isLoaded]);

  return {
    isLoaded,
    loadError,
    getGeocoder,
    getPlacesService,
    getAutocompleteService,
    getDirectionsService,
    getDirectionsRenderer,
    google: window.google
  };
};

export default useGoogleMaps;