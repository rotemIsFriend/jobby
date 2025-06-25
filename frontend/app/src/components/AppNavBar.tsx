import React, { useContext, useState, useEffect } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Stack,
  IconButton,
  Box,
  Avatar,
  Menu,
  MenuItem,
  Divider,
  ListItemIcon,
  ListItemText,
  useTheme,
  useMediaQuery,
  alpha,
  Container,
  useScrollTrigger,
  Zoom,
  Tooltip,
  BottomNavigation,
  BottomNavigationAction,
  Paper,
  Badge,
  Skeleton,
} from '@mui/material';
import { useNavigate, useLocation } from 'react-router-dom';
import Logo from './Logo';
import { useAuth } from '../context/AuthContext';
import { ColorModeContext } from '../context/ColorModeContext';
import {
  Dashboard,
  Work,
  Favorite,
  Person,
  Logout,
  DarkMode,
  LightMode,
  KeyboardArrowDown,
} from '@mui/icons-material';
import apiBase from '../config/apiBase';

interface NavItem {
  label: string;
  path: string;
  icon: React.ReactNode;
}

interface UserProfile {
  full_name: string;
  username: string;
  email: string;
  saved_jobs_count?: number;
}

const AppNavBar: React.FC = () => {
  const { isAuthenticated, logout, token } = useAuth();
  const { toggleColorMode, mode } = useContext(ColorModeContext);
  const navigate = useNavigate();
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  
  // State
  const [anchorEl, setAnchorEl] = useState<null | HTMLElement>(null);
  const [user, setUser] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [savedJobsCount, setSavedJobsCount] = useState(0);

  // Scroll detection for glass effect
  const trigger = useScrollTrigger({
    disableHysteresis: true,
    threshold: 50,
  });

  // Fetch user profile data - REAL DATA FROM BACKEND
  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!isAuthenticated || !token) {
        setLoading(false);
        return;
      }

      try {
        const response = await apiBase.get('/users/profile', {
          headers: { Authorization: `Bearer ${token}` }
        });
        
        const userData = response.data?.data;
        if (userData) {
          setUser({
            full_name: userData.full_name || userData.username || 'User',
            username: userData.username || 'user',
            email: userData.email || '',
            saved_jobs_count: userData.stats?.saved_jobs_count || 0
          });
          setSavedJobsCount(userData.stats?.saved_jobs_count || 0);
        }
      } catch (error) {
        console.error('Failed to fetch user profile:', error);
        // Fallback to basic user data
        setUser({
          full_name: 'User',
          username: 'user',
          email: '',
          saved_jobs_count: 0
        });
      } finally {
        setLoading(false);
      }
    };

    fetchUserProfile();
  }, [isAuthenticated, token]);

  // Navigation items with live badges
  const navItems: NavItem[] = [
    { label: 'Dashboard', path: '/dashboard', icon: <Dashboard /> },
    { label: 'Jobs', path: '/jobs', icon: <Work /> },
    { 
      label: 'Favorites', 
      path: '/favorites', 
      icon: (
        <Badge badgeContent={savedJobsCount} color="primary" max={99}>
          <Favorite />
        </Badge>
      )
    },
  ];

  const handleLogout = () => {
    logout();
    navigate('/login');
    setAnchorEl(null);
  };

  const handleProfileMenuOpen = (event: React.MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleProfileMenuClose = () => {
    setAnchorEl(null);
  };

  const isActive = (path: string) => location.pathname === path;

  const getUserInitials = () => {
    if (!user) return 'U';
    if (user.full_name) {
      return user.full_name.split(' ').map(name => name[0]).join('').toUpperCase();
    }
    return user.username[0].toUpperCase();
  };

  const getUserDisplayName = () => {
    if (!user) return 'User';
    return user.full_name || user.username || 'User';
  };

  // Mobile bottom navigation
  if (isMobile && isAuthenticated) {
    return (
      <>
        {/* Compact top bar for mobile */}
        <AppBar
          position="fixed"
          elevation={0}
          sx={{
            background: trigger
              ? alpha(theme.palette.background.paper, 0.95)
              : 'transparent',
            backdropFilter: trigger ? 'blur(20px)' : 'none',
            borderBottom: trigger ? `1px solid ${alpha(theme.palette.divider, 0.1)}` : 'none',
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          }}
        >
          <Toolbar variant="dense" sx={{ justifyContent: 'space-between', minHeight: 56 }}>
            <Logo variant="icon" size={32} />
            <Typography
              variant="h6"
              sx={{
                fontWeight: 800,
                background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                backgroundClip: 'text',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                letterSpacing: '-0.02em',
              }}
            >
              Jobby
            </Typography>
            
            <Stack direction="row" spacing={1} alignItems="center">
              <IconButton 
                onClick={toggleColorMode} 
                size="small"
                sx={{
                  transition: 'transform 0.3s ease',
                  '&:hover': { transform: 'rotate(180deg)' }
                }}
              >
                {mode === 'light' ? <DarkMode /> : <LightMode />}
              </IconButton>
              
              {loading ? (
                <Skeleton variant="circular" width={32} height={32} />
              ) : (
                <IconButton onClick={handleProfileMenuOpen} size="small">
                  <Avatar 
                    sx={{ 
                      width: 32, 
                      height: 32,
                      backgroundColor: theme.palette.primary.main,
                      fontSize: '0.875rem',
                      fontWeight: 600,
                    }}
                  >
                    {getUserInitials()}
                  </Avatar>
                </IconButton>
              )}
            </Stack>
          </Toolbar>
        </AppBar>

        {/* Enhanced Bottom Navigation */}
        <Paper
          sx={{
            position: 'fixed',
            bottom: 0,
            left: 0,
            right: 0,
            zIndex: 1200,
            borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
          }}
          elevation={8}
        >
          <BottomNavigation
            value={location.pathname}
            onChange={(event, newValue) => navigate(newValue)}
            sx={{
              background: alpha(theme.palette.background.paper, 0.95),
              backdropFilter: 'blur(20px)',
              height: 70,
              '& .MuiBottomNavigationAction-root': {
                minWidth: 'auto',
                padding: '8px 12px',
                transition: 'all 0.2s ease',
                '&.Mui-selected': {
                  transform: 'translateY(-2px)',
                  '& .MuiBottomNavigationAction-label': {
                    fontSize: '0.75rem',
                    fontWeight: 600,
                  },
                },
              },
            }}
          >
            {navItems.map((item) => (
              <BottomNavigationAction
                key={item.path}
                label={item.label}
                value={item.path}
                icon={item.icon}
                sx={{
                  color: isActive(item.path) ? theme.palette.primary.main : 'text.secondary',
                }}
              />
            ))}
            <BottomNavigationAction
              label="Profile"
              value="/profile"
              icon={<Person />}
              sx={{
                color: isActive('/profile') ? theme.palette.primary.main : 'text.secondary',
              }}
            />
          </BottomNavigation>
        </Paper>

        {/* Profile Menu */}
        <Menu
          anchorEl={anchorEl}
          open={Boolean(anchorEl)}
          onClose={handleProfileMenuClose}
          transformOrigin={{ horizontal: 'right', vertical: 'top' }}
          anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
          PaperProps={{
            sx: {
              mt: 1.5,
              minWidth: 220,
              background: alpha(theme.palette.background.paper, 0.95),
              backdropFilter: 'blur(20px)',
              border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
              boxShadow: `0 8px 32px ${alpha(theme.palette.common.black, 0.12)}`,
            },
          }}
        >
          {!loading && user && (
            <Box sx={{ px: 2, py: 1.5 }}>
              <Typography variant="subtitle2" fontWeight={600}>
                {getUserDisplayName()}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {user.email}
              </Typography>
              {savedJobsCount > 0 && (
                <Typography variant="caption" display="block" color="primary.main">
                  {savedJobsCount} saved jobs
                </Typography>
              )}
            </Box>
          )}
          <Divider />
          <MenuItem onClick={() => { navigate('/profile'); handleProfileMenuClose(); }}>
            <ListItemIcon><Person fontSize="small" /></ListItemIcon>
            <ListItemText>Profile Settings</ListItemText>
          </MenuItem>
          <MenuItem onClick={handleLogout}>
            <ListItemIcon><Logout fontSize="small" /></ListItemIcon>
            <ListItemText>Logout</ListItemText>
          </MenuItem>
        </Menu>
      </>
    );
  }

  // Enhanced Desktop Navigation
  return (
    <>
      <AppBar
        position="fixed"
        elevation={0}
        sx={{
          background: trigger
            ? alpha(theme.palette.background.paper, 0.95)
            : 'transparent',
          backdropFilter: trigger ? 'blur(20px)' : 'none',
          borderBottom: trigger ? `1px solid ${alpha(theme.palette.divider, 0.1)}` : 'none',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          boxShadow: trigger ? `0 4px 20px ${alpha(theme.palette.common.black, 0.08)}` : 'none',
        }}
      >
        <Container maxWidth="xl">
          <Toolbar disableGutters sx={{ height: 70 }}>
            {/* Enhanced Logo */}
            <Box
              onClick={() => navigate('/dashboard')}
              sx={{
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                mr: 4,
                transition: 'transform 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  transform: 'scale(1.05)',
                },
                '&:active': {
                  transform: 'scale(0.95)',
                },
              }}
            >
              <Typography
                variant="h5"
                sx={{
                  fontWeight: 800,
                  background: `linear-gradient(135deg, ${theme.palette.primary.main} 0%, ${theme.palette.secondary.main} 100%)`,
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                  letterSpacing: '-0.02em',
                }}
              >
                Jobby
              </Typography>
            </Box>

            {/* Enhanced Navigation Items */}
            {isAuthenticated && (
              <Stack direction="row" spacing={1} sx={{ flexGrow: 1 }}>
                {navItems.map((item) => (
                  <Button
                    key={item.path}
                    onClick={() => navigate(item.path)}
                    startIcon={item.icon}
                    sx={{
                      px: 3,
                      py: 1.5,
                      borderRadius: 3,
                      color: isActive(item.path) 
                        ? theme.palette.primary.main 
                        : theme.palette.text.primary,
                      backgroundColor: isActive(item.path)
                        ? alpha(theme.palette.primary.main, 0.08)
                        : 'transparent',
                      fontWeight: isActive(item.path) ? 600 : 500,
                      position: 'relative',
                      overflow: 'hidden',
                      transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                      '&:hover': {
                        backgroundColor: alpha(theme.palette.primary.main, 0.08),
                        transform: 'translateY(-1px)',
                        boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.15)}`,
                      },
                      '&:active': {
                        transform: 'scale(0.98)',
                      },
                      '&::after': {
                        content: '""',
                        position: 'absolute',
                        bottom: 0,
                        left: '50%',
                        width: isActive(item.path) ? '80%' : '0%',
                        height: 3,
                        background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                        transform: 'translateX(-50%)',
                        transition: 'width 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                        borderRadius: '3px 3px 0 0',
                      },
                      '&:hover::after': {
                        width: '80%',
                      },
                    }}
                  >
                    {item.label}
                  </Button>
                ))}
              </Stack>
            )}

            {/* Right Side Actions */}
            <Stack direction="row" spacing={2} alignItems="center">
              {/* Theme Toggle with enhanced animation */}
              <Tooltip title={`Switch to ${mode === 'light' ? 'dark' : 'light'} mode`}>
                <IconButton
                  onClick={toggleColorMode}
                  sx={{
                    width: 44,
                    height: 44,
                    backgroundColor: alpha(theme.palette.primary.main, 0.08),
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                      backgroundColor: alpha(theme.palette.primary.main, 0.15),
                      transform: 'rotate(180deg) scale(1.1)',
                      boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.2)}`,
                    },
                  }}
                >
                  <Zoom in={mode === 'light'} style={{ position: 'absolute' }}>
                    <DarkMode />
                  </Zoom>
                  <Zoom in={mode === 'dark'} style={{ position: 'absolute' }}>
                    <LightMode />
                  </Zoom>
                </IconButton>
              </Tooltip>

              {/* Enhanced User Menu */}
              {isAuthenticated && (
                <Box>
                  {loading ? (
                    <Skeleton variant="rounded" width={120} height={40} />
                  ) : (
                    <Button
                      onClick={handleProfileMenuOpen}
                      sx={{
                        borderRadius: 25,
                        px: 2,
                        py: 1,
                        backgroundColor: alpha(theme.palette.primary.main, 0.08),
                        transition: 'all 0.2s cubic-bezier(0.4, 0, 0.2, 1)',
                        '&:hover': {
                          backgroundColor: alpha(theme.palette.primary.main, 0.15),
                          transform: 'translateY(-1px)',
                          boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.2)}`,
                        },
                      }}
                      endIcon={<KeyboardArrowDown />}
                    >
                      <Avatar
                        sx={{
                          width: 32,
                          height: 32,
                          mr: 1.5,
                          backgroundColor: theme.palette.primary.main,
                          fontSize: '0.875rem',
                          fontWeight: 600,
                        }}
                      >
                        {getUserInitials()}
                      </Avatar>
                      <Box sx={{ display: { xs: 'none', sm: 'block' }, textAlign: 'left' }}>
                        <Typography variant="body2" fontWeight={600} noWrap>
                          {getUserDisplayName()}
                        </Typography>
                        {savedJobsCount > 0 && (
                          <Typography variant="caption" color="primary.main">
                            {savedJobsCount} saved
                          </Typography>
                        )}
                      </Box>
                    </Button>
                  )}
                  
                  <Menu
                    anchorEl={anchorEl}
                    open={Boolean(anchorEl)}
                    onClose={handleProfileMenuClose}
                    transformOrigin={{ horizontal: 'right', vertical: 'top' }}
                    anchorOrigin={{ horizontal: 'right', vertical: 'bottom' }}
                    PaperProps={{
                      sx: {
                        mt: 1.5,
                        minWidth: 240,
                        background: alpha(theme.palette.background.paper, 0.95),
                        backdropFilter: 'blur(20px)',
                        border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
                        boxShadow: `0 8px 32px ${alpha(theme.palette.common.black, 0.12)}`,
                        borderRadius: 3,
                      },
                    }}
                  >
                    {user && (
                      <Box sx={{ px: 3, py: 2 }}>
                        <Typography variant="subtitle1" fontWeight={600}>
                          {getUserDisplayName()}
                        </Typography>
                        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>
                          {user.email}
                        </Typography>
                        {savedJobsCount > 0 && (
                          <Typography variant="caption" color="primary.main" fontWeight={500}>
                            {savedJobsCount} saved jobs
                          </Typography>
                        )}
                      </Box>
                    )}
                    <Divider />
                    <MenuItem 
                      onClick={() => { navigate('/profile'); handleProfileMenuClose(); }}
                      sx={{ py: 1.5, px: 3 }}
                    >
                      <ListItemIcon><Person fontSize="small" /></ListItemIcon>
                      <ListItemText>Profile Settings</ListItemText>
                    </MenuItem>
                    <Divider />
                    <MenuItem 
                      onClick={handleLogout}
                      sx={{ py: 1.5, px: 3, color: 'error.main' }}
                    >
                      <ListItemIcon><Logout fontSize="small" color="error" /></ListItemIcon>
                      <ListItemText>Logout</ListItemText>
                    </MenuItem>
                  </Menu>
                </Box>
              )}

              {/* Enhanced Login Button for non-authenticated users */}
              {!isAuthenticated && (
                <Button
                  variant="contained"
                  onClick={() => navigate('/login')}
                  sx={{
                    borderRadius: 25,
                    px: 3,
                    py: 1.5,
                    background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                    boxShadow: 'none',
                    fontWeight: 600,
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    '&:hover': {
                      boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.3)}`,
                      transform: 'translateY(-2px)',
                    },
                  }}
                >
                  Get Started
                </Button>
              )}
            </Stack>
          </Toolbar>
        </Container>
      </AppBar>
      
      {/* Spacer to push content below navbar */}
      <Toolbar sx={{ height: 70 }} />
    </>
  );
};

export default AppNavBar;