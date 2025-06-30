import React, { useState } from 'react';
import {
  Container,
  Typography,
  CircularProgress,
  Alert,
  Paper,
  Box,
  Card,
  CardContent,
  useTheme,
  alpha,
  Button,
  Stack,
  Chip,
  Avatar,
  Fab,
  Tooltip,
  Fade,
  Slide,
  Zoom,
} from '@mui/material';
import Grid from '@mui/material/Grid';
import {
  Bookmark,
  Work,
  TrendingUp,
  Schedule,
  ChevronRight,
  LocationOn,
  Psychology,
  BookmarkBorder,
  WorkOutline,
  TrendingUpOutlined,
  ScheduleOutlined,
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useDashboard } from '../hooks/useDashboard';
import { formatTimeAgo } from '../utils/dateUtils';
import { Job } from '../utils/jobUtils';
import DashboardWelcome from '../components/DashboardWelcome';
import InterviewModal from '../components/InterviewModal';
import JobDetailsModal from '../components/JobDetailsModal';
import { useInterview } from '../hooks/useInterview';

interface StatsCardProps {
  title: string;
  value: number;
  icon: React.ElementType;
  color?: 'primary' | 'secondary' | 'success' | 'warning';
  delay?: number;
}

const StatsCard: React.FC<StatsCardProps> = ({ 
  title, 
  value, 
  icon: Icon, 
  color = 'primary',
  delay = 0 
}) => {
  const theme = useTheme();
  
  const gradientColors = {
    primary: `linear-gradient(135deg, ${theme.palette.primary.main}15, ${theme.palette.primary.main}08)`,
    secondary: `linear-gradient(135deg, ${theme.palette.secondary.main}15, ${theme.palette.secondary.main}08)`,
    success: `linear-gradient(135deg, ${theme.palette.success.main}15, ${theme.palette.success.main}08)`,
    warning: `linear-gradient(135deg, ${theme.palette.warning.main}15, ${theme.palette.warning.main}08)`,
  };

  
  return (
    <Slide direction="up" in timeout={600 + delay * 100}>
      <Card 
        elevation={0}
        sx={{ 
          background: gradientColors[color],
          border: `1px solid ${alpha(theme.palette[color].main, 0.12)}`,
          borderRadius: 3,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          position: 'relative',
          overflow: 'hidden',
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
        <CardContent sx={{ p: 3 }}>
          <Box display="flex" alignItems="center" justifyContent="space-between">
            <Box>
              <Typography 
                variant="h3" 
                fontWeight={800} 
                color={`${color}.main`}
                sx={{ 
                  fontSize: { xs: '2rem', md: '2.5rem' },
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
                {title}
              </Typography>
            </Box>
            <Box sx={{ 
              p: 2, 
              borderRadius: 2.5, 
              background: `linear-gradient(135deg, ${alpha(theme.palette[color].main, 0.1)}, ${alpha(theme.palette[color].main, 0.05)})`,
              backdropFilter: 'blur(10px)',
              border: `1px solid ${alpha(theme.palette[color].main, 0.1)}`,
              transition: 'all 0.3s ease',
            }}>
              <Icon 
                sx={{ 
                  color: theme.palette[color].main,
                  fontSize: 28,
                  filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))'
                }} 
              />
            </Box>
          </Box>
        </CardContent>
      </Card>
    </Slide>
  );
};

interface JobCardProps {
  job: Job;
  onDetailsClick: (id: string) => void;
  delay?: number;
}

const JobCard: React.FC<JobCardProps> = ({ job, onDetailsClick, delay = 0 }) => {
  const theme = useTheme();
  
  return (
    <Fade in timeout={600 + delay * 100}>
      <Card 
        elevation={0}
        sx={{ 
          background: `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.8)}, ${alpha(theme.palette.background.paper, 0.95)})`,
          border: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
          borderRadius: 3,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          backdropFilter: 'blur(10px)',
          position: 'relative',
          overflow: 'hidden',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: `0 8px 32px ${alpha(theme.palette.primary.main, 0.12)}`,
            border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
            '& .job-card-button': {
              transform: 'translateX(4px)',
            }
          },
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: '2px',
            background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
            borderRadius: '3px 3px 0 0',
          }
        }}
      >
        <CardContent sx={{ p: 3 }}>
          <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2.5}>
            <Box display="flex" alignItems="center" gap={2}>
              <Avatar 
                sx={{ 
                  width: 48, 
                  height: 48,
                  background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                  fontSize: '18px',
                  fontWeight: 600,
                  boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`,
                }}
              >
                {job.company_name.charAt(0).toUpperCase()}
              </Avatar>
              <Box>
                <Typography 
                  variant="h6" 
                  fontWeight={600}
                  sx={{ 
                    fontSize: '1.1rem',
                    color: theme.palette.text.primary,
                    mb: 0.5
                  }}
                >
                  {job.title}
                </Typography>
                <Typography 
                  variant="body2" 
                  color="text.secondary"
                  fontWeight={500}
                  sx={{ mb: 0.5 }}
                >
                  {job.company_name}
                </Typography>
                <Typography 
                  variant="caption" 
                  color="text.secondary" 
                  display="flex" 
                  alignItems="center" 
                  gap={0.5}
                  sx={{ fontWeight: 500 }}
                >
                  <LocationOn sx={{ fontSize: 14, color: theme.palette.primary.main }} />
                  {job.location}
                </Typography>
              </Box>
            </Box>
          </Box>
          
          <Stack direction="row" spacing={1} mb={3} flexWrap="wrap" useFlexGap>
            {job.technologies.slice(0, 3).map((tech, index) => (
              <Chip 
                key={index} 
                label={tech} 
                size="small" 
                variant="outlined"
                sx={{ 
                  fontSize: '0.75rem', 
                  height: 28,
                  fontWeight: 500,
                  borderColor: alpha(theme.palette.primary.main, 0.3),
                  color: theme.palette.primary.main,
                  backgroundColor: alpha(theme.palette.primary.main, 0.05),
                  '&:hover': {
                    backgroundColor: alpha(theme.palette.primary.main, 0.1),
                    borderColor: theme.palette.primary.main,
                  }
                }}
              />
            ))}
          </Stack>
          
          <Button 
            variant="outlined" 
            size="medium"
            className="job-card-button"
            onClick={() => onDetailsClick(job._id)}
            sx={{ 
              borderRadius: 2,
              fontWeight: 600,
              textTransform: 'none',
              px: 3,
              py: 1,
              transition: 'all 0.3s ease',
              border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`,
              color: theme.palette.primary.main,
              '&:hover': {
                backgroundColor: theme.palette.primary.main,
                color: theme.palette.primary.contrastText,
                boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.3)}`,
              }
            }}
          >
            View Details
          </Button>
        </CardContent>
      </Card>
    </Fade>
  );
};

interface SmallJobCardProps {
  job: Job;
  onDetailsClick: (id: string) => void;
  delay?: number;
}

const SmallJobCard: React.FC<SmallJobCardProps> = ({ job, onDetailsClick, delay = 0 }) => {
  const theme = useTheme();
  
  return (
    <Slide direction="left" in timeout={600 + delay * 100}>
      <Card 
        elevation={0}
        sx={{ 
          background: `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.8)}, ${alpha(theme.palette.background.paper, 0.95)})`,
          border: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
          borderRadius: 2.5,
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          cursor: 'pointer',
          position: 'relative',
          overflow: 'hidden',
          '&:hover': {
            transform: 'translateX(4px)',
            boxShadow: `0 6px 24px ${alpha(theme.palette.primary.main, 0.12)}`,
            border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
          },
          '&::before': {
            content: '""',
            position: 'absolute',
            left: 0,
            top: 0,
            bottom: 0,
            width: '3px',
            background: `linear-gradient(180deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
            borderRadius: '0 3px 3px 0',
          }
        }}
        onClick={() => onDetailsClick(job._id)}
      >
        <CardContent sx={{ p: 2.5 }}>
          <Box display="flex" alignItems="center" gap={2} mb={1.5}>
            <Avatar 
              sx={{ 
                width: 36, 
                height: 36,
                background: `linear-gradient(135deg, ${theme.palette.secondary.main}, ${theme.palette.secondary.dark})`,
                fontSize: '14px',
                fontWeight: 600,
                boxShadow: `0 3px 8px ${alpha(theme.palette.secondary.main, 0.3)}`,
              }}
            >
              {job.company_name.charAt(0).toUpperCase()}
            </Avatar>
            <Box flex={1} minWidth={0}>
              <Typography 
                variant="body2" 
                fontWeight={600} 
                noWrap
                sx={{ 
                  fontSize: '0.9rem',
                  color: theme.palette.text.primary,
                  mb: 0.25
                }}
              >
                {job.title}
              </Typography>
              <Typography 
                variant="caption" 
                color="text.secondary" 
                noWrap
                sx={{ fontWeight: 500 }}
              >
                {job.company_name}
              </Typography>
            </Box>
          </Box>
          
          <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
            {job.technologies.slice(0, 2).map((tech, index) => (
              <Chip 
                key={index} 
                label={tech} 
                size="small" 
                variant="outlined"
                sx={{ 
                  fontSize: '0.7rem', 
                  height: 22,
                  fontWeight: 500,
                  borderColor: alpha(theme.palette.secondary.main, 0.3),
                  color: theme.palette.secondary.main,
                  backgroundColor: alpha(theme.palette.secondary.main, 0.05),
                }}
              />
            ))}
          </Stack>
        </CardContent>
      </Card>
    </Slide>
  );
};

interface CircularProgressWithLabelProps {
  value: number;
  total: number;
  label: string;
}

const CircularProgressWithLabel: React.FC<CircularProgressWithLabelProps> = ({ 
  value, 
  total, 
  label 
}) => {
  const theme = useTheme();
  const percentage = Math.min((value / total) * 100, 100);
  
  return (
    <Box position="relative" display="inline-flex" flexDirection="column" alignItems="center">
      <Box position="relative">
        <CircularProgress
          variant="determinate"
          value={100}
          size={140}
          thickness={3}
          sx={{
            color: alpha(theme.palette.primary.main, 0.1),
            position: 'absolute',
          }}
        />
        <CircularProgress
          variant="determinate"
          value={percentage}
          size={140}
          thickness={3}
          sx={{
            color: theme.palette.primary.main,
            filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))',
            '& .MuiCircularProgress-circle': {
              strokeLinecap: 'round',
            },
          }}
        />
      </Box>
      <Box
        sx={{
          top: 0,
          left: 0,
          bottom: 0,
          right: 0,
          position: 'absolute',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          flexDirection: 'column'
        }}
      >
        <Typography 
          variant="h4" 
          component="div" 
          color="primary" 
          fontWeight={800}
          sx={{ fontSize: '1.8rem', lineHeight: 1 }}
        >
          {value}
        </Typography>
        <Typography 
          variant="caption" 
          color="text.secondary"
          fontWeight={500}
          sx={{ fontSize: '0.75rem', mt: 0.5 }}
        >
          {label}
        </Typography>
      </Box>
    </Box>
  );
};

const DashboardPage: React.FC = () => {
  const navigate = useNavigate();
  const {
    user,
    stats,
    savedJobs,
    newJobs,
    recommendedJobs,
    recentActivity,
    loading,
    error
  } = useDashboard();

  const [interviewModalOpen, setInterviewModalOpen] = useState(false);
  const {
    jobs: interviewJobs,
    loading: interviewLoading,
    error: interviewError,
    startInterview,
    sendMessage,
    clearError: clearInterviewError,
  } = useInterview();

const [selectedJobId, setSelectedJobId] = useState<string | null>(null);
const [jobDetailsModalOpen, setJobDetailsModalOpen] = useState(false);

const handleDetailsClick = (id: string) => {
  setSelectedJobId(id);
  setJobDetailsModalOpen(true);
};

const handleCloseJobDetailsModal = () => {
  setJobDetailsModalOpen(false);
  setSelectedJobId(null);
};

<JobDetailsModal
  open={jobDetailsModalOpen}
  onClose={handleCloseJobDetailsModal}
  jobId={selectedJobId}
/>

  const handleOpenInterviewModal = () => {
    setInterviewModalOpen(true);
    clearInterviewError();
  };

  const handleCloseInterviewModal = () => {
    setInterviewModalOpen(false);
  };

  const handleStartInterview = async (jobId: string): Promise<string> => {
    return await startInterview(jobId);
  };

  const handleSendMessage = async (jobId: string, message: string): Promise<string> => {
    return await sendMessage(jobId, message);
  };

  const calculateProfileCompletion = (user: { username?: string; email?: string; full_name?: string } | null | undefined): number => {
    if (!user) return 0;
    let completion = 0;
    const fields = ['username', 'email', 'full_name'] as const;
    
    fields.forEach(field => {
      const value = user[field];
      if (value && value.trim() !== '') {
        completion += (100 / fields.length);
      }
    });
 
 return Math.round(completion);
};

  if (loading) {
    return (
      <Container 
        maxWidth="xl" 
        sx={{ 
          mt: 4, 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          minHeight: '60vh' 
        }}
      >
        <Zoom in>
          <Box textAlign="center">
            <CircularProgress size={80} thickness={4} />
            <Typography variant="h6" color="text.secondary" sx={{ mt: 2, fontWeight: 500 }}>
              Loading your dashboard...
            </Typography>
          </Box>
        </Zoom>
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 6 }}>
      {error && (
        <Slide direction="down" in>
          <Alert 
            severity="warning" 
            sx={{ 
              mb: 3, 
              borderRadius: 2,
              '& .MuiAlert-icon': { 
                fontSize: '1.5rem' 
              }
            }}
          >
            {error}
          </Alert>
        </Slide>
      )}

      <DashboardWelcome
        username={user?.username || user?.full_name || 'User'}
        userStats={{
          savedJobsCount: stats?.savedJobsCount || 0,
          applicationsSent: stats?.applicationsCount || 0,
          profileCompletion: calculateProfileCompletion(user),
          streakDays: stats?.thisWeekCount || 1,
        }}
        onStartInterview={handleOpenInterviewModal}
        onExploreJobs={() => navigate('/jobs')}
        onViewProfile={() => navigate('/profile')}
        isNewUser={!stats?.savedJobsCount && !stats?.applicationsCount}
      />

      <Grid container spacing={3} sx={{ mb: 5 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatsCard 
            title="Saved Jobs" 
            value={stats?.savedJobsCount || 0} 
            icon={BookmarkBorder}
            color="primary"
            delay={0}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatsCard 
            title="New Jobs" 
            value={stats?.newJobsCount || 0} 
            icon={WorkOutline}
            color="secondary"
            delay={1}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatsCard 
            title="Applications" 
            value={stats?.applicationsCount || 0} 
            icon={TrendingUpOutlined}
            color="success"
            delay={2}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatsCard 
            title="This Week" 
            value={stats?.thisWeekCount || 0} 
            icon={ScheduleOutlined}
            color="warning"
            delay={3}
          />
        </Grid>
      </Grid>

      <Grid container spacing={4}>
        <Grid item xs={12} lg={8}>
          <Fade in timeout={800}>
            <Box mb={4}>
              <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                <Typography 
                  variant="h5" 
                  fontWeight={700}
                  sx={{ 
                    fontSize: { xs: '1.25rem', md: '1.5rem' },
                    color: useTheme().palette.text.primary
                  }}
                >
                  Your Saved Jobs
                </Typography>
                <Button 
                  endIcon={<ChevronRight />}
                  onClick={() => navigate('/favorites')}
                  sx={{ 
                    textTransform: 'none',
                    fontWeight: 600,
                    borderRadius: 2,
                    px: 2,
                    transition: 'all 0.3s ease',
                    '&:hover': {
                      backgroundColor: alpha(useTheme().palette.primary.main, 0.1),
                    }
                  }}
                >
                  View All
                </Button>
              </Box>
              
              {savedJobs.length > 0 ? (
                <Grid container spacing={3}>
                  {savedJobs.map((job, index) => (
                    <Grid item xs={12} key={job._id}>
                      <JobCard job={job} onDetailsClick={handleDetailsClick} delay={index} />
                    </Grid>
                  ))}
                </Grid>
              ) : (
                <Fade in timeout={1000}>
                  <Paper 
                    elevation={0}
                    sx={{ 
                      p: 5, 
                      textAlign: 'center',
                      borderRadius: 3,
                      background: `linear-gradient(135deg, ${alpha(useTheme().palette.background.paper, 0.8)}, ${alpha(useTheme().palette.background.paper, 0.95)})`,
                      border: `1px solid ${alpha(useTheme().palette.divider, 0.08)}`,
                    }}
                  >
                    <Box sx={{ mb: 3 }}>
                      <Bookmark sx={{ fontSize: 48, color: useTheme().palette.primary.main, opacity: 0.7 }} />
                    </Box>
                    <Typography variant="h6" color="text.secondary" gutterBottom fontWeight={600}>
                      No saved jobs yet
                    </Typography>
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 3, maxWidth: 400, mx: 'auto' }}>
                      Start exploring amazing job opportunities and save your favorites to see them here!
                    </Typography>
                    <Button 
                      variant="contained" 
                      size="large"
                      sx={{ 
                        mt: 2, 
                        borderRadius: 2,
                        px: 4,
                        py: 1.5,
                        fontWeight: 600,
                        textTransform: 'none',
                        boxShadow: `0 4px 12px ${alpha(useTheme().palette.primary.main, 0.3)}`,
                      }} 
                      onClick={() => navigate('/jobs')}
                    >
                      Explore Jobs
                    </Button>
                  </Paper>
                </Fade>
              )}
            </Box>
          </Fade>

          <Grid container spacing={4}>
            <Grid item xs={12} md={6}>
              <Slide direction="up" in timeout={1000}>
                <Card 
                  elevation={0}
                  sx={{
                    borderRadius: 3,
                    background: `linear-gradient(135deg, ${alpha(useTheme().palette.background.paper, 0.8)}, ${alpha(useTheme().palette.background.paper, 0.95)})`,
                    border: `1px solid ${alpha(useTheme().palette.divider, 0.08)}`,
                    backdropFilter: 'blur(10px)',
                  }}
                >
                  <CardContent sx={{ p: 4 }}>
                    <Typography variant="h6" fontWeight={700} mb={4}>
                      Your Progress
                    </Typography>
                    <Box display="flex" justifyContent="center" mb={4}>
                      <CircularProgressWithLabel 
                        value={stats?.applicationsCount || 0} 
                        total={50}
                        label="Applied"
                      />
                    </Box>
                    <Box textAlign="center">
                      <Typography variant="h6" fontWeight={600} mb={1}>
                        Applications Sent
                      </Typography>
                      <Typography 
                        variant="h3" 
                        color="primary" 
                        fontWeight={800}
                        sx={{ fontSize: '2rem', mb: 1 }}
                      >
                        {stats?.applicationsCount || 0}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" mb={3}>
                        {Math.round(((stats?.applicationsCount || 0) / 50) * 100)}% of monthly goal
                      </Typography>
                      
                      <Stack direction="row" justifyContent="center" spacing={4}>
                        <Box textAlign="center">
                          <Typography variant="h5" color="secondary.main" fontWeight={700}>
                            {stats?.savedJobsCount || 0}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" fontWeight={500}>
                            Saved
                          </Typography>
                        </Box>
                        <Box textAlign="center">
                          <Typography variant="h5" color="success.main" fontWeight={700}>
                            {stats?.thisWeekCount || 0}
                          </Typography>
                          <Typography variant="caption" color="text.secondary" fontWeight={500}>
                            This Week
                          </Typography>
                        </Box>
                      </Stack>
                    </Box>
                  </CardContent>
                </Card>
              </Slide>
            </Grid>
            
            <Grid item xs={12} md={6}>
              <Slide direction="up" in timeout={1200}>
                <Card 
                  elevation={0}
                  sx={{
                    borderRadius: 3,
                    background: `linear-gradient(135deg, ${alpha(useTheme().palette.background.paper, 0.8)}, ${alpha(useTheme().palette.background.paper, 0.95)})`,
                    border: `1px solid ${alpha(useTheme().palette.divider, 0.08)}`,
                    backdropFilter: 'blur(10px)',
                  }}
                >
                  <CardContent sx={{ p: 3 }}>
                    <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                      <Typography variant="h6" fontWeight={700}>
                        Latest Opportunities
                      </Typography>
                      <Button 
                        endIcon={<ChevronRight />}
                        onClick={() => navigate('/jobs')}
                        sx={{ 
                          textTransform: 'none',
                          fontWeight: 600,
                          borderRadius: 2,
                        }}
                      >
                        View All
                      </Button>
                    </Box>
                    
                    {newJobs.length > 0 ? (
                      <Stack spacing={2}>
                        {newJobs.map((job, index) => (
                          <Fade in timeout={800 + index * 100} key={job._id}>
                            <Box 
                              display="flex" 
                              justifyContent="space-between" 
                              alignItems="center"
                              sx={{
                                p: 2.5,
                                borderRadius: 2.5,
                                border: `1px solid ${alpha(useTheme().palette.divider, 0.08)}`,
                                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                                cursor: 'pointer',
                                background: alpha(useTheme().palette.background.paper, 0.5),
                                '&:hover': {
                                  backgroundColor: alpha(useTheme().palette.primary.main, 0.05),
                                  borderColor: alpha(useTheme().palette.primary.main, 0.2),
                                  transform: 'translateX(4px)',
                                }
                              }}
                              onClick={() => handleDetailsClick(job._id)}
                            >
                              <Box flex={1}>
                                <Typography variant="body1" fontWeight={600} mb={0.5}>
                                  {job.title}
                                </Typography>
                                <Typography variant="body2" color="text.secondary" mb={1}>
                                  {job.company_name}
                                </Typography>
                                <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                                  {job.technologies.slice(0, 2).map((tech, techIndex) => (
                                    <Chip 
                                      key={techIndex} 
                                      label={tech} 
                                      size="small" 
                                      variant="outlined"
                                      sx={{ 
                                        fontSize: '0.7rem', 
                                        height: 22,
                                        fontWeight: 500,
                                      }}
                                    />
                                  ))}
                                </Stack>
                              </Box>
                              <Typography variant="caption" color="text.secondary" fontWeight={500}>
                                {formatTimeAgo(job.created_at)}
                              </Typography>
                            </Box>
                          </Fade>
                        ))}
                      </Stack>
                    ) : (
                      <Box textAlign="center" py={4}>
                        <Work sx={{ fontSize: 40, color: useTheme().palette.primary.main, opacity: 0.7, mb: 2 }} />
                        <Typography variant="body2" color="text.secondary" fontWeight={500}>
                          No new jobs available right now
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Check back soon for fresh opportunities!
                        </Typography>
                      </Box>
                    )}
                  </CardContent>
                </Card>
              </Slide>
            </Grid>
          </Grid>
        </Grid>

        <Grid item xs={12} lg={4}>
          <Stack spacing={3}>
            <Slide direction="left" in timeout={1000}>
              <Box>
                <Typography 
                  variant="h5" 
                  fontWeight={700} 
                  mb={3}
                  sx={{ 
                    fontSize: { xs: '1.25rem', md: '1.5rem' },
                    color: useTheme().palette.text.primary
                  }}
                >
                  Recommended for You
                </Typography>
                
                {recommendedJobs.length > 0 ? (
                  <Stack spacing={2}>
                    {recommendedJobs.map((job, index) => (
                      <SmallJobCard 
                        key={job._id} 
                        job={job} 
                        onDetailsClick={handleDetailsClick} 
                        delay={index}
                      />
                    ))}
                  </Stack>
                ) : (
                  <Paper 
                    elevation={0}
                    sx={{ 
                      p: 4, 
                      textAlign: 'center',
                      borderRadius: 3,
                      background: `linear-gradient(135deg, ${alpha(useTheme().palette.background.paper, 0.8)}, ${alpha(useTheme().palette.background.paper, 0.95)})`,
                      border: `1px solid ${alpha(useTheme().palette.divider, 0.08)}`,
                    }}
                  >
                    <TrendingUp sx={{ fontSize: 40, color: useTheme().palette.primary.main, opacity: 0.7, mb: 2 }} />
                    <Typography variant="body2" color="text.secondary" gutterBottom fontWeight={500}>
                      {savedJobs.length > 0 ? 
                        'No recommendations available right now' : 
                        'Save some jobs to get personalized recommendations!'
                      }
                    </Typography>
                    <Button 
                      variant="outlined" 
                      size="small" 
                      sx={{ 
                        mt: 2,
                        borderRadius: 2,
                        textTransform: 'none',
                        fontWeight: 600,
                      }} 
                      onClick={() => navigate('/jobs')}
                    >
                      Explore Jobs
                    </Button>
                  </Paper>
                )}
              </Box>
            </Slide>

            <Slide direction="left" in timeout={1200}>
              <Card 
                elevation={0}
                sx={{
                  borderRadius: 3,
                  background: `linear-gradient(135deg, ${alpha(useTheme().palette.background.paper, 0.8)}, ${alpha(useTheme().palette.background.paper, 0.95)})`,
                  border: `1px solid ${alpha(useTheme().palette.divider, 0.08)}`,
                  backdropFilter: 'blur(10px)',
                  position: 'relative',
                  overflow: 'hidden',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    right: 0,
                    height: '3px',
                    background: `linear-gradient(90deg, ${useTheme().palette.primary.main}, ${useTheme().palette.secondary.main})`,
                    borderRadius: '3px 3px 0 0',
                  }
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box display="flex" alignItems="center" gap={2} mb={3}>
                    <Box sx={{
                      p: 1.5,
                      borderRadius: 2,
                      background: `linear-gradient(135deg, ${alpha(useTheme().palette.primary.main, 0.1)}, ${alpha(useTheme().palette.primary.main, 0.05)})`,
                      border: `1px solid ${alpha(useTheme().palette.primary.main, 0.1)}`,
                    }}>
                      <Psychology 
                        sx={{ 
                          color: useTheme().palette.primary.main,
                          fontSize: 28,
                          filter: 'drop-shadow(0 2px 4px rgba(0,0,0,0.1))'
                        }} 
                      />
                    </Box>
                    <Typography variant="h6" fontWeight={700}>
                      AI Interview Coach
                    </Typography>
                  </Box>
                  
                  <Typography variant="body2" color="text.secondary" mb={3} sx={{ lineHeight: 1.6 }}>
                    Practice interviews for your favorites jobs with AI coaching tailored to the requirements and technologies.
                  </Typography>
                  
                  <Button
                    variant="contained"
                    fullWidth
                    startIcon={<Psychology />}
                    onClick={handleOpenInterviewModal}
                    disabled={savedJobs.length === 0}
                    sx={{
                      borderRadius: 2.5,
                      textTransform: 'none',
                      fontWeight: 700,
                      py: 1.5,
                      fontSize: '1rem',
                      background: savedJobs.length > 0 
                        ? `linear-gradient(135deg, ${useTheme().palette.primary.main}, ${useTheme().palette.primary.dark})`
                        : undefined,
                      boxShadow: savedJobs.length > 0 
                        ? `0 6px 20px ${alpha(useTheme().palette.primary.main, 0.3)}`
                        : undefined,
                      '&:hover': {
                        transform: savedJobs.length > 0 ? 'translateY(-2px)' : 'none',
                        boxShadow: savedJobs.length > 0 
                          ? `0 8px 25px ${alpha(useTheme().palette.primary.main, 0.4)}`
                          : undefined,
                      },
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    }}
                  >
                    Start Interview Practice
                  </Button>
                  
                  {savedJobs.length === 0 && (
                    <Typography 
                      variant="caption" 
                      color="warning.main" 
                      display="block" 
                      sx={{ 
                        mt: 2, 
                        textAlign: 'center',
                        fontWeight: 500,
                        fontSize: '0.75rem'
                      }}
                    >
                      💡 Save some jobs first to unlock interview practice!
                    </Typography>
                  )}
                </CardContent>
              </Card>
            </Slide>

            <Slide direction="left" in timeout={1400}>
              <Card 
                elevation={0}
                sx={{
                  borderRadius: 3,
                  background: `linear-gradient(135deg, ${alpha(useTheme().palette.background.paper, 0.8)}, ${alpha(useTheme().palette.background.paper, 0.95)})`,
                  border: `1px solid ${alpha(useTheme().palette.divider, 0.08)}`,
                  backdropFilter: 'blur(10px)',
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Typography variant="h6" fontWeight={700} mb={3}>
                    Recent Activity
                  </Typography>
                  
                  {recentActivity.length > 0 ? (
                    <Stack spacing={2}>
                      {recentActivity.map((activity, index) => (
                        <Fade in timeout={1000 + index * 100} key={activity.id}>
                          <Box 
                            sx={{
                              p: 2.5,
                              borderRadius: 2.5,
                              background: alpha(useTheme().palette.action.hover, 0.5),
                              border: `1px solid ${alpha(useTheme().palette.divider, 0.05)}`,
                              transition: 'all 0.3s ease',
                              '&:hover': {
                                backgroundColor: alpha(useTheme().palette.action.selected, 0.8),
                                transform: 'translateX(4px)',
                                borderColor: alpha(useTheme().palette.primary.main, 0.2),
                              }
                            }}
                          >
                            <Box display="flex" alignItems="center" gap={1.5} mb={1}>
                              {activity.type === 'job_saved' && (
                                <Bookmark 
                                  sx={{ 
                                    fontSize: 18, 
                                    color: useTheme().palette.primary.main,
                                    filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.1))'
                                  }} 
                                />
                              )}
                              {activity.type === 'job_applied' && (
                                <Work 
                                  sx={{ 
                                    fontSize: 18, 
                                    color: useTheme().palette.success.main,
                                    filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.1))'
                                  }} 
                                />
                              )}
                              {activity.type === 'welcome' && (
                                <TrendingUp 
                                  sx={{ 
                                    fontSize: 18, 
                                    color: useTheme().palette.secondary.main,
                                    filter: 'drop-shadow(0 1px 2px rgba(0,0,0,0.1))'
                                  }} 
                                />
                              )}
                              <Typography variant="body2" fontWeight={600} sx={{ flex: 1 }}>
                                {activity.action}
                              </Typography>
                            </Box>
                            <Typography 
                              variant="caption" 
                              color="text.secondary" 
                              sx={{ 
                                ml: 3,
                                fontWeight: 500,
                                fontSize: '0.75rem'
                              }}
                            >
                              {activity.time}
                            </Typography>
                          </Box>
                        </Fade>
                      ))}
                    </Stack>
                  ) : (
                    <Box textAlign="center" py={3}>
                      <Schedule sx={{ fontSize: 40, color: useTheme().palette.primary.main, opacity: 0.7, mb: 2 }} />
                      <Typography variant="body2" color="text.secondary" gutterBottom fontWeight={500}>
                        No recent activity yet
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        Start exploring jobs to see your activity timeline!
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Slide>
          </Stack>
        </Grid>
      </Grid>

      <Zoom in timeout={1500}>
        <Tooltip 
          title="Practice Job Interviews with AI" 
          placement="left"
          arrow
          componentsProps={{
            tooltip: {
              sx: {
                backgroundColor: useTheme().palette.primary.main,
                fontSize: '0.875rem',
                fontWeight: 500,
                borderRadius: 2,
                boxShadow: `0 4px 12px ${alpha(useTheme().palette.primary.main, 0.3)}`,
              }
            },
            arrow: {
              sx: {
                color: useTheme().palette.primary.main,
              }
            }
          }}
        >
          <Fab
            color="primary"
            onClick={handleOpenInterviewModal}
            disabled={savedJobs.length === 0}
            sx={{
              position: 'fixed',
              bottom: 32,
              right: 32,
              zIndex: 1000,
              width: 64,
              height: 64,
              background: savedJobs.length > 0 
                ? `linear-gradient(135deg, ${useTheme().palette.primary.main}, ${useTheme().palette.primary.dark})`
                : undefined,
              boxShadow: savedJobs.length > 0 
                ? `0 8px 24px ${alpha(useTheme().palette.primary.main, 0.4)}`
                : undefined,
              transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
              '&:hover': {
                transform: savedJobs.length > 0 ? 'scale(1.1) translateY(-2px)' : 'none',
                boxShadow: savedJobs.length > 0 
                  ? `0 12px 32px ${alpha(useTheme().palette.primary.main, 0.5)}`
                  : undefined,
              },
              '&:active': {
                transform: savedJobs.length > 0 ? 'scale(0.95)' : 'none',
              },
            }}
          >
            <Psychology sx={{ fontSize: 28 }} />
          </Fab>
        </Tooltip>
      </Zoom>

      <InterviewModal
        open={interviewModalOpen}
        onClose={handleCloseInterviewModal}
        jobs={interviewJobs}
        onStartInterview={handleStartInterview}
        onSendMessage={handleSendMessage}
        loading={interviewLoading}
        error={interviewError}
      />
    </Container>
  );
};

export default DashboardPage;