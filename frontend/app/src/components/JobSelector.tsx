import React, { useState, useMemo } from 'react';
import { 
  Box, 
  Card, 
  CardContent, 
  Typography, 
  Chip, 
  Button, 
  Grid,
  Avatar,
  Stack,
  CircularProgress,
  Alert,
  styled,
  keyframes,
  useTheme,
  alpha,
  IconButton,
  Tooltip,
  TextField,
  InputAdornment,
} from '@mui/material';
import { 
  Work, 
  LocationOn, 
  TrendingUp,
  Business,
  Psychology,
  Search,
  FilterList,
  Star,
} from '@mui/icons-material';

// Enhanced types
interface InterviewJob {
  id: string;
  title: string;
  company_name: string;
  technologies: string[];
  experience_level: string;
  location: string;
  description_preview: string;
}

interface JobSelectorProps {
  jobs: InterviewJob[];
  onJobSelect: (job: InterviewJob) => void;
  loading?: boolean;
  error?: string;
  userTechnologies?: string[]; // For highlighting matching technologies
  showSearch?: boolean;
  title?: string;
  subtitle?: string;
}

// Enhanced animations
const fadeInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const pulseGlow = keyframes`
  0%, 100% {
    box-shadow: 0 4px 20px rgba(25, 118, 210, 0.15);
  }
  50% {
    box-shadow: 0 8px 30px rgba(25, 118, 210, 0.25);
  }
`;

const shimmer = keyframes`
  0% {
    background-position: -200% 0;
  }
  100% {
    background-position: 200% 0;
  }
`;

const techIcons: { [key: string]: string } = {
  'React': '⚛️',
  'Vue': '💚',
  'Angular': '🅰️',
  'Node.js': '🟢',
  'Python': '🐍',
  'Java': '☕',
  'TypeScript': '🔷',
  'JavaScript': '🟨',
  'AWS': '☁️',
  'Docker': '🐳',
  'PostgreSQL': '🐘',
  'MongoDB': '🍃',
  'MySQL': '🐬',
  'Django': '🎸',
  'Flask': '🍶',
  'Express': '🚀',
  'Next.js': '▲',
  'Redux': '🔄',
  'GraphQL': '📊',
};

// Styled Components
const JobCard = styled(Card)(({ theme }) => ({
  height: '100%',
  cursor: 'pointer',
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  border: `2px solid transparent`,
  background: `linear-gradient(135deg, 
    ${alpha(theme.palette.background.paper, 0.9)} 0%, 
    ${alpha(theme.palette.background.paper, 0.7)} 100%)`,
  backdropFilter: 'blur(10px)',
  position: 'relative',
  overflow: 'hidden',
  '&:hover': {
    transform: 'translateY(-8px) scale(1.02)',
    borderColor: theme.palette.primary.main,
    boxShadow: `0 12px 30px ${alpha(theme.palette.primary.main, 0.2)}`,
    '& .job-card-shimmer': {
      animation: `${shimmer} 1.5s infinite`,
    },
    '& .company-avatar': {
      transform: 'scale(1.1) rotate(5deg)',
    },
  },
  '&:active': {
    transform: 'translateY(-6px) scale(1.01)',
  }
}));

const TechChip = styled(Chip)<{ isUserTech?: boolean }>(({ theme, isUserTech }) => ({
  fontSize: '11px',
  height: '22px',
  fontWeight: 600,
  backgroundColor: isUserTech 
    ? alpha(theme.palette.primary.main, 0.15)
    : alpha(theme.palette.secondary.main, 0.1),
  color: isUserTech ? theme.palette.primary.main : theme.palette.text.primary,
  border: isUserTech 
    ? `1px solid ${alpha(theme.palette.primary.main, 0.4)}` 
    : `1px solid ${alpha(theme.palette.secondary.main, 0.3)}`,
  transition: 'all 0.2s ease',
  '&:hover': {
    backgroundColor: isUserTech 
      ? alpha(theme.palette.primary.main, 0.2)
      : alpha(theme.palette.secondary.main, 0.15),
    transform: 'translateY(-1px)',
  }
}));

const JobSelector: React.FC<JobSelectorProps> = ({ 
  jobs, 
  onJobSelect, 
  loading = false, 
  error,
  userTechnologies = [],
  showSearch = true,
  title = "Choose a Job to Practice",
  subtitle = "Select one of your saved jobs to start interview preparation"
}) => {
  const theme = useTheme();
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [experienceFilter, setExperienceFilter] = useState<string>('');

  // Filter and search jobs
  const filteredJobs = useMemo(() => {
    return jobs.filter(job => {
      const matchesSearch = !searchTerm || 
        job.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.company_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        job.technologies.some(tech => tech.toLowerCase().includes(searchTerm.toLowerCase()));
      
      const matchesExperience = !experienceFilter || 
        job.experience_level.toLowerCase() === experienceFilter.toLowerCase();
      
      return matchesSearch && matchesExperience;
    });
  }, [jobs, searchTerm, experienceFilter]);

  // Calculate technology match percentage
  const calculateMatch = (jobTechs: string[]) => {
    if (!userTechnologies.length || !jobTechs.length) return 0;
    
    const userTechSet = new Set(userTechnologies.map(tech => tech.toLowerCase()));
    const matches = jobTechs.filter(tech => userTechSet.has(tech.toLowerCase())).length;
    return Math.round((matches / jobTechs.length) * 100);
  };

  const handleJobClick = (job: InterviewJob) => {
    setSelectedJobId(job.id);
    // Add small delay for visual feedback
    setTimeout(() => {
      onJobSelect(job);
    }, 300);
  };

  const getCompanyInitials = (companyName: string) => {
    return companyName
      .split(' ')
      .map(word => word.charAt(0))
      .join('')
      .toUpperCase()
      .slice(0, 2);
  };

  const getExperienceColor = (level: string): 'success' | 'warning' | 'error' | 'info' => {
    switch (level.toLowerCase()) {
      case 'junior': case 'entry': return 'success';
      case 'mid': case 'middle': case 'intermediate': return 'warning';
      case 'senior': case 'lead': return 'error';
      default: return 'info';
    }
  };

  const getExperienceLevels = () => {
    const levels = Array.from(new Set(jobs.map(job => job.experience_level)));
    return levels;
  };

  if (loading) {
    return (
      <Box display="flex" flexDirection="column" alignItems="center" py={8}>
        <CircularProgress size={56} thickness={4} />
        <Typography variant="h6" sx={{ mt: 3, color: 'text.secondary' }}>
          Loading your saved jobs...
        </Typography>
        <Typography variant="body2" sx={{ mt: 1, color: 'text.secondary' }}>
          Preparing interview practice sessions
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Alert 
        severity="error" 
        sx={{ 
          my: 3, 
          borderRadius: 2,
          '& .MuiAlert-message': { fontSize: '1rem' }
        }}
      >
        {error}
      </Alert>
    );
  }

  if (jobs.length === 0) {
    return (
      <Box textAlign="center" py={8}>
        <Psychology sx={{ fontSize: 80, color: 'text.secondary', mb: 3 }} />
        <Typography variant="h5" fontWeight={700} gutterBottom>
          No Saved Jobs Found
        </Typography>
        <Typography variant="body1" color="text.secondary" mb={4} sx={{ maxWidth: 400, mx: 'auto' }}>
          Save some jobs first to unlock AI-powered interview practice! 
          We'll help you prepare for real job interviews.
        </Typography>
        <Button 
          variant="contained" 
          size="large"
          startIcon={<Work />}
          sx={{
            borderRadius: 3,
            px: 4,
            py: 1.5,
            fontWeight: 600,
          }}
        >
          Browse Jobs
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      {/* Header */}
      <Box mb={4} textAlign="center">
        <Typography 
          variant="h4" 
          fontWeight={800} 
          gutterBottom
          sx={{
            background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
            backgroundClip: 'text',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
          }}
        >
          {title}
        </Typography>
        <Typography variant="body1" color="text.secondary" sx={{ maxWidth: 600, mx: 'auto' }}>
          {subtitle}
        </Typography>
      </Box>

      {/* Search and Filters */}
      {showSearch && jobs.length > 3 && (
        <Box mb={4}>
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={8}>
              <TextField
                fullWidth
                placeholder="Search by job title, company, or technology..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <Search color="action" />
                    </InputAdornment>
                  ),
                }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 3,
                    backgroundColor: alpha(theme.palette.background.paper, 0.8),
                  }
                }}
              />
            </Grid>
            <Grid item xs={12} md={4}>
              <TextField
                select
                fullWidth
                label="Experience Level"
                value={experienceFilter}
                onChange={(e) => setExperienceFilter(e.target.value)}
                SelectProps={{ native: true }}
                sx={{
                  '& .MuiOutlinedInput-root': {
                    borderRadius: 3,
                    backgroundColor: alpha(theme.palette.background.paper, 0.8),
                  }
                }}
              >
                <option value="">All Levels</option>
                {getExperienceLevels().map(level => (
                  <option key={level} value={level}>{level}</option>
                ))}
              </TextField>
            </Grid>
          </Grid>
        </Box>
      )}

      {/* Results info */}
      {showSearch && (searchTerm || experienceFilter) && (
        <Box mb={3}>
          <Typography variant="body2" color="text.secondary">
            Showing {filteredJobs.length} of {jobs.length} jobs
            {searchTerm && ` matching "${searchTerm}"`}
            {experienceFilter && ` for ${experienceFilter} level`}
          </Typography>
        </Box>
      )}

      {/* Job Cards */}
      {filteredJobs.length === 0 ? (
        <Box textAlign="center" py={6}>
          <Search sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
          <Typography variant="h6" gutterBottom>
            No jobs match your search
          </Typography>
          <Typography variant="body2" color="text.secondary" mb={3}>
            Try adjusting your search terms or filters
          </Typography>
          <Button 
            variant="outlined" 
            onClick={() => {
              setSearchTerm('');
              setExperienceFilter('');
            }}
          >
            Clear Filters
          </Button>
        </Box>
      ) : (
        <Grid container spacing={3}>
          {filteredJobs.map((job, index) => {
            const matchPercentage = calculateMatch(job.technologies);
            
            return (
              <Grid item xs={12} sm={6} lg={4} key={job.id}>
                <JobCard
                  onClick={() => handleJobClick(job)}
                  sx={{
                    animation: `${fadeInUp} 0.5s ease-out ${index * 0.1}s both`,
                    opacity: selectedJobId === job.id ? 0.7 : 1,
                    transform: selectedJobId === job.id ? 'scale(0.98)' : 'scale(1)',
                  }}
                >
                  {/* Shimmer effect */}
                  <Box
                    className="job-card-shimmer"
                    sx={{
                      position: 'absolute',
                      top: 0,
                      left: 0,
                      right: 0,
                      bottom: 0,
                      background: `linear-gradient(90deg, transparent, ${alpha(theme.palette.primary.main, 0.1)}, transparent)`,
                      backgroundSize: '200% 100%',
                      pointerEvents: 'none',
                    }}
                  />

                  <CardContent sx={{ p: 3, position: 'relative', zIndex: 1 }}>
                    {/* Header with Company Avatar and Match */}
                    <Box display="flex" alignItems="flex-start" gap={2} mb={2}>
                      <Avatar
                        className="company-avatar"
                        sx={{
                          width: 52,
                          height: 52,
                          background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                          fontSize: '1.1rem',
                          fontWeight: 700,
                          transition: 'all 0.3s ease',
                          boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`,
                        }}
                      >
                        {getCompanyInitials(job.company_name)}
                      </Avatar>
                      
                      <Box flex={1} minWidth={0}>
                        <Typography 
                          variant="h6" 
                          fontWeight={700} 
                          gutterBottom
                          sx={{
                            overflow: 'hidden',
                            textOverflow: 'ellipsis',
                            display: '-webkit-box',
                            WebkitLineClamp: 2,
                            WebkitBoxOrient: 'vertical',
                          }}
                        >
                          {job.title}
                        </Typography>
                        <Box display="flex" alignItems="center" gap={0.5} mb={0.5}>
                          <Business sx={{ fontSize: 14, color: 'text.secondary' }} />
                          <Typography variant="body2" color="text.secondary" noWrap>
                            {job.company_name}
                          </Typography>
                        </Box>
                        <Box display="flex" alignItems="center" gap={0.5}>
                          <LocationOn sx={{ fontSize: 14, color: 'text.secondary' }} />
                          <Typography variant="body2" color="text.secondary" noWrap>
                            {job.location}
                          </Typography>
                        </Box>
                      </Box>

                      {/* Match percentage */}
                      {matchPercentage > 0 && (
                        <Tooltip title="Technology match with your skills">
                          <Chip
                            icon={<Star sx={{ fontSize: 14 }} />}
                            label={`${matchPercentage}%`}
                            size="small"
                            sx={{
                              background: alpha(theme.palette.success.main, 0.1),
                              border: `1px solid ${alpha(theme.palette.success.main, 0.3)}`,
                              color: theme.palette.success.main,
                              fontWeight: 600,
                            }}
                          />
                        </Tooltip>
                      )}
                    </Box>

                    {/* Experience Level Badge */}
                    <Box mb={2}>
                      <Chip
                        icon={<TrendingUp sx={{ fontSize: 14 }} />}
                        label={job.experience_level}
                        color={getExperienceColor(job.experience_level)}
                        variant="outlined"
                        size="small"
                        sx={{ fontWeight: 600 }}
                      />
                    </Box>

                    {/* Technologies */}
                    <Box mb={2}>
                      <Typography variant="caption" color="text.secondary" gutterBottom display="block" fontWeight={600}>
                        Technologies:
                      </Typography>
                      <Stack direction="row" spacing={0.5} flexWrap="wrap" sx={{ gap: 0.5 }}>
                        {job.technologies.slice(0, 5).map((tech) => {
                          const isUserTech = userTechnologies.some(userTech => 
                            userTech.toLowerCase() === tech.toLowerCase()
                          );
                          
                          return (
                            <TechChip 
                              key={tech} 
                              label={
                                <Box display="flex" alignItems="center" gap={0.5}>
                                  <span style={{ fontSize: 12 }}>
                                    {techIcons[tech] || '💻'}
                                  </span>
                                  {tech}
                                </Box>
                              }
                              size="small" 
                              isUserTech={isUserTech}
                            />
                          );
                        })}
                        {job.technologies.length > 5 && (
                          <Chip
                            label={`+${job.technologies.length - 5}`}
                            size="small"
                            sx={{ 
                              fontSize: '11px', 
                              height: '22px',
                              fontWeight: 600,
                              backgroundColor: alpha(theme.palette.grey[500], 0.1),
                            }}
                          />
                        )}
                      </Stack>
                    </Box>

                    {/* Description Preview */}
                    <Typography 
                      variant="body2" 
                      color="text.secondary" 
                      sx={{ 
                        mb: 3, 
                        lineHeight: 1.5,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        display: '-webkit-box',
                        WebkitLineClamp: 3,
                        WebkitBoxOrient: 'vertical',
                      }}
                    >
                      {job.description_preview}
                    </Typography>

                    {/* Action Button */}
                    <Button
                      variant="contained"
                      fullWidth
                      startIcon={<Psychology />}
                      sx={{
                        borderRadius: 2,
                        textTransform: 'none',
                        fontWeight: 600,
                        py: 1.5,
                        background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                        transition: 'all 0.2s ease',
                        '&:hover': {
                          transform: 'translateY(-1px)',
                          boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.4)}`,
                        },
                        '&:disabled': {
                          background: alpha(theme.palette.action.disabled, 0.3),
                        }
                      }}
                      disabled={selectedJobId === job.id}
                    >
                      {selectedJobId === job.id ? (
                        <Box display="flex" alignItems="center" gap={1}>
                          <CircularProgress size={16} color="inherit" />
                          Starting Practice...
                        </Box>
                      ) : (
                        'Start Interview Practice'
                      )}
                    </Button>
                  </CardContent>
                </JobCard>
              </Grid>
            );
          })}
        </Grid>
      )}
    </Box>
  );
};

export default JobSelector;