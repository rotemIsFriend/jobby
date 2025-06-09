import React, { useState } from 'react';
import {
  Box,
  Button,
  Typography,
  TextField,
  Stack,
  useTheme,
} from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { motion, AnimatePresence } from 'motion/react';
import { registerUser, loginUser } from '../services/authService';
import { useNavigate } from 'react-router-dom';

const transition = {
  duration: 0.6,
  ease: [0.25, 0.8, 0.25, 1],
};

const inputStyle = {
  backgroundColor: '#fff',
  input: {
    color: '#0d47a1',
  },
  '& .MuiOutlinedInput-root': {
    '& fieldset': {
      borderColor: '#90caf9',
    },
    '&:hover fieldset': {
      borderColor: '#42a5f5',
    },
    '&.Mui-focused fieldset': {
      borderColor: '#1976d2',
      borderWidth: 2,
    },
  },
};

const LoginRegisterPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const theme = useTheme();

  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const navigate = useNavigate();
  const { login } = useAuth();


  const handleSubmit = async () => {
  setError('');
  setSuccess('');
  try {
    if (isLogin) {
      const data = await loginUser({ email, password });
      const token = data?.data?.access_token;
      if (token) {
        login(token);
        navigate('/dashboard');
      }
    } else {
      const data = await registerUser({
        full_name: fullName,
        username,
        email,
        password,
      });
      const token = data?.data?.access_token;
      if (token) {
        login(token);
        navigate('/dashboard');
      } else {
        setSuccess('Registration successful. Please log in.');
        setTimeout(() => setIsLogin(true), 2000);
      }
    }
  } catch (err: any) {
    const message =
      err.response?.data?.detail ||
      err.response?.data?.message ||
      'Registration failed.';
    setError(message);
  }
};

  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      height="100vh"
      bgcolor={theme.palette.background.default}
      px={2}
    >
      <Box
        sx={{
          width: '100%',
          maxWidth: 1000,
          minHeight: 560,
          display: 'flex',
          flexDirection: 'row',
          boxShadow: 6,
          borderRadius: 8,
          overflow: 'hidden',
          position: 'relative',
          backgroundColor: '#fff',
        }}
      >
        {/* Left Side */}
        <Box
          sx={{
            width: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          <AnimatePresence mode="wait">
            {isLogin ? (
              <motion.div
                key="panel-left"
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -100, opacity: 0 }}
                transition={transition}
                style={{
                  width: '100%',
                  height: '100%',
                  background: 'linear-gradient(to right, #0f6fff, #1cb5e0)',
                  color: 'white',
                  padding: '3rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  textAlign: 'center',
                  borderTopLeftRadius: '2rem',
                  borderBottomLeftRadius: '2rem',
                }}
              >
                <Typography variant="h4" fontWeight={700} mb={1}>
                  Welcome Back!
                </Typography>
                <Typography variant="body1" fontSize={{ xs: 14, sm: 16 }}>
                  Log in to access your dashboard, saved jobs, and personalized recommendations.
                </Typography>
              </motion.div>
            ) : (
              <motion.div
                key="form-left"
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: -100, opacity: 0 }}
                transition={transition}
                style={{
                  width: '100%',
                  height: '100%',
                  padding: '2rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  gap: '1rem',
                }}
              >
                <Box textAlign="center">
                  <Typography
                    variant="h4"
                    fontWeight={700}
                    color="primary"
                    sx={{ fontFamily: 'sans-serif', letterSpacing: 1 }}
                  >
                    JOBBY
                  </Typography>
                  <Typography variant="subtitle2" color="textSecondary">
                    Your next remote job is just a click away
                  </Typography>
                </Box>
                <Typography variant="h6" fontWeight={600}>
                  Start your job journey
                </Typography>
                <Stack spacing={2}>
                  <TextField sx={inputStyle} label="Full Name" value={fullName} onChange={(e) => setFullName(e.target.value)} fullWidth variant="outlined" />
                  <TextField sx={inputStyle} label="Username" value={username} onChange={(e) => setUsername(e.target.value)} fullWidth variant="outlined" />
                  <TextField sx={inputStyle} label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} fullWidth variant="outlined" />
                  <TextField sx={inputStyle} label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} fullWidth variant="outlined" />
                  <TextField sx={inputStyle} label="Confirm Password" type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} fullWidth variant="outlined" />
                  <Button variant="contained" color="primary" onClick={handleSubmit} fullWidth sx={{ py: 1.25, fontWeight: 600, fontSize: '1rem', borderRadius: 4 }}>
                    SIGN UP
                  </Button>
                  {error && <Typography color="error" fontSize={14}>{error}</Typography>}
                  {success && <Typography color="success.main" fontSize={14}>{success}</Typography>}
                  <Button variant="text" onClick={() => setIsLogin(!isLogin)} sx={{ textTransform: 'none' }}>
                    Already have an account? Sign In
                  </Button>
                </Stack>
              </motion.div>
            )}
          </AnimatePresence>
        </Box>

        {/* Right Side */}
        <Box
          sx={{
            width: '50%',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          <AnimatePresence mode="wait">
            {isLogin ? (
              <motion.div
                key="form-right"
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 100, opacity: 0 }}
                transition={transition}
                style={{
                  width: '100%',
                  height: '100%',
                  padding: '2rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  gap: '1rem',
                }}
              >
                <Box textAlign="center">
                  <Typography
                    variant="h4"
                    fontWeight={700}
                    color="primary"
                    sx={{ fontFamily: 'sans-serif', letterSpacing: 1 }}
                  >
                    JOBBY
                  </Typography>
                  <Typography variant="subtitle2" color="textSecondary">
                    Your next remote job is just a click away
                  </Typography>
                </Box>
                <Typography variant="h6" fontWeight={600}>
                  Log in to your account
                </Typography>
                <Stack spacing={2}>
                  <TextField sx={inputStyle} label="Email" type="email" value={email} onChange={(e) => setEmail(e.target.value)} fullWidth variant="outlined" />
                  <TextField sx={inputStyle} label="Password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} fullWidth variant="outlined" />
                  <Button variant="contained" color="primary" onClick={handleSubmit} fullWidth sx={{ py: 1.25, fontWeight: 600, fontSize: '1rem', borderRadius: 4 }}>
                    SIGN IN
                  </Button>
                  {error && <Typography color="error" fontSize={14}>{error}</Typography>}
                  {success && <Typography color="success.main" fontSize={14}>{success}</Typography>}
                  <Button variant="text" onClick={() => setIsLogin(!isLogin)} sx={{ textTransform: 'none' }}>
                    Need an account? Sign Up
                  </Button>
                </Stack>
              </motion.div>
            ) : (
              <motion.div
                key="panel-right"
                initial={{ x: 100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: 100, opacity: 0 }}
                transition={transition}
                style={{
                  width: '100%',
                  height: '100%',
                  background: 'linear-gradient(to right, #0f6fff, #1cb5e0)',
                  color: 'white',
                  padding: '3rem',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'center',
                  textAlign: 'center',
                  borderTopRightRadius: '2rem',
                  borderBottomRightRadius: '2rem',
                }}
              >
                <Typography variant="h4" fontWeight={700} mb={1}>
                  Hello, Friend!
                </Typography>
                <Typography variant="body1" fontSize={{ xs: 14, sm: 16 }}>
                  Register with your details to start exploring smart remote job matches tailored for you.
                </Typography>
              </motion.div>
            )}
          </AnimatePresence>
        </Box>
      </Box>
    </Box>
  );
};

export default LoginRegisterPage;
