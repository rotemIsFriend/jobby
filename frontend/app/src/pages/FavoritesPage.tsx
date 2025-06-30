import React, { useState, useMemo } from 'react';
import {
  Container,
  Typography,
  Box,
  TextField,
  InputAdornment,
  IconButton,
  Button,
  ToggleButton,
  ToggleButtonGroup,
  Grid,
  Paper,
  Menu,
  MenuItem,
  Alert,
  Skeleton,
  useTheme,
  alpha,
  Fade,
  Zoom,
  Slide,
  Tooltip,
  CircularProgress,
} from '@mui/material';
import {
  Search,
  Clear,
  ViewModule,
  ViewList,
  FileDownload,
  FavoriteBorder,
  Favorite,
  KeyboardArrowDown,
  Insights,
  BusinessCenter,
  Public,
  Code,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useFavorites } from '../context/FavoritesContext';
import EnhancedJobCard from '../components/JobCard';
import JobDetailsModal from '../components/JobDetailsModal'; // Add this import
import { useScrollDirection } from '../hooks/useScrollDirection';

type SortOption = 'newest' | 'oldest' | 'company' | 'title';

interface StatsCardProps {
  icon: React.ReactNode;
  value: string | number;
  label: string;
  color: 'primary' | 'secondary' | 'success' | 'info';
  delay?: number;
}

const StatsCard: React.FC<StatsCardProps> = ({ icon, value, label, color, delay = 0 }) => {
  const theme = useTheme();

  const gradientColors = {
    primary: `linear-gradient(135deg, ${theme.palette.primary.main}15, ${theme.palette.primary.main}08)`,
    secondary: `linear-gradient(135deg, ${theme.palette.secondary.main}15, ${theme.palette.secondary.main}08)`,
    success: `linear-gradient(135deg, ${theme.palette.success.main}15, ${theme.palette.success.main}08)`,
    info: `linear-gradient(135deg, ${theme.palette.info.main}15, ${theme.palette.info.main}08)`,
  };

  return (
    <Slide direction="up" in timeout={600 + delay * 100}>
      <Paper
        elevation={0}
        sx={{
          p: 3,
          background: gradientColors[color],
          border: `1px solid ${alpha(theme.palette[color].main, 0.12)}`,
          borderRadius: 3,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'relative',
          overflow: 'hidden',
          cursor: 'pointer',
          '&:hover': {
            transform: 'translateY(-4px)',
            boxShadow: `0 12px 40px ${alpha(theme.palette[color].main, 0.15)}`,
            border: `1px solid ${alpha(theme.palette[color].main, 0.25)}`,
          },
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '3px',
            background: `linear-gradient(90deg, ${theme.palette[color].main}, ${theme.palette[color].light})`,
            borderRadius: '3px 3px 0 0',
          }
        }}
      >
        <Box display="flex" alignItems="center" gap={2}>
          <Box
            sx={{
              p: 1.5,
              borderRadius: 2.5,
              background: `linear-gradient(135deg, ${alpha(theme.palette[color].main, 0.1)}, ${alpha(theme.palette[color].main, 0.05)})`,
              border: `1px solid ${alpha(theme.palette[color].main, 0.1)}`,
            }}
          >
            <Box
              sx={{ 
                color: theme.palette[color].main,
                fontSize: 24,
                filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center'
              }}
            >
              {icon}
            </Box>
          </Box>
          <Box flex={1}>
            <Typography 
              variant="h5" 
              fontWeight={800}
              sx={{
                color: theme.palette[color].main,
                fontSize: '1.5rem',
                lineHeight: 1,
                mb: 0.5
              }}
            >
              {value}
            </Typography>
            <Typography 
              variant="body2" 
              color="text.secondary"
              fontWeight={500}
              sx={{ fontSize: '0.875rem' }}
            >
              {label}
            </Typography>
          </Box>
        </Box>
      </Paper>
    </Slide>
  );
};

const FavoritesPage: React.FC = () => {
  const theme = useTheme();
  const navigate = useNavigate();
  const { favorites, loading, error } = useFavorites();

  // Add scroll direction hook
  const { isVisible } = useScrollDirection({ threshold: 50, debounce: 10 });

  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<SortOption>('newest');
  const [sortAnchor, setSortAnchor] = useState<null | HTMLElement>(null);
  const [exporting, setExporting] = useState(false);

  // Add modal state
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [jobDetailsModalOpen, setJobDetailsModalOpen] = useState(false);

  // Add modal handlers
  const handleDetailsClick = (id: string) => {
    setSelectedJobId(id);
    setJobDetailsModalOpen(true);
  };

  const handleCloseJobDetailsModal = () => {
    setJobDetailsModalOpen(false);
    setSelectedJobId(null);
  };

  const filteredAndSortedFavorites = useMemo(() => {
    let filtered = [...favorites];

    if (searchQuery) {
      filtered = filtered.filter(job =>
        job.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.company_name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.location.toLowerCase().includes(searchQuery.toLowerCase()) ||
        job.technologies.some(tech => 
          tech.toLowerCase().includes(searchQuery.toLowerCase())
        )
      );
    }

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
  }, [favorites, searchQuery, sortBy]);

  const handleExport = async () => {
    if (filteredAndSortedFavorites.length === 0) return;
    
    setExporting(true);
    
    try {
      const headers = ['Title', 'Company', 'Location', 'Experience Level', 'Technologies', 'Date Posted'];
      const rows = filteredAndSortedFavorites.map(job => [
        job.title,
        job.company_name,
        job.location,
        job.experience_level,
        job.technologies.join('; '),
        new Date(job.created_at).toLocaleDateString()
      ]);

      const csvContent = [
        headers.join(','),
        ...rows.map(row => row.map(cell => `"${cell}"`).join(','))
      ].join('\n');

      // Simulate processing time for better UX
      await new Promise(resolve => setTimeout(resolve, 1000));

      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const link = document.createElement('a');
      link.href = URL.createObjectURL(blob);
      link.download = `saved-jobs-${new Date().toISOString().split('T')[0]}.csv`;
      link.click();
    } finally {
      setExporting(false);
    }
  };

  const stats = useMemo(() => {
    const companies = new Set(favorites.map(job => job.company_name));
    const locations = new Set(favorites.map(job => job.location));
    const allTechs = favorites.flatMap(job => job.technologies);
    const techCounts = allTechs.reduce((acc, tech) => {
      acc[tech] = (acc[tech] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);
    
    const topTech = Object.entries(techCounts)
      .sort(([,a], [,b]) => b - a)[0]?.[0] || 'N/A';

    return {
      companies: companies.size,
      locations: locations.size,
      topTech
    };
  }, [favorites]);

  const sortOptions = [
    { value: 'newest', label: 'Newest First' },
    { value: 'oldest', label: 'Oldest First' },
    { value: 'company', label: 'By Company' },
    { value: 'title', label: 'By Title' },
  ];

  const currentSortLabel = sortOptions.find(option => option.value === sortBy)?.label || 'Sort';

  if (loading) {
    return (
      <Box sx={{ minHeight: '100vh', pt: 4 }}>
        <Container maxWidth="lg">
          <Box mb={4}>
            <Skeleton variant="rectangular" width={300} height={60} sx={{ mb: 2, borderRadius: 2 }} />
            <Skeleton variant="text" width={200} height={30} />
          </Box>
          <Grid container spacing={3} sx={{ mb: 4 }}>
            {[1, 2, 3].map((i) => (
              <Grid item xs={12} sm={4} key={i}>
                <Skeleton variant="rectangular" height={120} sx={{ borderRadius: 3 }} />
              </Grid>
            ))}
          </Grid>
          <Grid container spacing={3}>
            {[...Array(6)].map((_, i) => (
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
          background: `linear-gradient(135deg, ${alpha(theme.palette.error.main, 0.08)} 0%, ${alpha(theme.palette.primary.main, 0.08)} 50%, ${alpha(theme.palette.secondary.main, 0.08)} 100%)`,
          borderBottom: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
          py: 5,
          position: 'sticky',
          top: 0,
          zIndex: 100,
          backdropFilter: 'blur(20px)',
          // Auto-hide functionality
          transform: isVisible ? 'translateY(0)' : 'translateY(-100%)',
          transition: 'transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        }}
      >
        <Container maxWidth="lg">
          {/* Header */}
          <Fade in timeout={600}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={4} flexWrap="wrap" gap={3}>
              <Box display="flex" alignItems="center" gap={3}>
                <Box
                  sx={{
                    position: 'relative',
                    '&::before': {
                      content: '""',
                      position: 'absolute',
                      top: -8,
                      left: -8,
                      right: -8,
                      bottom: -8,
                      background: `radial-gradient(circle, ${alpha(theme.palette.error.main, 0.1)} 0%, transparent 70%)`,
                      borderRadius: '50%',
                      animation: 'pulse 2s ease-in-out infinite',
                      '@keyframes pulse': {
                        '0%, 100%': { opacity: 0.7, transform: 'scale(1)' },
                        '50%': { opacity: 1, transform: 'scale(1.1)' },
                      },
                    }
                  }}
                >
                  <Favorite 
                    sx={{ 
                      fontSize: 56, 
                      color: theme.palette.error.main,
                      filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.1))',
                    }} 
                  />
                </Box>
                <Box>
                  <Typography 
                    variant="h3" 
                    fontWeight={800}
                    sx={{
                      fontSize: { xs: '2rem', md: '2.5rem' },
                      background: `linear-gradient(135deg, ${theme.palette.error.main} 0%, ${theme.palette.primary.main} 50%, ${theme.palette.secondary.main} 100%)`,
                      backgroundClip: 'text',
                      WebkitBackgroundClip: 'text',
                      WebkitTextFillColor: 'transparent',
                      mb: 0.5,
                    }}
                  >
                    Your Saved Jobs
                  </Typography>
                  <Typography 
                    variant="h6" 
                    color="text.secondary"
                    fontWeight={500}
                    sx={{ fontSize: { xs: '1rem', md: '1.25rem' } }}
                  >
                    {favorites.length} {favorites.length === 1 ? 'opportunity' : 'opportunities'} saved for later
                  </Typography>
                </Box>
              </Box>

              <Box display="flex" gap={2} alignItems="center" flexWrap="wrap">
                <Tooltip title="Export your saved jobs as CSV" arrow>
                  <Button
                    variant="outlined"
                    startIcon={exporting ? <CircularProgress size={16} /> : <FileDownload />}
                    onClick={handleExport}
                    disabled={filteredAndSortedFavorites.length === 0 || exporting}
                    sx={{
                      borderRadius: 2.5,
                      fontWeight: 600,
                      textTransform: 'none',
                      px: 3,
                      border: `1.5px solid ${alpha(theme.palette.primary.main, 0.3)}`,
                      '&:hover': {
                        backgroundColor: alpha(theme.palette.primary.main, 0.1),
                        border: `1.5px solid ${theme.palette.primary.main}`,
                        transform: 'translateY(-1px)',
                      },
                      transition: 'all 0.3s ease',
                    }}
                  >
                    {exporting ? 'Exporting...' : 'Export CSV'}
                  </Button>
                </Tooltip>

                <ToggleButtonGroup
                  value={viewMode}
                  exclusive
                  onChange={(_, value) => value && setViewMode(value)}
                  size="small"
                  sx={{
                    backgroundColor: alpha(theme.palette.background.paper, 0.8),
                    borderRadius: 2,
                    border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                    '& .MuiToggleButton-root': {
                      border: 'none',
                      borderRadius: 1.5,
                      px: 2,
                      '&.Mui-selected': {
                        backgroundColor: theme.palette.primary.main,
                        color: theme.palette.primary.contrastText,
                        '&:hover': {
                          backgroundColor: theme.palette.primary.dark,
                        },
                      },
                    },
                  }}
                >
                  <ToggleButton value="grid">
                    <ViewModule />
                  </ToggleButton>
                  <ToggleButton value="list">
                    <ViewList />
                  </ToggleButton>
                </ToggleButtonGroup>
              </Box>
            </Box>
          </Fade>

          {/* Stats Row */}
          {favorites.length > 0 && (
            <Grid container spacing={3} sx={{ mb: 4 }}>
              <Grid item xs={12} sm={4}>
                <StatsCard
                  icon={<BusinessCenter />}
                  value={stats.companies}
                  label="Companies"
                  color="primary"
                  delay={0}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <StatsCard
                  icon={<Public />}
                  value={stats.locations}
                  label="Locations"
                  color="secondary"
                  delay={1}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <StatsCard
                  icon={<Code />}
                  value={stats.topTech}
                  label="Top Technology"
                  color="success"
                  delay={2}
                />
              </Grid>
            </Grid>
          )}

          {/* Search and Sort */}
          <Slide direction="up" in timeout={1000}>
            <Box display="flex" gap={2} alignItems="center" flexWrap="wrap">
              <TextField
                fullWidth
                size="medium"
                placeholder="Search your saved jobs..."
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
                  transition: 'all 0.3s ease',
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

      {/* Main Content with Dynamic Padding */}
      <Container 
        maxWidth="lg" 
        sx={{ 
          mt: 4,
          // Add dynamic padding to prevent content jump when header hides
          paddingTop: !isVisible ? '280px' : '0px',
          transition: 'padding-top 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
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

        {/* Empty State */}
        {favorites.length === 0 ? (
          <Zoom in timeout={800}>
            <Paper
              elevation={0}
              sx={{
                p: 8,
                textAlign: 'center',
                borderRadius: 4,
                background: `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.8)}, ${alpha(theme.palette.background.paper, 0.95)})`,
                backdropFilter: 'blur(10px)',
                border: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
                position: 'relative',
                overflow: 'hidden',
                '&::before': {
                  content: '""',
                  position: 'absolute',
                  top: 0,
                  left: 0,
                  right: 0,
                  bottom: 0,
                  background: `radial-gradient(circle at 50% 50%, ${alpha(theme.palette.primary.main, 0.03)} 0%, transparent 70%)`,
                },
              }}
            >
              <Box sx={{ position: 'relative', zIndex: 1 }}>
                <Zoom in timeout={1000}>
                  <Box mb={4}>
                    <FavoriteBorder 
                      sx={{ 
                        fontSize: 120, 
                        color: alpha(theme.palette.text.secondary, 0.6),
                        filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.1))',
                      }} 
                    />
                  </Box>
                </Zoom>
                <Typography variant="h3" gutterBottom fontWeight={700} sx={{ fontSize: { xs: '2rem', md: '2.5rem' } }}>
                  No saved jobs yet
                </Typography>
                <Typography 
                  variant="h6" 
                  color="text.secondary" 
                  paragraph
                  sx={{ 
                    maxWidth: 500, 
                    mx: 'auto', 
                    mb: 4,
                    lineHeight: 1.6,
                    fontSize: { xs: '1rem', md: '1.1rem' }
                  }}
                >
                  Start exploring amazing opportunities and save the ones that catch your eye.
                  Your saved jobs will appear here for easy access and comparison.
                </Typography>
                <Button
                  variant="contained"
                  size="large"
                  onClick={() => navigate('/jobs')}
                  sx={{
                    px: 4,
                    py: 1.5,
                    fontSize: '1.1rem',
                    fontWeight: 700,
                    borderRadius: 3,
                    textTransform: 'none',
                    background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                    boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.4)}`,
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                      transform: 'translateY(-2px)',
                      boxShadow: `0 8px 25px ${alpha(theme.palette.primary.main, 0.5)}`,
                    },
                  }}
                >
                  Explore Jobs
                </Button>
              </Box>
            </Paper>
          </Zoom>
        ) : filteredAndSortedFavorites.length === 0 ? (
          <Fade in timeout={600}>
            <Paper
              elevation={0}
              sx={{
                p: 6,
                textAlign: 'center',
                borderRadius: 3,
                background: alpha(theme.palette.background.paper, 0.8),
                border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              }}
            >
              <Search sx={{ fontSize: 60, color: theme.palette.text.secondary, mb: 2 }} />
              <Typography variant="h5" gutterBottom fontWeight={600}>
                No jobs match your search
              </Typography>
              <Typography color="text.secondary" sx={{ mb: 3 }}>
                Try adjusting your search terms or clear the search to see all saved jobs
              </Typography>
              <Button
                variant="outlined"
                onClick={() => setSearchQuery('')}
                sx={{ borderRadius: 2, textTransform: 'none', fontWeight: 600 }}
              >
                Clear Search
              </Button>
            </Paper>
          </Fade>
        ) : (
          <Box>
            <Grid container spacing={3}>
              {filteredAndSortedFavorites.map((job, index) => (
                <Grid 
                  item
                  xs={12}
                  sm={6}
                  md={viewMode === 'grid' ? 4 : 12} 
                  key={job._id}
                >
                  <Box
                    sx={{
                      opacity: 0,
                      transform: 'translateY(30px)',
                      animation: `jobCardIn 0.5s cubic-bezier(0.4, 0, 0.2, 1) forwards ${index * 0.08}s`,
                      '@keyframes jobCardIn': {
                        to: {
                          opacity: 1,
                          transform: 'translateY(0)',
                        },
                      },
                    }}
                  >
                    <EnhancedJobCard 
                      job={job} 
                      onDetailsClick={handleDetailsClick} // Updated to use modal handler
                    />
                  </Box>
                </Grid>
              ))}
            </Grid>
          </Box>
        )}

        {/* Tips Section */}
        {favorites.length > 0 && favorites.length < 10 && (
          <Slide direction="up" in timeout={1200}>
            <Box mt={6}>
              <Paper
                elevation={0}
                sx={{
                  p: 4,
                  borderRadius: 3,
                  background: `linear-gradient(135deg, ${alpha(theme.palette.info.main, 0.08)}, ${alpha(theme.palette.info.light, 0.08)})`,
                  border: `1px solid ${alpha(theme.palette.info.main, 0.2)}`,
                  position: 'relative',
                  overflow: 'hidden',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '3px',
                    background: `linear-gradient(90deg, ${theme.palette.info.main}, ${theme.palette.info.light})`,
                  },
                }}
              >
                <Box display="flex" alignItems="flex-start" gap={2}>
                  <Box
                    sx={{
                      p: 1.5,
                      borderRadius: 2,
                      backgroundColor: alpha(theme.palette.info.main, 0.1),
                      border: `1px solid ${alpha(theme.palette.info.main, 0.2)}`,
                    }}
                  >
                    <Insights sx={{ color: theme.palette.info.main, fontSize: 24 }} />
                  </Box>
                  <Box flex={1}>
                    <Typography variant="h6" gutterBottom fontWeight={600} sx={{ color: theme.palette.info.main }}>
                      💡 Pro Tip: Unlock Better Recommendations
                    </Typography>
                    <Typography color="text.secondary" sx={{ lineHeight: 1.6 }}>
                      The more jobs you save, the smarter our AI becomes at understanding your preferences.
                      Try saving at least 10 jobs across different companies and technologies to get the most 
                      personalized recommendations tailored just for you!
                    </Typography>
                  </Box>
                </Box>
              </Paper>
            </Box>
          </Slide>
        )}
      </Container>

      {/* Job Details Modal */}
      <JobDetailsModal
        open={jobDetailsModalOpen}
        onClose={handleCloseJobDetailsModal}
        jobId={selectedJobId}
      />
    </Box>
  );
};

export default FavoritesPage;