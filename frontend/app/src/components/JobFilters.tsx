import React, { useState } from 'react';
import {
  Box,
  TextField,
  InputAdornment,
  IconButton,
  Chip,
  Typography,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  FormControl,
  Select,
  MenuItem,
  InputLabel,
  Button,
  Paper,
  Stack,
  Autocomplete,
  Badge,
  Divider,
  useTheme,
  alpha,
  Tooltip,
} from '@mui/material';
import {
  Search,
  Clear,
  ExpandMore,
  Tune,
  LocationOn,
  Work,
  Code,
  AccessTime,
} from '@mui/icons-material';
import { JobFilters as JobFiltersType } from '../hooks/useJobFilters';

interface JobFiltersProps {
  // Filter state and actions from useJobFilters hook
  filters: JobFiltersType;
  onSearchChange: (query: string) => void;
  onTechnologiesChange: (technologies: string[]) => void;
  onExperienceChange: (experience: string[]) => void;
  onLocationsChange: (locations: string[]) => void;
  onDateRangeChange: (range: JobFiltersType['dateRange']) => void;
  onSortChange: (sort: JobFiltersType['sortBy']) => void;
  onClearFilters: () => void;
  
  // Available options
  availableTechnologies: string[];
  availableExperience: string[];
  availableLocations: string[];
  
  // Statistics
  totalJobs: number;
  filteredCount: number;
  activeFilterCount: number;
  
  // UI configuration
  variant?: 'expanded' | 'compact';
  showResultsCount?: boolean;
}

const dateRangeOptions = [
  { value: 'all', label: 'All time' },
  { value: 'today', label: 'Today' },
  { value: 'week', label: 'This week' },
  { value: 'month', label: 'This month' },
] as const;

const sortOptions = [
  { value: 'newest', label: 'Newest first' },
  { value: 'oldest', label: 'Oldest first' },
  { value: 'title', label: 'By title' },
  { value: 'company', label: 'By company' },
] as const;

/**
 * JobFilters Component
 * 
 * Provides a comprehensive filtering interface for job listings.
 * Supports search, multi-select filters, date ranges, and sorting.
 * Designed to work with the useJobFilters hook.
 */
const JobFilters: React.FC<JobFiltersProps> = ({
  filters,
  onSearchChange,
  onTechnologiesChange,
  onExperienceChange,
  onLocationsChange,
  onDateRangeChange,
  onSortChange,
  onClearFilters,
  availableTechnologies,
  availableExperience,
  availableLocations,
  totalJobs,
  filteredCount,
  activeFilterCount,
  variant = 'expanded',
  showResultsCount = true,
}) => {
  const theme = useTheme();
  const [filtersExpanded, setFiltersExpanded] = useState(variant === 'expanded');

  // Handle search input changes with debouncing
  const handleSearchChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    onSearchChange(event.target.value);
  };

  // Clear search query
  const handleClearSearch = () => {
    onSearchChange('');
  };

  // Handle technology selection
  const handleTechnologyChange = (
    event: React.SyntheticEvent<Element, Event>,
    newValue: string[]
  ) => {
    onTechnologiesChange(newValue);
  };

  // Handle experience level selection
  const handleExperienceChange = (
    event: React.SyntheticEvent<Element, Event>,
    newValue: string[]
  ) => {
    onExperienceChange(newValue);
  };

  // Handle location selection
  const handleLocationChange = (
    event: React.SyntheticEvent<Element, Event>,
    newValue: string[]
  ) => {
    onLocationsChange(newValue);
  };

  // Render filter chip for active filters
  const renderFilterChip = (
    label: string,
    count: number,
    onDelete: () => void,
    icon: React.ReactElement
  ) => (
    <Chip
      icon={icon}
      label={`${label} (${count})`}
      onDelete={onDelete}
      size="small"
      sx={{
        backgroundColor: alpha(theme.palette.primary.main, 0.1),
        border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`,
        color: theme.palette.primary.main,
        fontWeight: 500,
        '& .MuiChip-deleteIcon': {
          color: theme.palette.primary.main,
          '&:hover': {
            color: theme.palette.primary.dark,
          },
        },
      }}
    />
  );

  return (
    <Paper
      elevation={0}
      sx={{
        background: `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.8)}, ${alpha(theme.palette.background.paper, 0.95)})`,
        backdropFilter: 'blur(10px)',
        border: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
        borderRadius: 3,
        overflow: 'hidden',
      }}
    >
      {/* Search Bar */}
      <Box sx={{ p: 3, pb: showResultsCount ? 2 : 3 }}>
        <TextField
          fullWidth
          placeholder="Search jobs by title, company, location, or technology..."
          value={filters.searchQuery}
          onChange={handleSearchChange}
          variant="outlined"
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <Search sx={{ color: theme.palette.primary.main }} />
              </InputAdornment>
            ),
            endAdornment: filters.searchQuery && (
              <InputAdornment position="end">
                <Tooltip title="Clear search">
                  <IconButton
                    size="small"
                    onClick={handleClearSearch}
                    sx={{
                      color: 'text.secondary',
                      '&:hover': {
                        backgroundColor: alpha(theme.palette.error.main, 0.1),
                        color: theme.palette.error.main,
                      },
                    }}
                  >
                    <Clear />
                  </IconButton>
                </Tooltip>
              </InputAdornment>
            ),
          }}
          sx={{
            '& .MuiOutlinedInput-root': {
              backgroundColor: alpha(theme.palette.background.paper, 0.8),
              borderRadius: 3,
              transition: 'all 0.3s ease',
              '&:hover': {
                backgroundColor: alpha(theme.palette.background.paper, 0.9),
                '& fieldset': {
                  borderColor: alpha(theme.palette.primary.main, 0.4),
                },
              },
              '&.Mui-focused': {
                backgroundColor: theme.palette.background.paper,
                '& fieldset': {
                  borderColor: theme.palette.primary.main,
                  borderWidth: 2,
                },
              },
            },
          }}
        />

        {/* Results Count */}
        {showResultsCount && (
          <Box sx={{ mt: 2, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <Typography variant="body2" color="text.secondary">
              Showing <strong>{filteredCount}</strong> of <strong>{totalJobs}</strong> jobs
              {filters.searchQuery && ` matching "${filters.searchQuery}"`}
            </Typography>
            
            {activeFilterCount > 0 && (
              <Button
                size="small"
                onClick={onClearFilters}
                startIcon={<Clear />}
                sx={{
                  color: 'text.secondary',
                  '&:hover': {
                    backgroundColor: alpha(theme.palette.error.main, 0.1),
                    color: theme.palette.error.main,
                  },
                }}
              >
                Clear all filters
              </Button>
            )}
          </Box>
        )}
      </Box>

      {/* Active Filter Chips */}
      {activeFilterCount > 0 && (
        <Box sx={{ px: 3, pb: 2 }}>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {filters.selectedTechnologies.length > 0 &&
              renderFilterChip(
                'Technologies',
                filters.selectedTechnologies.length,
                () => onTechnologiesChange([]),
                <Code sx={{ fontSize: 16 }} />
              )}
            
            {filters.selectedExperience.length > 0 &&
              renderFilterChip(
                'Experience',
                filters.selectedExperience.length,
                () => onExperienceChange([]),
                <Work sx={{ fontSize: 16 }} />
              )}
            
            {filters.selectedLocations.length > 0 &&
              renderFilterChip(
                'Locations',
                filters.selectedLocations.length,
                () => onLocationsChange([]),
                <LocationOn sx={{ fontSize: 16 }} />
              )}
            
            {filters.dateRange !== 'all' &&
              renderFilterChip(
                'Date range',
                1,
                () => onDateRangeChange('all'),
                <AccessTime sx={{ fontSize: 16 }} />
              )}
          </Stack>
        </Box>
      )}

      <Divider />

      {/* Advanced Filters Accordion */}
      <Accordion
        expanded={filtersExpanded}
        onChange={() => setFiltersExpanded(!filtersExpanded)}
        elevation={0}
        sx={{
          '&:before': { display: 'none' },
          '& .MuiAccordionSummary-root': {
            backgroundColor: 'transparent',
            '&:hover': {
              backgroundColor: alpha(theme.palette.action.hover, 0.5),
            },
          },
        }}
      >
        <AccordionSummary
          expandIcon={<ExpandMore />}
          sx={{ px: 3, py: 1.5 }}
        >
          <Box display="flex" alignItems="center" gap={1}>
            <Badge
              badgeContent={activeFilterCount}
              color="primary"
              invisible={activeFilterCount === 0}
            >
              <Tune sx={{ color: theme.palette.primary.main }} />
            </Badge>
            <Typography variant="subtitle1" fontWeight={600}>
              Advanced Filters
            </Typography>
          </Box>
        </AccordionSummary>

        <AccordionDetails sx={{ px: 3, pt: 0, pb: 3 }}>
          <Stack spacing={3}>
            {/* Technologies Filter */}
            <FormControl fullWidth>
              <Autocomplete
                multiple
                options={availableTechnologies}
                value={filters.selectedTechnologies}
                onChange={handleTechnologyChange}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Technologies"
                    placeholder="Select technologies..."
                    InputProps={{
                      ...params.InputProps,
                      startAdornment: (
                        <>
                          <InputAdornment position="start">
                            <Code sx={{ color: theme.palette.primary.main }} />
                          </InputAdornment>
                          {params.InputProps.startAdornment}
                        </>
                      ),
                    }}
                  />
                )}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip
                      variant="outlined"
                      label={option}
                      size="small"
                      {...getTagProps({ index })}
                      key={option}
                    />
                  ))
                }
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  },
                }}
              />
            </FormControl>

            {/* Experience Level Filter */}
            <FormControl fullWidth>
              <Autocomplete
                multiple
                options={availableExperience}
                value={filters.selectedExperience}
                onChange={handleExperienceChange}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Experience Level"
                    placeholder="Select experience levels..."
                    InputProps={{
                      ...params.InputProps,
                      startAdornment: (
                        <>
                          <InputAdornment position="start">
                            <Work sx={{ color: theme.palette.primary.main }} />
                          </InputAdornment>
                          {params.InputProps.startAdornment}
                        </>
                      ),
                    }}
                  />
                )}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip
                      variant="outlined"
                      label={option}
                      size="small"
                      {...getTagProps({ index })}
                      key={option}
                    />
                  ))
                }
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  },
                }}
              />
            </FormControl>

            {/* Location Filter */}
            <FormControl fullWidth>
              <Autocomplete
                multiple
                options={availableLocations}
                value={filters.selectedLocations}
                onChange={handleLocationChange}
                renderInput={(params) => (
                  <TextField
                    {...params}
                    label="Location"
                    placeholder="Select locations..."
                    InputProps={{
                      ...params.InputProps,
                      startAdornment: (
                        <>
                          <InputAdornment position="start">
                            <LocationOn sx={{ color: theme.palette.primary.main }} />
                          </InputAdornment>
                          {params.InputProps.startAdornment}
                        </>
                      ),
                    }}
                  />
                )}
                renderTags={(value, getTagProps) =>
                  value.map((option, index) => (
                    <Chip
                      variant="outlined"
                      label={option}
                      size="small"
                      {...getTagProps({ index })}
                      key={option}
                    />
                  ))
                }
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 2,
                  },
                }}
              />
            </FormControl>

            {/* Date Range and Sort */}
            <Box display="flex" gap={2}>
              <FormControl sx={{ minWidth: 150 }}>
                <InputLabel>Posted</InputLabel>
                <Select
                  value={filters.dateRange}
                  onChange={(e) => onDateRangeChange(e.target.value as JobFiltersType['dateRange'])}
                  label="Posted"
                  startAdornment={
                    <InputAdornment position="start">
                      <AccessTime sx={{ color: theme.palette.primary.main, mr: 1 }} />
                    </InputAdornment>
                  }
                >
                  {dateRangeOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>

              <FormControl sx={{ minWidth: 150 }}>
                <InputLabel>Sort by</InputLabel>
                <Select
                  value={filters.sortBy}
                  onChange={(e) => onSortChange(e.target.value as JobFiltersType['sortBy'])}
                  label="Sort by"
                >
                  {sortOptions.map((option) => (
                    <MenuItem key={option.value} value={option.value}>
                      {option.label}
                    </MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Box>
          </Stack>
        </AccordionDetails>
      </Accordion>
    </Paper>
  );
};

export default JobFilters;