import React, { useEffect, useState, useMemo } from 'react';
import {
  Container,
  Typography,
  CircularProgress,
  Alert,
  Grid,
  Box,
  TextField,
  InputAdornment,
  IconButton,
  Button,
  Menu,
  MenuItem,
  Paper,
  Skeleton,
  useTheme,
  alpha,
  Fade,
  Slide,
  Zoom,
  Tooltip,
} from '@mui/material';
import {
  Search,
  Clear,
  ViewModule,
  ViewList,
  Work,
  TrendingUp,
  LocationOn,
  Business,
  KeyboardArrowDown,
  ViewComfy,
  ViewCompact,
  ViewStream,
} from '@mui/icons-material';
import JobCard from '../components/JobCard';
import JobDetailsModal from '../components/JobDetailsModal';
import apiBase from '../config/apiBase';
import { JOBS_URL } from '../config/apiRoutes';
import { useAuth } from '../context/AuthContext';
import { useScrollDirection } from '../hooks/useScrollDirection';

// Job type definition
type Job = {
  _id: string;
  title: string;
  company_name: string;
  location: string;
  experience_level: string;
  technologies: string[];
  created_at: string;
  description: string;
  company_website?: string; // Optional company website
  apply_url?: string; // Optional apply URL
};

type SortOption = 'newest' | 'oldest' | 'company' | 'title';
type JobsPerRow = 1 | 2 | 3 | 4 | 6;

const JobsPage: React.FC = () => {
  const theme = useTheme();
  const { token } = useAuth();

  // Add scroll direction hook
  const { isVisible } = useScrollDirection({ threshold: 100, debounce: 150 });

  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [error, setError] = useState('');
  const [page, setPage] = useState(0);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [sortAnchor, setSortAnchor] = useState<null | HTMLElement>(null);
  const [jobsPerRow, setJobsPerRow] = useState<JobsPerRow>(3);
  const [viewAnchor, setViewAnchor] = useState<null | HTMLElement>(null);
  
  // Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);

  const JOBS_PER_PAGE = 20;

  // Initial fetch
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

  // Load more jobs function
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

  // Infinite scroll effect
  useEffect(() => {
    const handleScroll = () => {
      if (
        window.innerHeight + document.documentElement.scrollTop
        >= document.documentElement.offsetHeight - 1000 && // Trigger 1000px before bottom
        hasMore &&
        !loadingMore &&
        !loading
      ) {
        loadMoreJobs();
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [hasMore, loadingMore, loading, page]);

  const filteredAndSortedJobs = useMemo(() => {
    let filtered = [...jobs];

    // Search filter
    if (searchQuery) {
      filtered = filtered.filter(job =>
        job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.experience_level.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.technologies.some(tech => 
          tech.toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }

    // Sort
    filtered.sort((a, b) => {
      switch (sortBy) {
        case 'oldest':
          return new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        case 'company':
          return a.company_name.localeCompare(b.company_name);
        case 'title':
          return a.title.localeCompare(b.title);
        case 'newest':
        default:
          return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      }
    });

    return filtered;
  }, [jobs, searchQuery, sortBy]);

  // Updated to open modal instead of navigating
  const handleDetailsClick = (id: string) => {
    setSelectedJobId(id);
    setModalOpen(true);
  };

  const handleCloseModal = () => {
    setModalOpen(false);
    setSelectedJobId(null);
  };

  const getGridSize = (jobsPerRow: JobsPerRow) => {
    return 12 / jobsPerRow;
  };

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'company', label: 'By Company' },
    { value: 'title', label: 'By Title' },
  ];

  const viewOptions = [
    { value: 1, label: '1 per row', icon: <ViewStream /> },
    { value: 2, label: '2 per row', icon: <ViewList /> },
    { value: 3, label: '3 per row', icon: <ViewModule /> },
    { value: 4, label: '4 per row', icon: <ViewComfy /> },
    { value: 6, label: '6 per row', icon: <ViewCompact /> },
  ];

  const currentSortLabel = sortOptions.find(option => option.value === sortBy)?.label || 'Sort';
  const currentViewLabel = viewOptions.find(option => option.value === jobsPerRow)?.label || '3 per row';

  const getJobStats = () => {
    const companies = new Set(jobs.map(job => job.company_name));
    const locations = new Set(jobs.map(job => job.location));
    const allTechs = jobs.flatMap(job => job.technologies);
    const uniqueTechs = new Set(allTechs);

    return {
      total: jobs.length,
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
          {/* Header Skeleton */}
          <Box mb={4}>
            <Skeleton variant="rectangular" width={400} height={60} sx={{ mb: 2, borderRadius: 2 }} />
            <Skeleton variant="text" width={300} height={30} />
          </Box>
          
          {/* Stats Skeleton */}
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {[1, 2, 3, 4].map((i) => (
              <Grid item xs={12} sm={6} md={3} key={i}>
                <Skeleton variant="rectangular" height={100} sx={{ borderRadius: 3 }} />
              </Grid>
            ))}
          </Grid>

          {/* Search Skeleton */}
          <Box mb={4}>
            <Skeleton variant="rectangular" height={56} sx={{ borderRadius: 3 }} />
          </Box>

          {/* Jobs Grid Skeleton */}
          <Grid container spacing={3}>
            {[...Array(9)].map((_, i) => (
              <Grid item xs={12} md={4} key={i}>
                <Skeleton variant="rectangular" height={280} sx={{ borderRadius: 3 }} />
              </Grid>
            ))}
          </Grid>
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
                    Explore Opportunities
                  </Typography>
                  <Typography 
                    variant="h6" 
                    color="text.secondary"
                    fontWeight={500}
                    sx={{ fontSize: { xs: '1rem', md: '1.25rem' } }}
                  >
                    Discover {filteredAndSortedJobs.length} amazing job opportunities
                    {hasMore && ` (${jobs.length}+ total)`}
                  </Typography>
                </Box>
              </Box>

              <Box display="flex" gap={2} alignItems="center" flexWrap="wrap">
                <Tooltip title="Change jobs per row" arrow>
                  <Button
                    variant="outlined"
                    endIcon={<KeyboardArrowDown />}
                    onClick={(e) => setViewAnchor(e.currentTarget)}
                    sx={{
                      borderRadius: 2.5,
                      fontWeight: 600,
                      textTransform: 'none',
                      px: 3,
                      border: `1.5px solid ${alpha(theme.palette.primary.main, 0.3)}`,
                      '&:hover': {
                        backgroundColor: alpha(theme.palette.primary.main, 0.1),
                        border: `1.5px solid ${theme.palette.primary.main}`,
                      },
                    }}
                  >
                    {currentViewLabel}
                  </Button>
                </Tooltip>

                <Menu
                  anchorEl={viewAnchor}
                  open={Boolean(viewAnchor)}
                  onClose={() => setViewAnchor(null)}
                  PaperProps={{
                    sx: {
                      borderRadius: 2,
                      minWidth: 180,
                      border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                      backdropFilter: 'blur(10px)',
                      backgroundColor: alpha(theme.palette.background.paper, 0.95),
                    },
                  }}
                >
                  {viewOptions.map((option) => (
                    <MenuItem
                      key={option.value}
                      onClick={() => {
                        setJobsPerRow(option.value as JobsPerRow);
                        setViewAnchor(null);
                      }}
                      selected={jobsPerRow === option.value}
                      sx={{
                        gap: 2,
                        fontWeight: jobsPerRow === option.value ? 600 : 400,
                        '&.Mui-selected': {
                          backgroundColor: alpha(theme.palette.primary.main, 0.1),
                          color: theme.palette.primary.main,
                        },
                      }}
                    >
                      {option.icon}
                      {option.label}
                    </MenuItem>
                  ))}
                </Menu>
              </Box>
            </Box>
          </Fade>

          {/* Stats Cards */}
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

          {/* Search and Filter Bar */}
          <Slide direction="up" in timeout={1000}>
            <Box display="flex" gap={2} alignItems="center" flexWrap="wrap">
              <TextField
                fullWidth
                size="medium"
                placeholder="Search jobs by title, company, location, or technology..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search sx={{ color: theme.palette.primary.main }} />
                    </InputAdornment>
                  ),
                  endAdornment: searchQuery && (
                    <InputAdornment position="end">
                      <IconButton 
                        size="small" 
                        onClick={() => setSearchQuery('')}
                        sx={{
                          color: theme.palette.text.secondary,
                          '&:hover': {
                            backgroundColor: alpha(theme.palette.error.main, 0.1),
                            color: theme.palette.error.main,
                          },
                        }}
                      >
                        <Clear />
                      </IconButton>
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    backgroundColor: alpha(theme.palette.background.paper, 0.9),
                    backdropFilter: 'blur(10px)',
                    borderRadius: 3,
                    border: `1.5px solid ${alpha(theme.palette.divider, 0.2)}`,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      border: `1.5px solid ${alpha(theme.palette.primary.main, 0.4)}`,
                    },
                    '&.Mui-focused': {
                      border: `1.5px solid ${theme.palette.primary.main}`,
                      boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.1)}`,
                    },
                  },
                }}
              />
              
              <Button
                variant="outlined"
                endIcon={<KeyboardArrowDown />}
                onClick={(e) => setSortAnchor(e.currentTarget)}
                sx={{
                  minWidth: 160,
                  borderRadius: 3,
                  fontWeight: 600,
                  textTransform: 'none',
                  px: 3,
                  py: 1.5,
                  border: `1.5px solid ${alpha(theme.palette.divider, 0.2)}`,
                  backgroundColor: alpha(theme.palette.background.paper, 0.9),
                  '&:hover': {
                    border: `1.5px solid ${theme.palette.primary.main}`,
                    backgroundColor: alpha(theme.palette.primary.main, 0.1),
                  },
                }}
              >
                {currentSortLabel}
              </Button>

              <Menu
                anchorEl={sortAnchor}
                open={Boolean(sortAnchor)}
                onClose={() => setSortAnchor(null)}
                PaperProps={{
                  sx: {
                    borderRadius: 2,
                    minWidth: 180,
                    border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                    backdropFilter: 'blur(10px)',
                    backgroundColor: alpha(theme.palette.background.paper, 0.95),
                  },
                }}
              >
                {sortOptions.map((option) => (
                  <MenuItem
                    key={option.value}
                    onClick={() => {
                      setSortBy(option.value as SortOption);
                      setSortAnchor(null);
                    }}
                    selected={sortBy === option.value}
                    sx={{
                      fontWeight: sortBy === option.value ? 600 : 400,
                      '&.Mui-selected': {
                        backgroundColor: alpha(theme.palette.primary.main, 0.1),
                        color: theme.palette.primary.main,
                      },
                    }}
                  >
                    {option.label}
                  </MenuItem>
                ))}
              </Menu>
            </Box>
          </Slide>
        </Container>
      </Box>

      {/* Main Content */}
      <Container 
        maxWidth="xl" 
        sx={{ 
          mt: 4,
        }}
      >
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

        {/* No Results State */}
        {filteredAndSortedJobs.length === 0 && !loading ? (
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
                {searchQuery ? 'No jobs match your search' : 'No jobs available'}
              </Typography>
              <Typography 
                variant="h6" 
                color="text.secondary" 
                paragraph
                sx={{ maxWidth: 500, mx: 'auto', mb: 4 }}
              >
                {searchQuery 
                  ? 'Try adjusting your search terms or clear the search to see all available jobs.'
                  : 'Check back soon for new opportunities that match your skills and interests.'
                }
              </Typography>
              {searchQuery && (
                <Button
                  variant="contained"
                  onClick={() => setSearchQuery('')}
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
              )}
            </Paper>
          </Zoom>
        ) : (
          /* Jobs Grid */
          <Grid container spacing={3}>
            {filteredAndSortedJobs.map((job, index) => (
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
        {!hasMore && jobs.length > 0 && (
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
                🎉 You have seen all {jobs.length} available jobs!
              </Typography>
            </Paper>
          </Box>
        )}

        {/* Manual Load More Button (fallback) */}
        {hasMore && !loadingMore && jobs.length > 0 && (
          <Box display="flex" justifyContent="center" py={4}>
            <Button
              variant="outlined"
              onClick={loadMoreJobs}
              disabled={loadingMore}
              sx={{
                borderRadius: 3,
                px: 4,
                py: 1.5,
                fontWeight: 600,
                textTransform: 'none',
              }}
            >
              Load More Jobs
            </Button>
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