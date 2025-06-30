import React, { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  CircularProgress,
  Alert,
  Grid,
  Box,
  Button,
  Paper,
  useTheme,
  alpha,
  Fade,
  Slide,
  Zoom,
} from '@mui/material';
import {
  Work,
  TrendingUp,
  LocationOn,
  Business,
  Search,
} from '@mui/icons-material';
import JobCard from '../components/JobCard';
import JobDetailsModal from '../components/JobDetailsModal';
import JobFilters from '../components/JobFilters';
import { useJobFilters } from '../hooks/useJobFilters';
import { useUrlFilters } from '../hooks/useUrlFilters';
import { useScrollDirection } from '../hooks/useScrollDirection';
import apiBase from '../config/apiBase';
import { JOBS_URL } from '../config/apiRoutes';
import { useAuth } from '../context/AuthContext';

// Job type definition matching your existing structure
interface Job {
  _id: string;
  title: string;
  company_name: string;
  location: string;
  experience_level: string;
  technologies: string[];
  created_at: string;
  description: string;
  company_website?: string;
  apply_url?: string;
}

type JobsPerRow = 1 | 2 | 3 | 4 | 6;

const JobsPage: React.FC = () => {
  const theme = useTheme();
  const { token } = useAuth();

  // Auto-hide header on scroll
  const { isVisible } = useScrollDirection({ threshold: 100, debounce: 150 });

  // Job data state
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [jobsPerRow] = useState<JobsPerRow>(3);
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);

  const JOBS_PER_PAGE = 20;

  // Initialize filter system with all jobs
  const {
    filters,
    filteredJobs,
    updateSearchQuery,
    updateTechnologies,
    updateExperience,
    updateLocations,
    updateDateRange,
    updateSortBy,
    clearAllFilters,
    getActiveFilterCount,
    availableTechnologies,
    availableExperience,
    availableLocations,
    totalJobs,
    filteredCount,
  } = useJobFilters({ jobs });

  // URL state management for shareable links
  const { updateUrl, clearUrl, hasUrlFilters } = useUrlFilters({
    filters,
    updateSearchQuery,
    updateTechnologies,
    updateExperience,
    updateLocations,
    updateDateRange,
    updateSortBy,
  });

  // Enhanced clear filters function that also clears URL
  const handleClearAllFilters = () => {
    clearAllFilters();
    clearUrl();
  };

  // Initial fetch of jobs
  useEffect(() => {
    const fetchInitialJobs = async () => {
      try {
        setLoading(true);
        const res = await apiBase.get(JOBS_URL, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params: {
            skip: 0,
            limit: JOBS_PER_PAGE,
          },
        });
        const fetchedJobs = res.data?.data || [];
        setJobs(fetchedJobs);
        setHasMore(fetchedJobs.length === JOBS_PER_PAGE);
        setPage(1);
      } catch (err: unknown) {
        let message = 'Failed to fetch jobs';
        
        if (err && typeof err === 'object' && 'response' in err) {
          const axiosError = err as { response?: { data?: { detail?: string; message?: string } } };
          message = axiosError.response?.data?.detail || 
                    axiosError.response?.data?.message || 
                    message;
        } else if (err instanceof Error) {
          message = err.message;
        }
        
        setError(message);
      } finally {
        setLoading(false);
      }
    };

    if (token) {
      fetchInitialJobs();
    }
  }, [token]);

  // Load more jobs function for infinite scroll
  const loadMoreJobs = async () => {
    if (loadingMore || !hasMore) return;

    try {
      setLoadingMore(true);
      const res = await apiBase.get(JOBS_URL, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
        params: {
          skip: page * JOBS_PER_PAGE,
          limit: JOBS_PER_PAGE,
        },
      });
      
      const newJobs = res.data?.data || [];
      setJobs(prevJobs => [...prevJobs, ...newJobs]);
      setHasMore(newJobs.length === JOBS_PER_PAGE);
      setPage(prevPage => prevPage + 1);
    } catch (err: unknown) {
      console.error('Failed to load more jobs:', err);
    } finally {
      setLoadingMore(false);
    }
  };

  // Update URL when filters change (with debounce for performance)
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      updateUrl();
    }, 300); // 300ms debounce to avoid excessive URL updates

    return () => clearTimeout(timeoutId);
  }, [filters, updateUrl]);
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop
        >= document.documentElement.offsetHeight - 1000 && // Trigger 1000px before bottom
        hasMore &&
        !loadingMore &&
        !loading &&
        filteredJobs.length > 0 // Only load more if we have results to show
      ) {
        loadMoreJobs();
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasMore, loadingMore, loading, page, filteredJobs.length]);

  // Handle job details modal
  const handleDetailsClick = (id: string) => {
    setSelectedJobId(id);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedJobId(null);
  };

  // Calculate grid size based on jobs per row
  const getGridSize = (jobsPerRow: JobsPerRow) => {
    return 12 / jobsPerRow;
  };

  // Get job statistics for header
  const getJobStats = () => {
    const companies = new Set(jobs.map(job => job.company_name));
    const locations = new Set(jobs.map(job => job.location));
    const allTechs = jobs.flatMap(job => job.technologies);
    const uniqueTechs = new Set(allTechs);

    return {
      total: totalJobs,
      companies: companies.size,
      locations: locations.size,
      technologies: uniqueTechs.size,
    };
  };

  const stats = getJobStats();

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', pt: 4 }}>
        <Container maxWidth="xl">
          {/* Loading Skeletons */}
          <Box display="flex" justifyContent="center" alignItems="center" py={8}>
            <Zoom in>
              <Box textAlign="center">
                <CircularProgress size={60} thickness={4} />
                <Typography variant="h6" color="text.secondary" sx={{ mt: 2, fontWeight: 500 }}>
                  Loading amazing job opportunities...
                </Typography>
              </Box>
            </Zoom>
          </Box>
        </Container>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', pb: 8 }}>
      {/* Hero Section with Auto-Hide */}
      <Box
        sx={{
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.08)} 0%, ${alpha(theme.palette.secondary.main, 0.08)} 50%, ${alpha(theme.palette.success.main, 0.08)} 100%)`,
          borderBottom: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
          py: 5,
          position: 'sticky',
          top: 0,
          zIndex: 100,
          backdropFilter: 'blur(20px)',
          // Auto-hide functionality
          transform: isVisible ? 'translateY(0)' : 'translateY(-100%)',
          transition: 'all 0.4s cubic-bezier(0.25, 0.8, 0.25, 1)',
          opacity: isVisible ? 1 : 0,
        }}
      >
        <Container maxWidth="xl">
          {/* Header */}
          <Fade in timeout={600}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={4} flexWrap="wrap" gap={3}>
              <Box display="flex" alignItems="center" gap={3}>
                <Box
                  sx={{
                    p: 2,
                    borderRadius: 3,
                    background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                    boxShadow: `0 8px 32px ${alpha(theme.palette.primary.main, 0.3)}`,
                  }}
                >
                  <Work sx={{ fontSize: 48, color: 'white' }} />
                </Box>
                <Box>
                  <Typography 
                    variant="h3" 
                    fontWeight={800}
                    sx={{
                      fontSize: { xs: '2rem', md: '2.5rem' },
                      background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                      backgroundClip: 'text',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      mb: 0.5,
                    }}
                  >
                    Discover Opportunities
                  </Typography>
                  <Typography 
                    variant="h6" 
                    color="text.secondary"
                    fontWeight={500}
                    sx={{ fontSize: { xs: '1rem', md: '1.25rem' } }}
                  >
                    {filteredCount === totalJobs 
                      ? `Explore ${totalJobs} amazing job opportunities`
                      : `${filteredCount} jobs match your criteria`
                    }
                    {hasUrlFilters && filteredCount < totalJobs && (
                      <Box component="span" sx={{ ml: 1, fontSize: '0.9em', opacity: 0.8 }}>
                        📎 Shared search
                      </Box>
                    )}
                    {hasMore && ` (${jobs.length}+ loaded)`}
                  </Typography>
                </Box>
              </Box>
            </Box>
          </Fade>

          {/* Quick Stats Cards */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            <Grid item xs={6} sm={3}>
              <Slide direction="up" in timeout={600}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2.5,
                    textAlign: 'center',
                    borderRadius: 3,
                    background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)}, ${alpha(theme.palette.primary.main, 0.05)})`,
                    border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: `0 12px 40px ${alpha(theme.palette.primary.main, 0.15)}`,
                    },
                  }}
                >
                  <Work sx={{ color: theme.palette.primary.main, fontSize: 32, mb: 1 }} />
                  <Typography variant="h4" fontWeight={800} color="primary.main">
                    {stats.total}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" fontWeight={500}>
                    Total Jobs
                  </Typography>
                </Paper>
              </Slide>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Slide direction="up" in timeout={700}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2.5,
                    textAlign: 'center',
                    borderRadius: 3,
                    background: `linear-gradient(135deg, ${alpha(theme.palette.secondary.main, 0.1)}, ${alpha(theme.palette.secondary.main, 0.05)})`,
                    border: `1px solid ${alpha(theme.palette.secondary.main, 0.2)}`,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: `0 12px 40px ${alpha(theme.palette.secondary.main, 0.15)}`,
                    },
                  }}
                >
                  <Business sx={{ color: theme.palette.secondary.main, fontSize: 32, mb: 1 }} />
                  <Typography variant="h4" fontWeight={800} color="secondary.main">
                    {stats.companies}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" fontWeight={500}>
                    Companies
                  </Typography>
                </Paper>
              </Slide>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Slide direction="up" in timeout={800}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2.5,
                    textAlign: 'center',
                    borderRadius: 3,
                    background: `linear-gradient(135deg, ${alpha(theme.palette.success.main, 0.1)}, ${alpha(theme.palette.success.main, 0.05)})`,
                    border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: `0 12px 40px ${alpha(theme.palette.success.main, 0.15)}`,
                    },
                  }}
                >
                  <LocationOn sx={{ color: theme.palette.success.main, fontSize: 32, mb: 1 }} />
                  <Typography variant="h4" fontWeight={800} color="success.main">
                    {stats.locations}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" fontWeight={500}>
                    Locations
                  </Typography>
                </Paper>
              </Slide>
            </Grid>
            <Grid item xs={6} sm={3}>
              <Slide direction="up" in timeout={900}>
                <Paper
                  elevation={0}
                  sx={{
                    p: 2.5,
                    textAlign: 'center',
                    borderRadius: 3,
                    background: `linear-gradient(135deg, ${alpha(theme.palette.warning.main, 0.1)}, ${alpha(theme.palette.warning.main, 0.05)})`,
                    border: `1px solid ${alpha(theme.palette.warning.main, 0.2)}`,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      transform: 'translateY(-4px)',
                      boxShadow: `0 12px 40px ${alpha(theme.palette.warning.main, 0.15)}`,
                    },
                  }}
                >
                  <TrendingUp sx={{ color: theme.palette.warning.main, fontSize: 32, mb: 1 }} />
                  <Typography variant="h4" fontWeight={800} color="warning.main">
                    {stats.technologies}
                  </Typography>
                  <Typography variant="body2" color="text.secondary" fontWeight={500}>
                    Technologies
                  </Typography>
                </Paper>
              </Slide>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* Main Content */}
      <Container maxWidth="xl" sx={{ mt: 4 }}>
        {error && (
          <Slide direction="down" in>
            <Alert 
              severity="error" 
              sx={{ 
                mb: 3,
                borderRadius: 3,
                border: `1px solid ${alpha(theme.palette.error.main, 0.2)}`,
                backgroundColor: alpha(theme.palette.error.main, 0.05),
              }}
            >
              {error}
            </Alert>
          </Slide>
        )}

        {/* Enhanced Filter System */}
        <Slide direction="up" in timeout={1000}>
          <Box sx={{ mb: 4 }}>
            <JobFilters
              filters={filters}
              onSearchChange={updateSearchQuery}
              onTechnologiesChange={updateTechnologies}
              onExperienceChange={updateExperience}
              onLocationsChange={updateLocations}
              onDateRangeChange={updateDateRange}
              onSortChange={updateSortBy}
              onClearFilters={handleClearAllFilters}
              availableTechnologies={availableTechnologies}
              availableExperience={availableExperience}
              availableLocations={availableLocations}
              totalJobs={totalJobs}
              filteredCount={filteredCount}
              activeFilterCount={getActiveFilterCount()}
              showResultsCount={true}
            />
          </Box>
        </Slide>

        {/* No Results State */}
        {filteredJobs.length === 0 && !loading ? (
          <Zoom in timeout={600}>
            <Paper
              elevation={0}
              sx={{
                p: 8,
                textAlign: 'center',
                borderRadius: 4,
                background: `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.8)}, ${alpha(theme.palette.background.paper, 0.95)})`,
                backdropFilter: 'blur(10px)',
                border: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
              }}
            >
              <Search sx={{ fontSize: 80, color: alpha(theme.palette.text.secondary, 0.6), mb: 3 }} />
              <Typography variant="h4" gutterBottom fontWeight={700}>
                No jobs match your criteria
              </Typography>
              <Typography 
                variant="h6" 
                color="text.secondary" 
                paragraph
                sx={{ maxWidth: 500, mx: 'auto', mb: 4 }}
              >
                Try adjusting your filters or search terms to find more opportunities.
              </Typography>
              <Box display="flex" gap={2} justifyContent="center" flexWrap="wrap">
                <Button
                  variant="contained"
                  onClick={handleClearAllFilters}
                  sx={{
                    borderRadius: 3,
                    px: 4,
                    py: 1.5,
                    fontWeight: 600,
                    textTransform: 'none',
                  }}
                >
                  Clear All Filters
                </Button>
                <Button
                  variant="outlined"
                  onClick={() => {
                    updateSearchQuery('');
                    updateUrl();
                  }}
                  sx={{
                    borderRadius: 3,
                    px: 4,
                    py: 1.5,
                    fontWeight: 600,
                    textTransform: 'none',
                  }}
                >
                  Clear Search
                </Button>
              </Box>
            </Paper>
          </Zoom>
        ) : (
          /* Jobs Grid */
          <Grid container spacing={3}>
            {filteredJobs.map((job, index) => (
              <Grid 
                item
                xs={12}
                sm={getGridSize(jobsPerRow)}
                md={getGridSize(jobsPerRow)}
                lg={getGridSize(jobsPerRow)}
                key={job._id}
              >
                <Box
                  sx={{
                    opacity: 0,
                    transform: 'translateY(30px)',
                    animation: `jobCardIn 0.5s cubic-bezier(0.4, 0, 0.2, 1) forwards ${index * 0.05}s`,
                    '@keyframes jobCardIn': {
                      to: {
                        opacity: 1,
                        transform: 'translateY(0)',
                      },
                    },
                  }}
                >
                  <JobCard job={job} onDetailsClick={handleDetailsClick} />
                </Box>
              </Grid>
            ))}
          </Grid>
        )}

        {/* Load More Indicator */}
        {loadingMore && (
          <Box display="flex" justifyContent="center" py={4}>
            <CircularProgress size={40} />
          </Box>
        )}

        {/* End of results indicator */}
        {!hasMore && jobs.length > 0 && filteredJobs.length > 0 && (
          <Box display="flex" justifyContent="center" py={4}>
            <Paper
              elevation={0}
              sx={{
                px: 4,
                py: 2,
                borderRadius: 3,
                background: alpha(theme.palette.info.main, 0.1),
                border: `1px solid ${alpha(theme.palette.info.main, 0.2)}`,
              }}
            >
              <Typography variant="body2" color="info.main" fontWeight={500}>
                🎉 You have seen all {filteredCount} available jobs!
              </Typography>
            </Paper>
          </Box>
        )}
      </Container>

      {/* Job Details Modal */}
      <JobDetailsModal
        open={modalOpen}
        onClose={handleCloseModal}
        jobId={selectedJobId}
      />
    </Box>
  );
};

export default JobsPage;