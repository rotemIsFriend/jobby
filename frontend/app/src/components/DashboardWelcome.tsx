import React, { useState, useEffect } from 'react';
import {
  Box,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  LinearProgress,
  useTheme,
  alpha,
  Grid,
  Paper,
  Fade,
  Slide,
} from '@mui/material';
import {
  TrendingUp,
  Psychology,
  Work,
  BookmarkBorder,
  PlayArrow,
  ChevronRight,
  Star,
  Timeline,
  Speed,
} from '@mui/icons-material';

interface StatCardProps {
  icon: React.ReactNode;
  label: string;
  value: number;
  trend?: number | null;
}

interface ActionCardProps {
  icon: React.ReactNode;
  title: string;
  description: string;
  onClick?: () => void;
  isPrimary?: boolean;
}

interface DashboardWelcomeProps {
  username: string;
  userStats?: {
    savedJobsCount: number;
    applicationsSent: number;
    profileCompletion: number;
    streakDays?: number;
  };
  onStartInterview?: () => void;
  onExploreJobs?: () => void;
  onViewProfile?: () => void;
  isNewUser?: boolean;
}

const DashboardWelcome: React.FC<DashboardWelcomeProps> = ({
  username,
  userStats = {
    savedJobsCount: 0,
    applicationsSent: 0,
    profileCompletion: 75,
    streakDays: 3,
  },
  onStartInterview,
  onExploreJobs,
  onViewProfile,
  isNewUser = false,
}) => {
  const theme = useTheme();
  const [timeOfDay, setTimeOfDay] = useState('');

  // Get time-based greeting
  useEffect(() => {
    const hour = new Date().getHours();
    if (hour < 12) setTimeOfDay('morning');
    else if (hour < 17) setTimeOfDay('afternoon');
    else setTimeOfDay('evening');
  }, []);

  const getGreeting = () => {
    const greetings = {
      morning: 'Good morning',
      afternoon: 'Good afternoon', 
      evening: 'Good evening',
    };
    return greetings[timeOfDay as keyof typeof greetings] || 'Hello';
  };

  // Extract first name from full name
  const getFirstName = (fullName: string) => {
    return fullName.split(' ')[0];
  };

  const StatCard = ({ icon, label, value, trend }: StatCardProps) => (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        background: `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.8)}, ${alpha(theme.palette.background.paper, 0.95)})`,
        backdropFilter: 'blur(10px)',
        border: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
        borderRadius: 3,
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: `0 12px 40px ${alpha(theme.palette.primary.main, 0.1)}`,
          border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
        },
      }}
    >
      <Box display="flex" alignItems="center" justifyContent="space-between" mb={1}>
        <Box 
          sx={{ 
            color: theme.palette.primary.main,
            p: 1,
            borderRadius: 2,
            backgroundColor: alpha(theme.palette.primary.main, 0.1),
          }}
        >
          {icon}
        </Box>
        {trend && (
          <Chip
            icon={<TrendingUp sx={{ fontSize: 14 }} />}
            label={`+${trend}%`}
            size="small"
            sx={{
              backgroundColor: alpha(theme.palette.success.main, 0.1),
              color: theme.palette.success.main,
              border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`,
              fontWeight: 600,
            }}
          />
        )}
      </Box>
      <Typography variant="h3" fontWeight={800} color="primary.main" mb={0.5}>
        {value}
      </Typography>
      <Typography variant="body2" color="text.secondary" fontWeight={500}>
        {label}
      </Typography>
    </Paper>
  );

  const ActionCard = ({ icon, title, description, onClick, isPrimary = false }: ActionCardProps) => (
    <Card
      sx={{
        height: '100%',
        background: isPrimary
          ? `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.08)}, ${alpha(theme.palette.primary.main, 0.04)})`
          : `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.8)}, ${alpha(theme.palette.background.paper, 0.95)})`,
        backdropFilter: 'blur(10px)',
        border: isPrimary 
          ? `1px solid ${alpha(theme.palette.primary.main, 0.2)}`
          : `1px solid ${alpha(theme.palette.divider, 0.08)}`,
        borderRadius: 3,
        cursor: 'pointer',
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          transform: 'translateY(-6px)',
          boxShadow: `0 16px 48px ${alpha(theme.palette.primary.main, 0.15)}`,
          border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`,
          '& .action-button': {
            backgroundColor: theme.palette.primary.main,
            color: 'white',
            transform: 'scale(1.1)',
          },
        },
      }}
      onClick={onClick}
    >
      <CardContent sx={{ p: 3, height: '100%', display: 'flex', flexDirection: 'column' }}>
        <Box display="flex" alignItems="center" justifyContent="space-between" mb={2}>
          <Box
            sx={{
              p: 1.5,
              borderRadius: 2,
              backgroundColor: alpha(theme.palette.primary.main, 0.1),
              color: theme.palette.primary.main,
            }}
          >
            {icon}
          </Box>
          <Box
            className="action-button"
            sx={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              backgroundColor: alpha(theme.palette.primary.main, 0.1),
              color: theme.palette.primary.main,
              transition: 'all 0.3s ease',
            }}
          >
            <PlayArrow sx={{ fontSize: 16 }} />
          </Box>
        </Box>
        
        <Typography variant="h6" fontWeight={700} mb={1} color="text.primary">
          {title}
        </Typography>
        
        <Typography 
          variant="body2" 
          color="text.secondary" 
          sx={{ flexGrow: 1, lineHeight: 1.6 }}
        >
          {description}
        </Typography>
      </CardContent>
    </Card>
  );

  const ProfileCard = () => (
    <Card
      sx={{
        background: `linear-gradient(135deg, ${alpha(theme.palette.secondary.main, 0.08)}, ${alpha(theme.palette.secondary.main, 0.04)})`,
        backdropFilter: 'blur(10px)',
        border: `1px solid ${alpha(theme.palette.secondary.main, 0.2)}`,
        borderRadius: 3,
        transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
        '&:hover': {
          transform: 'translateY(-4px)',
          boxShadow: `0 12px 40px ${alpha(theme.palette.secondary.main, 0.15)}`,
        },
      }}
    >
      <CardContent sx={{ p: 3 }}>
        <Box display="flex" alignItems="center" justifyContent="between" mb={2}>
          <Box display="flex" alignItems="center" gap={2}>
            <Box
              sx={{
                p: 1,
                borderRadius: 2,
                backgroundColor: alpha(theme.palette.secondary.main, 0.1),
                color: theme.palette.secondary.main,
              }}
            >
              <Speed />
            </Box>
            <Typography variant="h6" fontWeight={700}>
              Profile Strength
            </Typography>
          </Box>
          <Chip
            label={`${userStats.profileCompletion}%`}
            size="small"
            sx={{
              backgroundColor: alpha(theme.palette.secondary.main, 0.1),
              color: theme.palette.secondary.main,
              border: `1px solid ${alpha(theme.palette.secondary.main, 0.2)}`,
              fontWeight: 700,
            }}
          />
        </Box>
        
        <LinearProgress
          variant="determinate"
          value={userStats.profileCompletion}
          sx={{
            height: 8,
            borderRadius: 4,
            mb: 2,
            backgroundColor: alpha(theme.palette.secondary.main, 0.1),
            '& .MuiLinearProgress-bar': {
              background: `linear-gradient(90deg, ${theme.palette.secondary.main}, ${theme.palette.primary.main})`,
              borderRadius: 4,
            },
          }}
        />
        
        <Typography variant="body2" color="text.secondary" mb={2}>
          {userStats.profileCompletion >= 80
            ? "Excellent! Your profile is optimized for better matches."
            : "Complete your profile to unlock better job recommendations."}
        </Typography>
        
        {userStats.profileCompletion < 100 && (
          <Button
            variant="outlined"
            size="small"
            onClick={onViewProfile}
            endIcon={<ChevronRight />}
            sx={{
              borderColor: alpha(theme.palette.secondary.main, 0.3),
              color: theme.palette.secondary.main,
              fontWeight: 600,
              '&:hover': {
                borderColor: theme.palette.secondary.main,
                backgroundColor: alpha(theme.palette.secondary.main, 0.1),
              },
            }}
          >
            Complete Profile
          </Button>
        )}
      </CardContent>
    </Card>
  );

  return (
    <Box sx={{ mb: 4 }}>
      {/* Welcome Header */}
      <Fade in timeout={600}>
        <Card
          sx={{
            background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.08)} 0%, ${alpha(theme.palette.secondary.main, 0.08)} 50%, ${alpha(theme.palette.background.paper, 0.95)} 100%)`,
            backdropFilter: 'blur(20px)',
            border: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
            borderRadius: 4,
            mb: 4,
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          {/* Subtle background decoration */}
          <Box
            sx={{
              position: 'absolute',
              top: -100,
              right: -100,
              width: 200,
              height: 200,
              borderRadius: '50%',
              background: `radial-gradient(circle, ${alpha(theme.palette.primary.main, 0.1)} 0%, transparent 70%)`,
            }}
          />
          
          <CardContent sx={{ p: 4, position: 'relative', zIndex: 1 }}>
            <Grid container spacing={4} alignItems="center">
              <Grid item xs={12} lg={8}>
                <Typography
                  variant="h2"
                  sx={{
                    fontWeight: 900,
                    fontFamily: '"Inter", "Sora", sans-serif',
                    background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                    backgroundClip: 'text',
                    WebkitBackgroundClip: 'text',
                    WebkitTextFillColor: 'transparent',
                    mb: 1,
                    fontSize: { xs: '2.5rem', md: '3.5rem' },
                    letterSpacing: '-0.02em',
                    lineHeight: 1.1,
                  }}
                >
                  {getGreeting()}, {getFirstName(username)}! 🌟
                </Typography>
                
                <Typography 
                  variant="h5" 
                  color="text.secondary" 
                  sx={{ 
                    mb: 4, 
                    fontWeight: 600, 
                    lineHeight: 1.6,
                    fontFamily: '"Inter", "Sora", sans-serif',
                    fontSize: { xs: '1.1rem', md: '1.4rem' },
                  }}
                >
                  Your dream job is waiting. Let`s make it happen together! 🚀
                </Typography>

                {/* Stats Row */}
                <Grid container spacing={3}>
                  <Grid item xs={4}>
                    <StatCard
                      icon={<BookmarkBorder sx={{ fontSize: 20 }} />}
                      label="Saved Jobs"
                      value={userStats.savedJobsCount}
                      trend={userStats.savedJobsCount > 5 ? 12 : null}
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <StatCard
                      icon={<Work sx={{ fontSize: 20 }} />}
                      label="Applications"
                      value={userStats.applicationsSent}
                      trend={userStats.applicationsSent > 0 ? 25 : null}
                    />
                  </Grid>
                  <Grid item xs={4}>
                    <StatCard
                      icon={<Star sx={{ fontSize: 20 }} />}
                      label="Day Streak"
                      value={userStats.streakDays || 1}
                    />
                  </Grid>
                </Grid>
              </Grid>

              <Grid item xs={12} lg={4}>
                <ProfileCard />
              </Grid>
            </Grid>
          </CardContent>
        </Card>
      </Fade>

      {/* Action Cards */}
      <Slide direction="up" in timeout={800}>
        <Grid container spacing={3}>
          <Grid item xs={12} md={4}>
            <ActionCard
              icon={<Work sx={{ fontSize: 24 }} />}
              title="Explore Jobs"
              description="Discover remote opportunities tailored to your skills and preferences"
              onClick={onExploreJobs}
              isPrimary={true}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <ActionCard
              icon={<Psychology sx={{ fontSize: 24 }} />}
              title="Practice Interviews"
              description="Prepare with AI-powered interview coaching for your saved positions"
              onClick={onStartInterview}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <ActionCard
              icon={<Timeline sx={{ fontSize: 24 }} />}
              title="Career Insights"
              description="Get personalized analytics and recommendations for your job search"
              onClick={onViewProfile}
            />
          </Grid>
        </Grid>
      </Slide>

      {/* Welcome tip for new users */}
      {isNewUser && (
        <Slide direction="up" in timeout={1000}>
          <Card
            sx={{
              mt: 3,
              background: `linear-gradient(135deg, ${alpha(theme.palette.info.main, 0.08)}, ${alpha(theme.palette.info.main, 0.04)})`,
              border: `1px solid ${alpha(theme.palette.info.main, 0.2)}`,
              borderRadius: 3,
            }}
          >
            <CardContent sx={{ p: 3 }}>
              <Box display="flex" alignItems="center" gap={2}>
                <Box
                  sx={{
                    p: 1,
                    borderRadius: 2,
                    backgroundColor: alpha(theme.palette.info.main, 0.1),
                    color: theme.palette.info.main,
                  }}
                >
                  <Star />
                </Box>
                <Box>
                  <Typography variant="h6" fontWeight={600} mb={0.5}>
                    Welcome to Jobby! 🎉
                  </Typography>
                  <Typography variant="body2" color="text.secondary">
                    Start by exploring jobs and saving the ones you like. Then practice interviews to increase your chances!
                  </Typography>
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Slide>
      )}
    </Box>
  );
};

export default DashboardWelcome;