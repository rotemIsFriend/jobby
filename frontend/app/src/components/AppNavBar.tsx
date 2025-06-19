import React, { useContext, useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Button,
  Stack,
  IconButton,
  Box,
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ColorModeContext } from '../context/ColorModeContext';
import {
  Menu,
  Dashboard,
  Favorite,
  Person,
  Logout,
  Login,
  AppRegistration,
  DarkMode,
  LightMode,
} from '@mui/icons-material';

const AppNavBar: React.FC = () => {
  const { isAuthenticated, logout } = useAuth();
  const { toggleColorMode, mode } = useContext(ColorModeContext);
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [drawerOpen, setDrawerOpen] = useState(false);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const navItems = isAuthenticated
    ? [
        { label: 'Dashboard', icon: <Dashboard />, action: () => navigate('/dashboard') },
        { label: 'Favorites', icon: <Favorite />, action: () => navigate('/favorites') },
        { label: 'Profile', icon: <Person />, action: () => navigate('/profile') },
        { label: 'Logout', icon: <Logout />, action: handleLogout },
      ]
    : [
        { label: 'Login', icon: <Login />, action: () => navigate('/login') },
        { label: 'Register', icon: <AppRegistration />, action: () => navigate('/register') },
      ];

  return (
    <>
      <AppBar
        position="static"
        elevation={0}
        sx={{
          backdropFilter: 'blur(8px)',
          backgroundColor: 'rgba(255,255,255,0.85)',
          color: 'text.primary',
          borderBottom: '1px solid rgba(0,0,0,0.1)',
          px: 2,
          ...(mode === 'dark' && {
            backgroundColor: 'rgba(30,30,30,0.85)',
            borderBottom: '1px solid rgba(255,255,255,0.1)',
          }),
        }}
      >
        <Toolbar sx={{ justifyContent: 'space-between' }}>
          <Box
          onClick={() => navigate('/')}
          sx={{ cursor: 'pointer', display: 'flex', alignItems: 'center' }}
          >
            <img src="/logo.svg" alt="Jobby Logo" style={{ height: 36 }} />
            </Box>

          {isMobile ? (
            <IconButton color="inherit" onClick={() => setDrawerOpen(true)}>
              <Menu />
            </IconButton>
          ) : (
            <Stack direction="row" spacing={1} alignItems="center">
              {navItems.map((item) => (
                <Button
                  key={item.label}
                  color="inherit"
                  startIcon={item.icon}
                  onClick={item.action}
                >
                  {item.label}
                </Button>
              ))}
              <IconButton onClick={toggleColorMode} color="inherit">
                {mode === 'light' ? <DarkMode /> : <LightMode />}
              </IconButton>
            </Stack>
          )}
        </Toolbar>
      </AppBar>

      {/* Drawer למובייל */}
      <Drawer anchor="left" open={drawerOpen} onClose={() => setDrawerOpen(false)}>
        <Box sx={{ width: 250 }} role="presentation" onClick={() => setDrawerOpen(false)}>
          <List>
            {navItems.map((item) => (
              <ListItem key={item.label} disablePadding>
                <ListItemButton onClick={item.action}>
                  <ListItemIcon>{item.icon}</ListItemIcon>
                  <ListItemText primary={item.label} />
                </ListItemButton>
              </ListItem>
            ))}
          </List>
          <Divider />
          <List>
            <ListItem disablePadding>
              <ListItemButton onClick={toggleColorMode}>
                <ListItemIcon>
                  {mode === 'light' ? <DarkMode /> : <LightMode />}
                </ListItemIcon>
                <ListItemText primary="Toggle theme" />
              </ListItemButton>
            </ListItem>
          </List>
        </Box>
      </Drawer>
    </>
  );
};

export default AppNavBar;
