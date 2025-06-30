import React, { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  TextField,
  Button,
  Box,
  Alert,
  Stack,
  Card,
  CardContent,
  Grid,
  Avatar,
  Chip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  DialogContentText,
  Divider,
  IconButton,
  useTheme,
  alpha,
  Snackbar,
  Fade,
  Slide,
  Zoom,
  Tooltip,
  CircularProgress,
  InputAdornment,
} from '@mui/material';
import {
  Person,
  Email,
  Bookmark,
  Security,
  Delete,
  Edit,
  Save,
  Cancel,
  Dashboard,
  ArrowBack,
  AccountBox,
  LockReset,
  Settings,
  PersonOutline,
  TrendingUp,
  CheckCircle,
  Warning,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import apiBase from '../config/apiBase';
import { PROFILE_URL } from '../config/apiRoutes';

interface StatsCardProps {
  title: string;
  value: number;
  icon: React.ElementType;
  color?: 'primary' | 'secondary' | 'success' | 'warning';
  onClick?: () => void;
  delay?: number;
}

const StatsCard: React.FC<StatsCardProps> = ({ 
  title, 
  value, 
  icon: Icon, 
  color = 'primary', 
  onClick,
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
          cursor: onClick ? 'pointer' : 'default',
          position: 'relative',
          overflow: 'hidden',
          '&:hover': onClick ? {
            transform: 'translateY(-4px)',
            boxShadow: `0 12px 40px ${alpha(theme.palette[color].main, 0.15)}`,
            border: `1px solid ${alpha(theme.palette[color].main, 0.25)}`,
          } : {},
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
        onClick={onClick}
      >
        <CardContent sx={{ p: 3 }}>
          <Box display="flex" alignItems="center" justifyContent="space-between">
            <Box>
              <Typography 
                variant="h4" 
                fontWeight={800} 
                color={`${color}.main`}
                sx={{ 
                  fontSize: '1.8rem',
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
              p: 1.5, 
              borderRadius: 2.5, 
              background: `linear-gradient(135deg, ${alpha(theme.palette[color].main, 0.1)}, ${alpha(theme.palette[color].main, 0.05)})`,
              border: `1px solid ${alpha(theme.palette[color].main, 0.1)}`,
            }}>
              <Icon 
                sx={{ 
                  color: theme.palette[color].main,
                  fontSize: 24,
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

const ProfilePage: React.FC = () => {
  const { token, logout } = useAuth();
  const navigate = useNavigate();
  const theme = useTheme();

  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [savedJobs, setSavedJobs] = useState<string[]>([]);
  
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [snackbarOpen, setSnackbarOpen] = useState(false);

  const [emailError, setEmailError] = useState('');
  const [usernameError, setUsernameError] = useState('');
  const [fullNameError, setFullNameError] = useState('');

  const [tempEmail, setTempEmail] = useState('');
  const [tempUsername, setTempUsername] = useState('');
  const [tempFullName, setTempFullName] = useState('');

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateForm = () => {
    let isValid = true;
    
    if (!tempFullName.trim()) {
      setFullNameError('Full name is required');
      isValid = false;
    } else if (tempFullName.length < 2) {
      setFullNameError('Full name must be at least 2 characters');
      isValid = false;
    } else {
      setFullNameError('');
    }

    if (!tempUsername.trim()) {
      setUsernameError('Username is required');
      isValid = false;
    } else if (tempUsername.length < 3) {
      setUsernameError('Username must be at least 3 characters');
      isValid = false;
    } else {
      setUsernameError('');
    }

    if (!tempEmail.trim()) {
      setEmailError('Email is required');
      isValid = false;
    } else if (!validateEmail(tempEmail)) {
      setEmailError('Please enter a valid email address');
      isValid = false;
    } else {
      setEmailError('');
    }

    return isValid;
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        setLoading(true);
        const res = await apiBase.get(PROFILE_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = res.data?.data;
        setEmail(data.email || '');
        setUsername(data.username || '');
        setSavedJobs(data.saved_jobs || []);
        setFullName(data.full_name || '');
        
        setTempEmail(data.email || '');
        setTempUsername(data.username || '');
        setTempFullName(data.full_name || '');
        
      } catch (err: unknown) {
        const error = err as { response?: { data?: { detail?: string } }; message?: string };
        setError(error.response?.data?.detail || error.message || 'Failed to fetch profile');
      } finally {
        setLoading(false);
      }
    };

    fetchProfile();
  }, [token]);

  const handleStartEdit = () => {
    setIsEditing(true);
    setTempEmail(email);
    setTempUsername(username);
    setTempFullName(fullName);
    setError('');
    setSuccess('');
  };

  const handleCancelEdit = () => {
    setIsEditing(false);
    setTempEmail(email);
    setTempUsername(username);
    setTempFullName(fullName);
    setEmailError('');
    setUsernameError('');
    setFullNameError('');
  };

  const handleSave = async () => {
    if (!validateForm()) {
      return;
    }

    try {
      setSaving(true);
      setError('');
      setSuccess('');

      const updateData: Record<string, string> = {};
      
      if (tempEmail !== email) updateData.email = tempEmail;
      if (tempUsername !== username) updateData.username = tempUsername;
      if (tempFullName !== fullName) updateData.full_name = tempFullName;

      if (Object.keys(updateData).length === 0) {
        setIsEditing(false);
        return;
      }

      await apiBase.patch(
        PROFILE_URL,
        updateData,
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      setEmail(tempEmail);
      setUsername(tempUsername);
      setFullName(tempFullName);
      setIsEditing(false);
      setSuccess('Profile updated successfully!');
      setSnackbarOpen(true);

    } catch (err: unknown) {
      const error = err as { response?: { data?: { detail?: string } }; message?: string };
      setError(error.response?.data?.detail || error.message || 'Update failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    try {
      setError('');
      await apiBase.delete(PROFILE_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      logout();
      navigate('/login');
    } catch (err: unknown) {
      const error = err as { response?: { data?: { detail?: string } }; message?: string };
      setError(error.response?.data?.detail || error.message || 'Account deletion failed');
      setDeleteDialogOpen(false);
    }
  };

  const getInitials = () => {
    if (fullName) {
      return fullName.split(' ').map(n => n[0]).join('').toUpperCase();
    }
    if (username) {
      return username.slice(0, 2).toUpperCase();
    }
    return email.slice(0, 2).toUpperCase();
  };

  if (loading) {
    return (
      <Box 
        sx={{ 
          minHeight: '100vh', 
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center' 
        }}
      >
        <Zoom in>
          <Box textAlign="center">
            <CircularProgress size={60} thickness={4} />
            <Typography variant="h6" color="text.secondary" sx={{ mt: 2, fontWeight: 500 }}>
              Loading your profile...
            </Typography>
          </Box>
        </Zoom>
      </Box>
    );
  }

  return (
    <Box sx={{ minHeight: '100vh', pb: 8 }}>
      {/* Hero Header */}
      <Box
        sx={{
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.08)} 0%, ${alpha(theme.palette.secondary.main, 0.08)} 50%, ${alpha(theme.palette.success.main, 0.08)} 100%)`,
          borderBottom: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
          py: 4,
          position: 'sticky',
          top: 0,
          zIndex: 100,
          backdropFilter: 'blur(20px)',
        }}
      >
        <Container maxWidth="lg">
          <Fade in timeout={600}>
            <Box display="flex" alignItems="center" gap={3}>
              <Tooltip title="Back to Dashboard" arrow>
                <IconButton 
                  onClick={() => navigate('/dashboard')}
                  sx={{
                    backgroundColor: alpha(theme.palette.background.paper, 0.8),
                    border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
                    '&:hover': {
                      backgroundColor: alpha(theme.palette.primary.main, 0.1),
                      transform: 'translateX(-2px)',
                    },
                    transition: 'all 0.3s ease',
                  }}
                >
                  <ArrowBack />
                </IconButton>
              </Tooltip>
              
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
                  Profile Settings
                </Typography>
                <Typography 
                  variant="h6" 
                  color="text.secondary"
                  fontWeight={500}
                  sx={{ fontSize: { xs: '1rem', md: '1.1rem' } }}
                >
                  Manage your account information and preferences
                </Typography>
              </Box>
            </Box>
          </Fade>
        </Container>
      </Box>

      <Container maxWidth="lg" sx={{ mt: 4 }}>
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
              onClose={() => setError('')}
            >
              {error}
            </Alert>
          </Slide>
        )}

        <Grid container spacing={4}>
          <Grid item xs={12} md={8}>
            {/* Profile Information Card */}
            <Fade in timeout={800}>
              <Card 
                elevation={0}
                sx={{
                  borderRadius: 4,
                  background: `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.8)}, ${alpha(theme.palette.background.paper, 0.95)})`,
                  backdropFilter: 'blur(10px)',
                  border: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
                  mb: 4,
                }}
              >
                <CardContent sx={{ p: 4 }}>
                  <Box display="flex" alignItems="center" justifyContent="space-between" mb={4}>
                    <Box display="flex" alignItems="center" gap={2}>
                      <Box
                        sx={{
                          p: 1.5,
                          borderRadius: 2.5,
                          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.1)}, ${alpha(theme.palette.primary.main, 0.05)})`,
                          border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                        }}
                      >
                        <PersonOutline sx={{ color: theme.palette.primary.main, fontSize: 28 }} />
                      </Box>
                      <Typography variant="h5" fontWeight={700}>
                        Personal Information
                      </Typography>
                    </Box>
                    {!isEditing && (
                      <Tooltip title="Edit Profile" arrow>
                        <IconButton 
                          color="primary" 
                          onClick={handleStartEdit}
                          sx={{
                            backgroundColor: alpha(theme.palette.primary.main, 0.1),
                            border: `1px solid ${alpha(theme.palette.primary.main, 0.2)}`,
                            '&:hover': {
                              backgroundColor: alpha(theme.palette.primary.main, 0.2),
                              transform: 'scale(1.05)',
                            },
                            transition: 'all 0.3s ease',
                          }}
                        >
                          <Edit />
                        </IconButton>
                      </Tooltip>
                    )}
                  </Box>

                  <Box display="flex" alignItems="center" gap={3} mb={4}>
                    <Avatar 
                      sx={{ 
                        width: 100, 
                        height: 100, 
                        fontSize: '2.5rem',
                        fontWeight: 700,
                        background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                        boxShadow: `0 8px 32px ${alpha(theme.palette.primary.main, 0.3)}`,
                        border: `3px solid ${alpha(theme.palette.background.paper, 0.8)}`,
                      }}
                    >
                      {getInitials()}
                    </Avatar>
                    <Box>
                      <Typography variant="h5" fontWeight={700} sx={{ mb: 0.5 }}>
                        {fullName || username || 'User'}
                      </Typography>
                      <Typography variant="body1" color="text.secondary" sx={{ mb: 1 }}>
                        {email}
                      </Typography>
                      <Chip 
                        icon={<CheckCircle sx={{ fontSize: 16 }} />}
                        label="Active Member" 
                        size="small" 
                        color="success" 
                        variant="filled"
                        sx={{ 
                          fontWeight: 600,
                          fontSize: '0.75rem',
                          borderRadius: 2,
                        }}
                      />
                    </Box>
                  </Box>

                  <Stack spacing={3}>
                    <TextField
                      label="Full Name"
                      value={isEditing ? tempFullName : fullName}
                      onChange={(e) => setTempFullName(e.target.value)}
                      disabled={!isEditing}
                      fullWidth
                      variant="outlined"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Person sx={{ color: theme.palette.primary.main }} />
                          </InputAdornment>
                        ),
                      }}
                      error={!!fullNameError}
                      helperText={fullNameError}
                      placeholder="Enter your full name"
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          backgroundColor: isEditing ? alpha(theme.palette.background.paper, 0.8) : 'transparent',
                          borderRadius: 3,
                          '&.Mui-disabled': {
                            backgroundColor: alpha(theme.palette.action.disabled, 0.05),
                          },
                        },
                      }}
                    />
                    
                    <TextField
                      label="Username"
                      value={isEditing ? tempUsername : username}
                      onChange={(e) => setTempUsername(e.target.value)}
                      disabled={!isEditing}
                      fullWidth
                      variant="outlined"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <AccountBox sx={{ color: theme.palette.primary.main }} />
                          </InputAdornment>
                        ),
                      }}
                      error={!!usernameError}
                      helperText={usernameError}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          backgroundColor: isEditing ? alpha(theme.palette.background.paper, 0.8) : 'transparent',
                          borderRadius: 3,
                          '&.Mui-disabled': {
                            backgroundColor: alpha(theme.palette.action.disabled, 0.05),
                          },
                        },
                      }}
                    />
                    
                    <TextField
                      label="Email"
                      type="email"
                      value={isEditing ? tempEmail : email}
                      onChange={(e) => setTempEmail(e.target.value)}
                      disabled={!isEditing}
                      fullWidth
                      variant="outlined"
                      InputProps={{
                        startAdornment: (
                          <InputAdornment position="start">
                            <Email sx={{ color: theme.palette.primary.main }} />
                          </InputAdornment>
                        ),
                      }}
                      error={!!emailError}
                      helperText={emailError}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          backgroundColor: isEditing ? alpha(theme.palette.background.paper, 0.8) : 'transparent',
                          borderRadius: 3,
                          '&.Mui-disabled': {
                            backgroundColor: alpha(theme.palette.action.disabled, 0.05),
                          },
                        },
                      }}
                    />

                    {isEditing && (
                      <Slide direction="up" in={isEditing}>
                        <Box display="flex" gap={2} pt={2}>
                          <Button
                            variant="contained"
                            startIcon={saving ? <CircularProgress size={16} /> : <Save />}
                            onClick={handleSave}
                            disabled={saving}
                            sx={{
                              flex: 1,
                              py: 1.5,
                              borderRadius: 3,
                              fontWeight: 700,
                              textTransform: 'none',
                              background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                              boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.4)}`,
                              '&:hover': {
                                transform: 'translateY(-2px)',
                                boxShadow: `0 8px 25px ${alpha(theme.palette.primary.main, 0.5)}`,
                              },
                            }}
                          >
                            {saving ? 'Saving...' : 'Save Changes'}
                          </Button>
                          <Button
                            variant="outlined"
                            startIcon={<Cancel />}
                            onClick={handleCancelEdit}
                            disabled={saving}
                            sx={{
                              flex: 1,
                              py: 1.5,
                              borderRadius: 3,
                              fontWeight: 600,
                              textTransform: 'none',
                              border: `1.5px solid ${alpha(theme.palette.divider, 0.3)}`,
                              '&:hover': {
                                border: `1.5px solid ${theme.palette.error.main}`,
                                backgroundColor: alpha(theme.palette.error.main, 0.1),
                              },
                            }}
                          >
                            Cancel
                          </Button>
                        </Box>
                      </Slide>
                    )}
                  </Stack>
                </CardContent>
              </Card>
            </Fade>

            {/* Security Section */}
            <Fade in timeout={1000}>
              <Card 
                elevation={0}
                sx={{
                  borderRadius: 4,
                  background: `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.8)}, ${alpha(theme.palette.background.paper, 0.95)})`,
                  backdropFilter: 'blur(10px)',
                  border: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
                }}
              >
                <CardContent sx={{ p: 4 }}>
                  <Box display="flex" alignItems="center" gap={2} mb={3}>
                    <Box
                      sx={{
                        p: 1.5,
                        borderRadius: 2.5,
                        background: `linear-gradient(135deg, ${alpha(theme.palette.error.main, 0.1)}, ${alpha(theme.palette.error.main, 0.05)})`,
                        border: `1px solid ${alpha(theme.palette.error.main, 0.2)}`,
                      }}
                    >
                      <Security sx={{ color: theme.palette.error.main, fontSize: 28 }} />
                    </Box>
                    <Typography variant="h5" fontWeight={700}>
                      Account Security
                    </Typography>
                  </Box>

                  <Alert 
                    severity="info" 
                    sx={{ 
                      mb: 3,
                      borderRadius: 3,
                      border: `1px solid ${alpha(theme.palette.info.main, 0.2)}`,
                      backgroundColor: alpha(theme.palette.info.main, 0.05),
                    }}
                  >
                    Password changes and account deletion are permanent actions. Please proceed with caution.
                  </Alert>

                  <Stack spacing={2}>
                    <Button
                      variant="outlined"
                      color="primary"
                      startIcon={<LockReset />}
                      onClick={() => {
                        console.log('Password change not yet implemented');
                      }}
                      fullWidth
                      sx={{ 
                        justifyContent: 'flex-start', 
                        py: 1.5,
                        borderRadius: 3,
                        textTransform: 'none',
                        fontWeight: 600,
                        border: `1.5px solid ${alpha(theme.palette.primary.main, 0.3)}`,
                        '&:hover': {
                          backgroundColor: alpha(theme.palette.primary.main, 0.1),
                          border: `1.5px solid ${theme.palette.primary.main}`,
                        },
                      }}
                    >
                      Change Password
                    </Button>
                    
                    <Divider sx={{ my: 2 }} />
                    
                    <Button
                      variant="outlined"
                      color="error"
                      startIcon={<Delete />}
                      onClick={() => setDeleteDialogOpen(true)}
                      fullWidth
                      sx={{ 
                        justifyContent: 'flex-start', 
                        py: 1.5,
                        borderRadius: 3,
                        textTransform: 'none',
                        fontWeight: 600,
                        border: `1.5px solid ${alpha(theme.palette.error.main, 0.3)}`,
                        '&:hover': {
                          backgroundColor: alpha(theme.palette.error.main, 0.1),
                          border: `1.5px solid ${theme.palette.error.main}`,
                        },
                      }}
                    >
                      Delete Account Permanently
                    </Button>
                  </Stack>
                </CardContent>
              </Card>
            </Fade>
          </Grid>

          <Grid item xs={12} md={4}>
            {/* Activity Stats */}
            <Slide direction="left" in timeout={800}>
              <Card 
                elevation={0}
                sx={{ 
                  mb: 3,
                  borderRadius: 4,
                  background: `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.8)}, ${alpha(theme.palette.background.paper, 0.95)})`,
                  backdropFilter: 'blur(10px)',
                  border: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box display="flex" alignItems="center" gap={2} mb={3}>
                    <Box
                      sx={{
                        p: 1.5,
                        borderRadius: 2.5,
                        background: `linear-gradient(135deg, ${alpha(theme.palette.success.main, 0.1)}, ${alpha(theme.palette.success.main, 0.05)})`,
                        border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`,
                      }}
                    >
                      <TrendingUp sx={{ color: theme.palette.success.main, fontSize: 24 }} />
                    </Box>
                    <Typography variant="h6" fontWeight={700}>
                      Your Activity
                    </Typography>
                  </Box>
                  
                  <Stack spacing={3}>
                    <StatsCard
                      title="Saved Jobs"
                      value={savedJobs.length}
                      icon={Bookmark}
                      color="primary"
                      onClick={() => navigate('/favorites')}
                      delay={0}
                    />
                  </Stack>
                </CardContent>
              </Card>
            </Slide>

            {/* Quick Actions */}
            <Slide direction="left" in timeout={1000}>
              <Card 
                elevation={0}
                sx={{
                  borderRadius: 4,
                  background: `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.8)}, ${alpha(theme.palette.background.paper, 0.95)})`,
                  backdropFilter: 'blur(10px)',
                  border: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
                }}
              >
                <CardContent sx={{ p: 3 }}>
                  <Box display="flex" alignItems="center" gap={2} mb={3}>
                    <Box
                      sx={{
                        p: 1.5,
                        borderRadius: 2.5,
                        background: `linear-gradient(135deg, ${alpha(theme.palette.warning.main, 0.1)}, ${alpha(theme.palette.warning.main, 0.05)})`,
                        border: `1px solid ${alpha(theme.palette.warning.main, 0.2)}`,
                      }}
                    >
                      <Settings sx={{ color: theme.palette.warning.main, fontSize: 24 }} />
                    </Box>
                    <Typography variant="h6" fontWeight={700}>
                      Quick Actions
                    </Typography>
                  </Box>
                  
                  <Stack spacing={2}>
                    {[
                      { icon: Dashboard, label: 'Go to Dashboard', path: '/dashboard' },
                      { icon: Bookmark, label: `My Saved Jobs (${savedJobs.length})`, path: '/favorites' },
                    ].map((action, index) => (
                      <Fade in timeout={1200 + index * 100} key={action.path}>
                        <Button
                          variant="outlined"
                          startIcon={<action.icon />}
                          onClick={() => navigate(action.path)}
                          fullWidth
                          sx={{
                            justifyContent: 'flex-start',
                            py: 1.5,
                            px: 3,
                            borderRadius: 3,
                            textTransform: 'none',
                            fontWeight: 600,
                            border: `1.5px solid ${alpha(theme.palette.divider, 0.2)}`,
                            backgroundColor: alpha(theme.palette.background.paper, 0.5),
                            transition: 'all 0.3s ease',
                            '&:hover': {
                              backgroundColor: alpha(theme.palette.primary.main, 0.1),
                              border: `1.5px solid ${alpha(theme.palette.primary.main, 0.3)}`,
                              transform: 'translateX(4px)',
                            },
                          }}
                        >
                          {action.label}
                        </Button>
                      </Fade>
                    ))}
                  </Stack>
                </CardContent>
              </Card>
            </Slide>
          </Grid>
        </Grid>

        {/* Delete Confirmation Dialog */}
        <Dialog
          open={deleteDialogOpen}
          onClose={() => setDeleteDialogOpen(false)}
          maxWidth="sm"
          fullWidth
          PaperProps={{
            sx: {
              borderRadius: 4,
              background: `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.95)}, ${alpha(theme.palette.background.paper, 1)})`,
              backdropFilter: 'blur(20px)',
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            },
          }}
        >
          <DialogTitle 
            sx={{ 
              color: 'error.main', 
              fontWeight: 700,
              fontSize: '1.5rem',
              pb: 2,
              display: 'flex',
              alignItems: 'center',
              gap: 2,
            }}
          >
            <Warning sx={{ fontSize: 32 }} />
            Delete Account Permanently?
          </DialogTitle>
          <DialogContent sx={{ pb: 2 }}>
            <DialogContentText sx={{ fontSize: '1rem', lineHeight: 1.6, mb: 3 }}>
              This action cannot be undone. All your data including saved jobs, 
              application history, and account information will be permanently deleted.
            </DialogContentText>
            <Alert 
              severity="error" 
              sx={{ 
                borderRadius: 3,
                border: `1px solid ${alpha(theme.palette.error.main, 0.2)}`,
                backgroundColor: alpha(theme.palette.error.main, 0.05),
              }}
            >
              <Typography fontWeight={600}>Warning:</Typography>
              This will immediately log you out and delete all your data.
            </Alert>
          </DialogContent>
          <DialogActions sx={{ p: 3, gap: 2 }}>
            <Button 
              onClick={() => setDeleteDialogOpen(false)}
              variant="outlined"
              sx={{ 
                flex: 1,
                py: 1.5,
                borderRadius: 3,
                fontWeight: 600,
                textTransform: 'none',
                border: `1.5px solid ${alpha(theme.palette.divider, 0.3)}`,
                '&:hover': {
                  backgroundColor: alpha(theme.palette.action.hover, 0.1),
                },
              }}
            >
              Cancel
            </Button>
            <Button 
              onClick={handleDelete} 
              color="error" 
              variant="contained"
              sx={{ 
                flex: 1,
                py: 1.5,
                borderRadius: 3,
                fontWeight: 700,
                textTransform: 'none',
                background: `linear-gradient(135deg, ${theme.palette.error.main}, ${theme.palette.error.dark})`,
                boxShadow: `0 6px 20px ${alpha(theme.palette.error.main, 0.4)}`,
                '&:hover': {
                  boxShadow: `0 8px 25px ${alpha(theme.palette.error.main, 0.5)}`,
                },
              }}
            >
              Delete My Account
            </Button>
          </DialogActions>
        </Dialog>

        {/* Success Snackbar */}
        <Snackbar
          open={snackbarOpen}
          autoHideDuration={4000}
          onClose={() => setSnackbarOpen(false)}
          anchorOrigin={{ vertical: 'top', horizontal: 'center' }}
        >
          <Alert 
            severity="success" 
            onClose={() => setSnackbarOpen(false)}
            sx={{
              borderRadius: 3,
              fontWeight: 600,
              border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`,
              backgroundColor: alpha(theme.palette.success.main, 0.1),
              '& .MuiAlert-icon': {
                fontSize: '1.5rem',
              },
            }}
          >
            {success}
          </Alert>
        </Snackbar>
      </Container>
    </Box>
  );
};

export default ProfilePage;