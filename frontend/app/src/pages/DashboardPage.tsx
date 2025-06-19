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
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { useDashboard } from '../hooks/useDashboard';
import { formatTimeAgo } from '../utils/dateUtils';
import { Job } from '../utils/jobUtils';
import InterviewModal from '../components/InterviewModal';
import { useInterview } from '../hooks/useInterview';

// Stats Card Component
const StatsCard: React.FC<{
  title: string;
  value: number;
  icon: React.ElementType;
  color?: 'primary' | 'secondary' | 'success' | 'warning';
}> = ({ title, value, icon: Icon, color = 'primary' }) => {
  const theme = useTheme();
  
  return (
    <Card sx={{ 
      backgroundColor: alpha(theme.palette[color].main, 0.05),
      border: `1px solid ${alpha(theme.palette[color].main, 0.1)}`,
      transition: 'all 0.2s ease-in-out',
      '&:hover': {
        transform: 'translateY(-2px)',
        boxShadow: theme.shadows[4],
      }
    }}>
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography variant="h4" fontWeight={700} color={`${color}.main`}>
              {value}
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {title}
            </Typography>
          </Box>
          <Box sx={{ 
            p: 1.5, 
            borderRadius: 2, 
            backgroundColor: alpha(theme.palette[color].main, 0.1) 
          }}>
            <Icon color={color} />
          </Box>
        </Box>
      </CardContent>
    </Card>
  );
};

// Job Card Component
const JobCard: React.FC<{
  job: Job;
  onDetailsClick: (id: string) => void;
}> = ({ job, onDetailsClick }) => {
  const theme = useTheme();
  
  return (
    <Card 
      sx={{ 
        backgroundColor: alpha(theme.palette.primary.main, 0.02),
        border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
        transition: 'all 0.2s ease-in-out',
        '&:hover': {
          backgroundColor: alpha(theme.palette.primary.main, 0.05),
          transform: 'translateY(-2px)',
          boxShadow: theme.shadows[4],
        }
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
          <Box display="flex" alignItems="center" gap={2}>
            <Avatar 
              sx={{ 
                width: 40, 
                height: 40,
                backgroundColor: theme.palette.primary.main,
                fontSize: '16px'
              }}
            >
              {job.company_name.charAt(0)}
            </Avatar>
            <Box>
              <Typography variant="h6" fontWeight={600}>
                {job.title}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                {job.company_name}
              </Typography>
              <Typography variant="caption" color="text.secondary" display="flex" alignItems="center" gap={0.5}>
                <LocationOn sx={{ fontSize: 12 }} />
                {job.location}
              </Typography>
            </Box>
          </Box>
        </Box>
        
        <Stack direction="row" spacing={1} mb={2} flexWrap="wrap">
          {job.technologies.slice(0, 3).map((tech, index) => (
            <Chip 
              key={index} 
              label={tech} 
              size="small" 
              variant="outlined"
              sx={{ fontSize: '12px', height: 24 }}
            />
          ))}
        </Stack>
        
        <Button 
          variant="outlined" 
          size="small" 
          onClick={() => onDetailsClick(job._id)}
          sx={{ borderRadius: 2 }}
        >
          View Details
        </Button>
      </CardContent>
    </Card>
  );
};

// Small Job Card Component for Recommendations
const SmallJobCard: React.FC<{
  job: Job;
  onDetailsClick: (id: string) => void;
}> = ({ job, onDetailsClick }) => {
  const theme = useTheme();
  
  return (
    <Card 
      sx={{ 
        backgroundColor: alpha(theme.palette.primary.main, 0.02),
        border: `1px solid ${alpha(theme.palette.primary.main, 0.1)}`,
        transition: 'all 0.2s ease-in-out',
        cursor: 'pointer',
        '&:hover': {
          backgroundColor: alpha(theme.palette.primary.main, 0.05),
          transform: 'translateY(-1px)',
          boxShadow: theme.shadows[2],
        }
      }}
      onClick={() => onDetailsClick(job._id)}
    >
      <CardContent sx={{ p: 2 }}>
        <Box display="flex" alignItems="center" gap={1.5} mb={1}>
          <Avatar 
            sx={{ 
              width: 32, 
              height: 32,
              backgroundColor: theme.palette.secondary.main,
              fontSize: '14px'
            }}
          >
            {job.company_name.charAt(0)}
          </Avatar>
          <Box flex={1}>
            <Typography variant="body2" fontWeight={600} noWrap>
              {job.title}
            </Typography>
            <Typography variant="caption" color="text.secondary" noWrap>
              {job.company_name}
            </Typography>
          </Box>
        </Box>
        
        <Stack direction="row" spacing={0.5} flexWrap="wrap">
          {job.technologies.slice(0, 2).map((tech, index) => (
            <Chip 
              key={index} 
              label={tech} 
              size="small" 
              variant="outlined"
              sx={{ fontSize: '10px', height: 18 }}
            />
          ))}
        </Stack>
      </CardContent>
    </Card>
  );
};

// Circular Progress Chart Component
const CircularProgressWithLabel: React.FC<{
  value: number;
  total: number;
  label: string;
}> = ({ value, total, label }) => {
  const theme = useTheme();
  const percentage = Math.min((value / total) * 100, 100);
  
  return (
    <Box position="relative" display="inline-flex" flexDirection="column" alignItems="center">
      <CircularProgress
        variant="determinate"
        value={percentage}
        size={120}
        thickness={6}
        sx={{
          color: theme.palette.primary.main,
          '& .MuiCircularProgress-circle': {
            strokeLinecap: 'round',
          },
        }}
      />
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
        <Typography variant="h6" component="div" color="primary" fontWeight={700}>
          {value}
        </Typography>
        <Typography variant="caption" color="text.secondary">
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

  // Interview functionality
  const [interviewModalOpen, setInterviewModalOpen] = useState(false);
  const {
    jobs: interviewJobs,
    loading: interviewLoading,
    error: interviewError,
    startInterview,
    sendMessage,
    clearError: clearInterviewError,
  } = useInterview();

  const handleDetailsClick = (id: string) => {
    navigate(`/jobs/${id}`);
  };

  // Interview handlers
  const handleOpenInterviewModal = () => {
    setInterviewModalOpen(true);
    clearInterviewError();
  };

  const handleCloseInterviewModal = () => {
    setInterviewModalOpen(false);
  };

  const handleStartInterview = async (jobId: string): Promise<string> => {
    try {
      return await startInterview(jobId);
    } catch (error) {
      throw error;
    }
  };

  const handleSendMessage = async (jobId: string, message: string): Promise<string> => {
    try {
      return await sendMessage(jobId, message);
    } catch (error) {
      throw error;
    }
  };

  if (loading) {
    return (
      <Container maxWidth="xl" sx={{ mt: 4, display: 'flex', justifyContent: 'center', alignItems: 'center', minHeight: '50vh' }}>
        <CircularProgress size={60} />
      </Container>
    );
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 6 }}>
      {/* Error Alert */}
      {error && (
        <Alert severity="warning" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {/* Header Section */}
      <Box mb={4}>
        <Typography variant="h3" fontWeight={700} gutterBottom>
          Hi, {user?.username || user?.full_name || 'User'} 👋
        </Typography>
        
        <Typography variant="h5" color="text.secondary" mb={1}>
          You have {stats?.savedJobsCount || 0} saved jobs and {stats?.newJobsCount || 0} new jobs
        </Typography>
        
        <Typography variant="body1" color="text.secondary">
          Find your next opportunity
        </Typography>
      </Box>

      {/* Stats Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard 
            title="Saved Jobs" 
            value={stats?.savedJobsCount || 0} 
            icon={Bookmark}
            color="primary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard 
            title="New Jobs" 
            value={stats?.newJobsCount || 0} 
            icon={Work}
            color="secondary"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard 
            title="Applications" 
            value={stats?.applicationsCount || 0} 
            icon={TrendingUp}
            color="success"
          />
        </Grid>
        <Grid size={{ xs: 12, sm: 6, md: 3 }}>
          <StatsCard 
            title="This Week" 
            value={stats?.thisWeekCount || 0} 
            icon={Schedule}
            color="warning"
          />
        </Grid>
      </Grid>

      {/* Main Content Grid */}
      <Grid container spacing={4}>
        {/* Left Column */}
        <Grid size={{ xs: 12, lg: 8 }}>
          {/* Saved Jobs Section */}
          <Box mb={3}>
            <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
              <Typography variant="h5" fontWeight={600}>
                Saved Jobs
              </Typography>
              <Button 
                endIcon={<ChevronRight />}
                onClick={() => navigate('/favorites')}
                sx={{ textTransform: 'none' }}
              >
                See all
              </Button>
            </Box>
            
            {savedJobs.length > 0 ? (
              <Grid container spacing={3}>
                {savedJobs.map((job) => (
                  <Grid size={{ xs: 12 }} key={job._id}>
                    <JobCard job={job} onDetailsClick={handleDetailsClick} />
                  </Grid>
                ))}
              </Grid>
            ) : (
              <Paper sx={{ p: 4, textAlign: 'center' }}>
                <Typography color="text.secondary" gutterBottom>
                  No saved jobs yet. Start exploring jobs to save your favorites!
                </Typography>
                <Button variant="contained" sx={{ mt: 2 }} onClick={() => navigate('/jobs')}>
                  Browse Jobs
                </Button>
              </Paper>
            )}
          </Box>

          {/* Stats and New Jobs Row */}
          <Grid container spacing={3}>
            {/* Your Stats */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Card>
                <CardContent>
                  <Typography variant="h6" fontWeight={600} mb={3}>
                    Your Stats
                  </Typography>
                  <Box display="flex" justifyContent="center" mb={3}>
                    <CircularProgressWithLabel 
                      value={stats?.applicationsCount || 0} 
                      total={50}
                      label="Applied"
                    />
                  </Box>
                  <Box textAlign="center">
                    <Typography variant="h6" fontWeight={600}>
                      Applications Sent
                    </Typography>
                    <Typography variant="h4" color="primary" fontWeight={700}>
                      {stats?.applicationsCount || 0}
                    </Typography>
                    <Typography variant="body2" color="text.secondary" mt={1}>
                      {Math.round(((stats?.applicationsCount || 0) / 50) * 100)}% of monthly goal
                    </Typography>
                    
                    <Stack direction="row" justifyContent="center" spacing={2} mt={2}>
                      <Box textAlign="center">
                        <Typography variant="h6" color="secondary.main" fontWeight={600}>
                          {stats?.savedJobsCount || 0}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          Saved
                        </Typography>
                      </Box>
                      <Box textAlign="center">
                        <Typography variant="h6" color="success.main" fontWeight={600}>
                          {stats?.thisWeekCount || 0}
                        </Typography>
                        <Typography variant="caption" color="text.secondary">
                          This Week
                        </Typography>
                      </Box>
                    </Stack>
                  </Box>
                </CardContent>
              </Card>
            </Grid>
            
            {/* New Jobs */}
            <Grid size={{ xs: 12, md: 6 }}>
              <Card>
                <CardContent>
                  <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
                    <Typography variant="h6" fontWeight={600}>
                      New Jobs
                    </Typography>
                    <Button 
                      endIcon={<ChevronRight />}
                      onClick={() => navigate('/jobs')}
                      sx={{ textTransform: 'none' }}
                    >
                      See all
                    </Button>
                  </Box>
                  
                  {newJobs.length > 0 ? (
                    <Stack spacing={2}>
                      {newJobs.map((job) => (
                        <Box 
                          key={job._id} 
                          display="flex" 
                          justifyContent="space-between" 
                          alignItems="center"
                          sx={{
                            p: 2,
                            borderRadius: 2,
                            border: '1px solid',
                            borderColor: 'divider',
                            transition: 'all 0.2s ease-in-out',
                            cursor: 'pointer',
                            '&:hover': {
                              backgroundColor: 'action.hover',
                              borderColor: 'primary.main',
                              transform: 'translateX(4px)',
                            }
                          }}
                          onClick={() => handleDetailsClick(job._id)}
                        >
                          <Box flex={1}>
                            <Typography variant="body2" fontWeight={600}>
                              {job.title}
                            </Typography>
                            <Typography variant="caption" color="text.secondary">
                              {job.company_name}
                            </Typography>
                            <Box mt={0.5}>
                              {job.technologies.slice(0, 2).map((tech, index) => (
                                <Chip 
                                  key={index} 
                                  label={tech} 
                                  size="small" 
                                  variant="outlined"
                                  sx={{ mr: 0.5, fontSize: '10px', height: 20 }}
                                />
                              ))}
                            </Box>
                          </Box>
                          <Typography variant="caption" color="text.secondary">
                            {formatTimeAgo(job.created_at)}
                          </Typography>
                        </Box>
                      ))}
                    </Stack>
                  ) : (
                    <Box textAlign="center" py={3}>
                      <Typography variant="body2" color="text.secondary">
                        No new jobs available
                      </Typography>
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          </Grid>
        </Grid>

        {/* Right Column */}
        <Grid size={{ xs: 12, lg: 4 }}>
          {/* Recommended Jobs */}
          <Box mb={3}>
            <Typography variant="h5" fontWeight={600} mb={3}>
              Recommended for You
            </Typography>
            
            {recommendedJobs.length > 0 ? (
              <Stack spacing={2}>
                {recommendedJobs.map((job) => (
                  <SmallJobCard key={job._id} job={job} onDetailsClick={handleDetailsClick} />
                ))}
              </Stack>
            ) : (
              <Paper sx={{ p: 3, textAlign: 'center' }}>
                <Typography variant="body2" color="text.secondary" gutterBottom>
                  {savedJobs.length > 0 ? 
                    'No recommendations available right now' : 
                    'Save some jobs to get personalized recommendations!'
                  }
                </Typography>
                <Button variant="outlined" size="small" sx={{ mt: 1 }} onClick={() => navigate('/jobs')}>
                  Browse Jobs
                </Button>
              </Paper>
            )}
          </Box>

          {/* Interview Practice Card */}
          <Card sx={{ mb: 3 }}>
            <CardContent>
              <Box display="flex" alignItems="center" gap={2} mb={2}>
                <Psychology color="primary" sx={{ fontSize: 28 }} />
                <Typography variant="h6" fontWeight={600}>
                  Interview Practice
                </Typography>
              </Box>
              
              <Typography variant="body2" color="text.secondary" mb={3}>
                Practice interviews with AI coaching based on your saved jobs' requirements and technologies.
              </Typography>
              
              <Button
                variant="contained"
                fullWidth
                startIcon={<Psychology />}
                onClick={handleOpenInterviewModal}
                sx={{
                  borderRadius: 2,
                  textTransform: 'none',
                  fontWeight: 600,
                  py: 1.5,
                }}
              >
                Start Interview Practice
              </Button>
              
              {savedJobs.length === 0 && (
                <Typography variant="caption" color="warning.main" display="block" sx={{ mt: 1, textAlign: 'center' }}>
                  Save some jobs first to unlock interview practice!
                </Typography>
              )}
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card>
            <CardContent>
              <Typography variant="h6" fontWeight={600} mb={3}>
                Recent Activity
              </Typography>
              
              {recentActivity.length > 0 ? (
                <Stack spacing={2}>
                  {recentActivity.map((activity) => (
                    <Box 
                      key={activity.id}
                      sx={{
                        p: 2,
                        borderRadius: 2,
                        backgroundColor: 'action.hover',
                        transition: 'all 0.2s ease-in-out',
                        '&:hover': {
                          backgroundColor: 'action.selected',
                          transform: 'translateX(2px)',
                        }
                      }}
                    >
                      <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                        {activity.type === 'job_saved' && <Bookmark color="primary" sx={{ fontSize: 16 }} />}
                        {activity.type === 'job_applied' && <Work color="success" sx={{ fontSize: 16 }} />}
                        {activity.type === 'welcome' && <TrendingUp color="secondary" sx={{ fontSize: 16 }} />}
                        <Typography variant="body2" fontWeight={500}>
                          {activity.action}
                        </Typography>
                      </Box>
                      <Typography variant="caption" color="text.secondary" sx={{ ml: 3 }}>
                        {activity.time}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              ) : (
                <Box textAlign="center" py={2}>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    No recent activity yet.
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    Start exploring jobs to see your activity here!
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      {/* Final Debug Info - Remove in production */}
      <Paper elevation={1} sx={{ p: 3, mt: 4, backgroundColor: 'success.light', color: 'success.contrastText' }}>
        <Typography variant="h6" fontWeight={600} gutterBottom>
          🎉 Dashboard Complete - All 8 Parts + Interview Feature Implemented!
        </Typography>
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="body2">
              ✅ Part 1: Header & Welcome<br/>
              ✅ Part 2: Stats Cards<br/>
              ✅ Part 3: Two-Column Layout<br/>
              ✅ Part 4: Saved Jobs Section
            </Typography>
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Typography variant="body2">
              ✅ Part 5: Stats Chart<br/>
              ✅ Part 6: New Jobs Feed<br/>
              ✅ Part 7: Smart Recommendations<br/>
              ✅ Part 8: Recent Activity<br/>
              ✅ BONUS: AI Interview Practice
            </Typography>
          </Grid>
        </Grid>
        <Typography variant="caption" display="block" sx={{ mt: 2, opacity: 0.8 }}>
          Architecture: Clean separation with utils, services, hooks & components |
          Data: {savedJobs.length} saved, {newJobs.length} new, {recommendedJobs.length} recommended, {recentActivity.length} activities
        </Typography>
      </Paper>

      {/* Floating Action Button */}
      <Tooltip title="Practice Job Interviews with AI" placement="left">
        <Fab
          color="primary"
          onClick={handleOpenInterviewModal}
          sx={{
            position: 'fixed',
            bottom: 24,
            right: 24,
            zIndex: 1000,
            '&:hover': {
              transform: 'scale(1.1)',
            },
          }}
        >
          <Psychology />
        </Fab>
      </Tooltip>

      {/* Interview Modal */}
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