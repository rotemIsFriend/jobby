import { useCallback, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { JobFilters } from './useJobFilters';

interface UseUrlFiltersProps {
  filters: JobFilters;
  updateSearchQuery: (query: string) => void;
  updateTechnologies: (technologies: string[]) => void;
  updateExperience: (experience: string[]) => void;
  updateLocations: (locations: string[]) => void;
  updateDateRange: (range: JobFilters['dateRange']) => void;
  updateSortBy: (sort: JobFilters['sortBy']) => void;
}

interface UseUrlFiltersReturn {
  updateUrl: () => void;
  clearUrl: () => void;
  hasUrlFilters: boolean;
}

/**
 * Custom hook for synchronizing job filters with URL search parameters
 * 
 * Provides two-way synchronization between filter state and URL:
 * - Reads initial filter state from URL on mount
 * - Updates URL when filters change
 * - Allows bookmarking and sharing of filtered job searches
 * 
 * URL Parameter Mapping:
 * - q: search query
 * - tech: technologies (comma-separated)
 * - exp: experience levels (comma-separated)  
 * - loc: locations (comma-separated)
 * - date: date range
 * - sort: sort option
 * 
 * @param props - Object containing filter state and update functions
 * @returns Object with URL management functions
 */
export const useUrlFilters = ({
  filters,
  updateSearchQuery,
  updateTechnologies,
  updateExperience,
  updateLocations,
  updateDateRange,
  updateSortBy,
}: UseUrlFiltersProps): UseUrlFiltersReturn => {
  
  const [searchParams, setSearchParams] = useSearchParams();

  // Check if URL has any filter parameters
  const hasUrlFilters = useCallback(() => {
    const params = ['q', 'tech', 'exp', 'loc', 'date', 'sort'];
    return params.some(param => searchParams.has(param));
  }, [searchParams]);

  // Parse array parameters from URL (comma-separated strings)
  const parseArrayParam = useCallback((value: string | null): string[] => {
    if (!value || value.trim() === '') return [];
    return value.split(',').map(item => item.trim()).filter(Boolean);
  }, []);

  // Serialize array parameters for URL (join with commas)
  const serializeArrayParam = useCallback((array: string[]): string => {
    return array.filter(Boolean).join(',');
  }, []);

  // Read filters from URL and update filter state
  const readFiltersFromUrl = useCallback(() => {
    const urlQuery = searchParams.get('q') || '';
    const urlTech = parseArrayParam(searchParams.get('tech'));
    const urlExp = parseArrayParam(searchParams.get('exp'));
    const urlLoc = parseArrayParam(searchParams.get('loc'));
    const urlDate = searchParams.get('date') as JobFilters['dateRange'] || 'all';
    const urlSort = searchParams.get('sort') as JobFilters['sortBy'] || 'newest';

    // Validate date range parameter
    const validDateRanges: JobFilters['dateRange'][] = ['all', 'today', 'week', 'month'];
    const validatedDate = validDateRanges.includes(urlDate) ? urlDate : 'all';

    // Validate sort parameter
    const validSortOptions: JobFilters['sortBy'][] = ['newest', 'oldest', 'title', 'company'];
    const validatedSort = validSortOptions.includes(urlSort) ? urlSort : 'newest';

    // Only update if values are different from current state
    if (urlQuery !== filters.searchQuery) {
      updateSearchQuery(urlQuery);
    }
    
    if (JSON.stringify(urlTech) !== JSON.stringify(filters.selectedTechnologies)) {
      updateTechnologies(urlTech);
    }
    
    if (JSON.stringify(urlExp) !== JSON.stringify(filters.selectedExperience)) {
      updateExperience(urlExp);
    }
    
    if (JSON.stringify(urlLoc) !== JSON.stringify(filters.selectedLocations)) {
      updateLocations(urlLoc);
    }
    
    if (validatedDate !== filters.dateRange) {
      updateDateRange(validatedDate);
    }
    
    if (validatedSort !== filters.sortBy) {
      updateSortBy(validatedSort);
    }
  }, [
    searchParams,
    parseArrayParam,
    filters,
    updateSearchQuery,
    updateTechnologies,
    updateExperience,
    updateLocations,
    updateDateRange,
    updateSortBy,
  ]);

  // Initialize filters from URL on mount
  useEffect(() => {
    // Only read from URL if there are URL parameters and it's the initial load
    if (hasUrlFilters()) {
      readFiltersFromUrl();
    }
  }, []); // Empty dependency array - only run on mount

  // Update URL when filters change
  const updateUrl = useCallback(() => {
    const newParams = new URLSearchParams();

    // Add search query
    if (filters.searchQuery.trim()) {
      newParams.set('q', filters.searchQuery.trim());
    }

    // Add technologies
    if (filters.selectedTechnologies.length > 0) {
      newParams.set('tech', serializeArrayParam(filters.selectedTechnologies));
    }

    // Add experience levels
    if (filters.selectedExperience.length > 0) {
      newParams.set('exp', serializeArrayParam(filters.selectedExperience));
    }

    // Add locations
    if (filters.selectedLocations.length > 0) {
      newParams.set('loc', serializeArrayParam(filters.selectedLocations));
    }

    // Add date range (only if not default)
    if (filters.dateRange !== 'all') {
      newParams.set('date', filters.dateRange);
    }

    // Add sort (only if not default)
    if (filters.sortBy !== 'newest') {
      newParams.set('sort', filters.sortBy);
    }

    // Update URL without triggering navigation
    setSearchParams(newParams, { replace: true });
  }, [filters, serializeArrayParam, setSearchParams]);

  // Clear all URL parameters
  const clearUrl = useCallback(() => {
    setSearchParams({}, { replace: true });
  }, [setSearchParams]);

  return {
    updateUrl,
    clearUrl,
    hasUrlFilters: hasUrlFilters(),
  };
};