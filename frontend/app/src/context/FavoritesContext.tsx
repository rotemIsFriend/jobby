import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import apiBase from '../config/apiBase';
import { useAuth } from './AuthContext';

// Job type matching your backend
interface Job {
  _id: string;
  title: string;
  company_name: string;
  location: string;
  experience_level: string;
  technologies: string[];
  created_at: string;
  description?: string;
}

interface FavoritesContextType {
  // State
  favorites: Job[];
  favoriteIds: Set<string>;
  loading: boolean;
  error: string | null;
  
  // Actions
  toggleFavorite: (job: Job) => Promise<boolean>;
  isFavorite: (jobId: string) => boolean;
  refreshFavorites: () => Promise<void>;
  clearError: () => void;
}

const FavoritesContext = createContext<FavoritesContextType | undefined>(undefined);

export const FavoritesProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { isAuthenticated, token } = useAuth();
  
  // State
  const [favorites, setFavorites] = useState<Job[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Fetch all favorites from backend
  const fetchFavorites = useCallback(async () => {
    if (!isAuthenticated || !token) {
      setFavorites([]);
      setFavoriteIds(new Set());
      return;
    }

    try {
      setLoading(true);
      setError(null);
      
      const response = await apiBase.get('/favorites', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      const favoritesData = response.data?.data || [];
      
      // Update state
      setFavorites(favoritesData);
      setFavoriteIds(new Set(favoritesData.map((job: Job) => job._id)));
      
    } catch (err: any) {
      console.error('Failed to fetch favorites:', err);
      setError(err.response?.data?.detail || 'Failed to load favorites');
      setFavorites([]);
      setFavoriteIds(new Set());
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, token]);

  // Fetch favorites when auth changes
  useEffect(() => {
    if (isAuthenticated) {
      fetchFavorites();
    } else {
      // Clear favorites when logged out
      setFavorites([]);
      setFavoriteIds(new Set());
    }
  }, [isAuthenticated, fetchFavorites]);

  // Add to favorites
  const addFavorite = async (job: Job): Promise<boolean> => {
    try {
      // Optimistic update
      setFavorites(prev => [...prev, job]);
      setFavoriteIds(prev => new Set(prev).add(job._id));
      
      // API call
      await apiBase.post(`/favorites/${job._id}`, {}, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      return true;
    } catch (err: any) {
      // Revert optimistic update
      setFavorites(prev => prev.filter(j => j._id !== job._id));
      setFavoriteIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(job._id);
        return newSet;
      });
      
      // Set error but don't throw - return false instead
      setError(err.response?.data?.detail || 'Failed to save job');
      console.error('Failed to add favorite:', err);
      return false;
    }
  };

  // Remove from favorites
  const removeFavorite = async (jobId: string): Promise<boolean> => {
    // Find the job object for potential rollback
    const jobToRemove = favorites.find(j => j._id === jobId);
    
    try {
      // Optimistic update
      setFavorites(prev => prev.filter(j => j._id !== jobId));
      setFavoriteIds(prev => {
        const newSet = new Set(prev);
        newSet.delete(jobId);
        return newSet;
      });
      
      // API call
      await apiBase.delete(`/favorites/${jobId}`, {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      
      return true;
    } catch (err: any) {
      // Revert optimistic update
      if (jobToRemove) {
        setFavorites(prev => [...prev, jobToRemove]);
        setFavoriteIds(prev => new Set(prev).add(jobId));
      }
      
      setError(err.response?.data?.detail || 'Failed to remove job');
      console.error('Failed to remove favorite:', err);
      return false;
    }
  };

  // Toggle favorite
  const toggleFavorite = useCallback(async (job: Job): Promise<boolean> => {
    if (!isAuthenticated) {
      setError('Please login to save jobs');
      return false;
    }

    const isFav = favoriteIds.has(job._id);
    
    if (isFav) {
      return await removeFavorite(job._id);
    } else {
      return await addFavorite(job);
    }
  }, [favoriteIds, isAuthenticated, token]);

  // Check if job is favorite
  const isFavorite = useCallback((jobId: string): boolean => {
    return favoriteIds.has(jobId);
  }, [favoriteIds]);

  // Refresh favorites
  const refreshFavorites = useCallback(async () => {
    await fetchFavorites();
  }, [fetchFavorites]);

  // Clear error
  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const value: FavoritesContextType = {
    favorites,
    favoriteIds,
    loading,
    error,
    toggleFavorite,
    isFavorite,
    refreshFavorites,
    clearError,
  };

  return (
    <FavoritesContext.Provider value={value}>
      {children}
    </FavoritesContext.Provider>
  );
};

// Custom hook to use favorites
export const useFavorites = () => {
  const context = useContext(FavoritesContext);
  if (context === undefined) {
    throw new Error('useFavorites must be used within a FavoritesProvider');
  }
  return context;
};