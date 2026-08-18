import { useState, useCallback } from 'react';
import axios from 'axios';

export const useCarWashSearch = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [results, setResults] = useState([]);
  const [searchHistory, setSearchHistory] = useState([]);

  const searchCarWashes = useCallback(async (address, radius = 10) => {
    setLoading(true);
    setError(null);
    
    try {
      const response = await axios.get('/api/carwash/search', {
        params: { address, radius }
      });

      if (response.data.success) {
        setResults(response.data.data.carWashes);
        return response.data.data;
      } else {
        throw new Error(response.data.message || 'Search failed');
      }
    } catch (error) {
      const message = error.response?.data?.message || error.message || 'Failed to search car washes';
      setError(message);
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchSearchHistory = useCallback(async () => {
    try {
      const response = await axios.get('/api/carwash/history');
      if (response.data.success) {
        setSearchHistory(response.data.data.history);
      }
    } catch (error) {
      console.error('Error fetching history:', error);
    }
  }, []);

  const deleteSearchHistory = useCallback(async (id) => {
    try {
      await axios.delete(`/api/carwash/history/${id}`);
      await fetchSearchHistory();
    } catch (error) {
      console.error('Error deleting history:', error);
    }
  }, [fetchSearchHistory]);

  const clearAllHistory = useCallback(async () => {
    try {
      await axios.delete('/api/carwash/history');
      setSearchHistory([]);
    } catch (error) {
      console.error('Error clearing history:', error);
    }
  }, []);

  return {
    loading,
    error,
    results,
    searchHistory,
    searchCarWashes,
    fetchSearchHistory,
    deleteSearchHistory,
    clearAllHistory,
    setResults,
    setError
  };
};

export default useCarWashSearch;