import { useState, useMemo, useCallback } from 'react';

// Types for our filter system
export interface JobFilters {
  searchQuery: string;
  selectedTechnologies: string[];
  selectedExperience: string[];
  selectedLocations: string[];
  dateRange: 'all' | 'today' | 'week' | 'month';
  sortBy: 'newest' | 'oldest' | 'title' | 'company';
}

export interface Job {
  _id: string;
  title: string;
  company_name: string;
  location: string;
  experience_level: string;
  technologies: string[];
  created_at: string;
  description: string;
}

interface UseJobFiltersProps {
  jobs: Job[];
  initialFilters?: Partial<JobFilters>;
}

interface UseJobFiltersReturn {
  // Current filter state
  filters: JobFilters;
  
  // Filtered and sorted results
  filteredJobs: Job[];
  
  // Filter update functions
  updateSearchQuery: (query: string) => void;
  updateTechnologies: (technologies: string[]) => void;
  updateExperience: (experience: string[]) => void;
  updateLocations: (locations: string[]) => void;
  updateDateRange: (range: JobFilters['dateRange']) => void;
  updateSortBy: (sort: JobFilters['sortBy']) => void;
  
  // Utility functions
  clearAllFilters: () => void;
  getActiveFilterCount: () => number;
  
  // Available filter options (derived from data)
  availableTechnologies: string[];
  availableExperience: string[];
  availableLocations: string[];
  
  // Statistics
  totalJobs: number;
  filteredCount: number;
}

const defaultFilters: JobFilters = {
  searchQuery: '',
  selectedTechnologies: [],
  selectedExperience: [],
  selectedLocations: [],
  dateRange: 'all',
  sortBy: 'newest',
};

/**
 * Custom hook for managing job filtering and search functionality
 * 
 * Provides centralized state management for all job filters with derived data
 * and utility functions. Handles filtering logic, sorting, and statistics.
 * 
 * @param jobs - Array of jobs to filter
 * @param initialFilters - Optional initial filter state
 * @returns Object with filter state, actions, and derived data
 */
export const useJobFilters = ({
  jobs,
  initialFilters = {},
}: UseJobFiltersProps): UseJobFiltersReturn => {
  
  // Initialize filter state
  const [filters, setFilters] = useState<JobFilters>({
    ...defaultFilters,
    ...initialFilters,
  });

  // Extract unique values for filter options
  const availableOptions = useMemo(() => {
    const technologies = new Set<string>();
    const experience = new Set<string>();
    const locations = new Set<string>();

    jobs.forEach(job => {
      // Collect technologies
      job.technologies?.forEach(tech => {
        if (tech && tech.trim()) {
          technologies.add(tech.trim());
        }
      });

      // Collect experience levels
      if (job.experience_level && job.experience_level.trim()) {
        experience.add(job.experience_level.trim());
      }

      // Collect locations
      if (job.location && job.location.trim()) {
        locations.add(job.location.trim());
      }
    });

    return {
      technologies: Array.from(technologies).sort(),
      experience: Array.from(experience).sort(),
      locations: Array.from(locations).sort(),
    };
  }, [jobs]);

  // Apply all filters and sorting
  const filteredJobs = useMemo(() => {
    let filtered = [...jobs];

    // Text search filter
    if (filters.searchQuery.trim()) {
      const query = filters.searchQuery.toLowerCase().trim();
      filtered = filtered.filter(job => 
        job.title.toLowerCase().includes(query) ||
        job.company_name.toLowerCase().includes(query) ||
        job.location.toLowerCase().includes(query) ||
        job.description.toLowerCase().includes(query) ||
        job.technologies.some(tech => 
          tech.toLowerCase().includes(query)
        )
      );
    }

    // Technology filter
    if (filters.selectedTechnologies.length > 0) {
      filtered = filtered.filter(job =>
        filters.selectedTechnologies.some(selectedTech =>
          job.technologies.some(jobTech =>
            jobTech.toLowerCase() === selectedTech.toLowerCase()
          )
        )
      );
    }

    // Experience level filter
    if (filters.selectedExperience.length > 0) {
      filtered = filtered.filter(job =>
        filters.selectedExperience.some(selectedExp =>
          job.experience_level.toLowerCase() === selectedExp.toLowerCase()
        )
      );
    }

    // Location filter
    if (filters.selectedLocations.length > 0) {
      filtered = filtered.filter(job =>
        filters.selectedLocations.some(selectedLoc =>
          job.location.toLowerCase().includes(selectedLoc.toLowerCase())
        )
      );
    }

    // Date range filter
    if (filters.dateRange !== 'all') {
      const now = new Date();
      let cutoffDate: Date;

      switch (filters.dateRange) {
        case 'today':
          cutoffDate = new Date(now);
          cutoffDate.setHours(0, 0, 0, 0);
          break;
        case 'week':
          cutoffDate = new Date(now);
          cutoffDate.setDate(cutoffDate.getDate() - 7);
          break;
        case 'month':
          cutoffDate = new Date(now);
          cutoffDate.setDate(cutoffDate.getDate() - 30);
          break;
        default:
          cutoffDate = new Date(0); // No filter
      }

      filtered = filtered.filter(job => {
        const jobDate = new Date(job.created_at);
        return jobDate >= cutoffDate;
      });
    }

    // Apply sorting
    filtered.sort((a, b) => {
      switch (filters.sortBy) {
        case 'oldest':
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case 'title':
          return a.title.localeCompare(b.title);
        case 'company':
          return a.company_name.localeCompare(b.company_name);
        case 'newest':
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

    return filtered;
  }, [jobs, filters]);

  // Filter update functions
  const updateSearchQuery = useCallback((query: string) => {
    setFilters(prev => ({ ...prev, searchQuery: query }));
  }, []);

  const updateTechnologies = useCallback((technologies: string[]) => {
    setFilters(prev => ({ ...prev, selectedTechnologies: technologies }));
  }, []);

  const updateExperience = useCallback((experience: string[]) => {
    setFilters(prev => ({ ...prev, selectedExperience: experience }));
  }, []);

  const updateLocations = useCallback((locations: string[]) => {
    setFilters(prev => ({ ...prev, selectedLocations: locations }));
  }, []);

  const updateDateRange = useCallback((range: JobFilters['dateRange']) => {
    setFilters(prev => ({ ...prev, dateRange: range }));
  }, []);

  const updateSortBy = useCallback((sort: JobFilters['sortBy']) => {
    setFilters(prev => ({ ...prev, sortBy: sort }));
  }, []);

  // Utility functions
  const clearAllFilters = useCallback(() => {
    setFilters(defaultFilters);
  }, []);

  const getActiveFilterCount = useCallback(() => {
    let count = 0;
    
    if (filters.searchQuery.trim()) count++;
    if (filters.selectedTechnologies.length > 0) count++;
    if (filters.selectedExperience.length > 0) count++;
    if (filters.selectedLocations.length > 0) count++;
    if (filters.dateRange !== 'all') count++;
    
    return count;
  }, [filters]);

  return {
    // Current state
    filters,
    filteredJobs,
    
    // Update functions
    updateSearchQuery,
    updateTechnologies,
    updateExperience,
    updateLocations,
    updateDateRange,
    updateSortBy,
    
    // Utilities
    clearAllFilters,
    getActiveFilterCount,
    
    // Available options
    availableTechnologies: availableOptions.technologies,
    availableExperience: availableOptions.experience,
    availableLocations: availableOptions.locations,
    
    // Statistics
    totalJobs: jobs.length,
    filteredCount: filteredJobs.length,
  };
};