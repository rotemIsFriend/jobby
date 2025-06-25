import React, { useState } from 'react';
import {
  Box,
  Button,
  Typography,
  TextField,
  Stack,
  useTheme,
  Fade,
  IconButton,
  alpha,
  Slide,
  Zoom,
  InputAdornment,
  CircularProgress,
} from '@mui/material';
import {
  ArrowBack,
  Email,
  Lock,
  Person,
  AccountCircle,
  Visibility,
  VisibilityOff,
  CheckCircleOutline,
} from '@mui/icons-material';
import { useAuth } from '../context/AuthContext';
import { registerUser, loginUser } from '../services/authService';
import { useNavigate } from 'react-router-dom';
import Logo from '../components/Logo';


interface FormFieldProps {
  label: string;
  value: string;
  onChange: (value: string) => void;
  type?: string;
  icon?: React.ReactNode;
  showPassword?: boolean;
  onTogglePassword?: () => void;
  delay?: number;
}

const FormField: React.FC<FormFieldProps> = ({
  label,
  value,
  onChange,
  type = 'text',
  icon,
  showPassword,
  onTogglePassword,
  delay = 0,
}) => {
  const theme = useTheme();

  return (
    <Slide direction="up" in timeout={600 + delay * 100}>
      <TextField
        label={label}
        type={showPassword !== undefined ? (showPassword ? 'text' : 'password') : type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        fullWidth
        variant="outlined"
        InputProps={{
          startAdornment: icon && (
            <InputAdornment position="start">
              {icon}
            </InputAdornment>
          ),
          endAdornment: onTogglePassword && (
            <InputAdornment position="end">
              <IconButton
                onClick={onTogglePassword}
                edge="end"
                sx={{ 
                  color: theme.palette.primary.main,
                  '&:hover': { backgroundColor: alpha(theme.palette.primary.main, 0.1) }
                }}
              >
                {showPassword ? <VisibilityOff /> : <Visibility />}
              </IconButton>
            </InputAdornment>
          ),
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            backgroundColor: alpha(theme.palette.background.paper, 0.8),
            backdropFilter: 'blur(10px)',
            borderRadius: 3,
            transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
            '& fieldset': {
              borderColor: alpha(theme.palette.primary.main, 0.2),
              borderWidth: 1.5,
            },
            '&:hover fieldset': {
              borderColor: alpha(theme.palette.primary.main, 0.4),
            },
            '&.Mui-focused fieldset': {
              borderColor: theme.palette.primary.main,
              borderWidth: 2,
            },
          },
          '& .MuiInputLabel-root': {
            color: alpha(theme.palette.text.primary, 0.7),
            fontWeight: 500,
            '&.Mui-focused': {
              color: theme.palette.primary.main,
              fontWeight: 600,
            },
          },
          '& .MuiInputBase-input': {
            color: theme.palette.text.primary,
            fontWeight: 500,
          },
        }}
      />
    </Slide>
  );
};

const LoginRegisterPage: React.FC = () => {
  const [isLogin, setIsLogin] = useState(true);
  const [registrationStep, setRegistrationStep] = useState(1);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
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

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validateStep1 = () => {
    if (!fullName.trim()) {
      setError('Full name is required');
      return false;
    }
    if (!username.trim()) {
      setError('Username is required');
      return false;
    }
    if (!email.trim()) {
      setError('Email is required');
      return false;
    }
    if (!validateEmail(email)) {
      setError('Please enter a valid email address');
      return false;
    }
    return true;
  };

  const validateStep2 = () => {
    if (!password) {
      setError('Password is required');
      return false;
    }
    if (password.length < 6) {
      setError('Password must be at least 6 characters long');
      return false;
    }
    if (!confirmPassword) {
      setError('Please confirm your password');
      return false;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return false;
    }
    return true;
  };

  const handleContinue = () => {
    setError('');
    if (validateStep1()) {
      setRegistrationStep(2);
    }
  };

  const handleBack = () => {
    setError('');
    setRegistrationStep(1);
  };

  const handleSubmit = async () => {
    setError('');
    setSuccess('');
    setLoading(true);

    try {
      if (isLogin) {
        const data = await loginUser({ email, password });
        const token = data?.data?.access_token;
        if (token) {
          login(token);
          navigate('/dashboard');
        }
      } else {
        if (!validateStep2()) {
          setLoading(false);
          return;
        }
        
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
          setSuccess('Registration successful! Please log in.');
          setTimeout(() => {
            setIsLogin(true);
            setRegistrationStep(1);
          }, 2000);
        }
      }
    } catch (err: unknown) {
      let message = 'Authentication failed. Please try again.';
      
      if (err && typeof err === 'object' && 'response' in err) {
        const axiosError = err as { response?: { data?: { detail?: string; message?: string } } };
        message = axiosError.response?.data?.detail || 
                  axiosError.response?.data?.message || 
                  message;
      }
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleModeSwitch = () => {
    setIsLogin(!isLogin);
    setRegistrationStep(1);
    setError('');
    setSuccess('');
    setShowPassword(false);
    setShowConfirmPassword(false);
  };

  const renderRegistrationStep1 = () => (
    <Fade in timeout={600}>
      <Box>
        <Typography 
          variant="h5" 
          fontWeight={700}
          mb={3}
          sx={{ 
            color: theme.palette.text.primary,
            textAlign: 'center'
          }}
        >
          Start Your Journey
        </Typography>
        <Stack spacing={3}>
          <FormField
            label="Full Name"
            value={fullName}
            onChange={setFullName}
            icon={<Person sx={{ color: theme.palette.primary.main }} />}
            delay={0}
          />
          <FormField
            label="Username"
            value={username}
            onChange={setUsername}
            icon={<AccountCircle sx={{ color: theme.palette.primary.main }} />}
            delay={1}
          />
          <FormField
            label="Email Address"
            value={email}
            onChange={setEmail}
            type="email"
            icon={<Email sx={{ color: theme.palette.primary.main }} />}
            delay={2}
          />
          
          <Slide direction="up" in timeout={900}>
            <Button
              variant="contained"
              onClick={handleContinue}
              fullWidth
              size="large"
              disabled={loading}
              sx={{
                py: 1.8,
                fontWeight: 700,
                fontSize: '1.1rem',
                borderRadius: 3,
                textTransform: 'none',
                background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.4)}`,
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: `0 8px 25px ${alpha(theme.palette.primary.main, 0.5)}`,
                },
                '&:active': {
                  transform: 'translateY(0)',
                },
              }}
            >
              Continue
            </Button>
          </Slide>

          {error && (
            <Zoom in>
              <Typography 
                color="error" 
                fontSize={14}
                sx={{ 
                  textAlign: 'center',
                  fontWeight: 500,
                  p: 1,
                  backgroundColor: alpha(theme.palette.error.main, 0.1),
                  borderRadius: 2,
                  border: `1px solid ${alpha(theme.palette.error.main, 0.2)}`,
                }}
              >
                {error}
              </Typography>
            </Zoom>
          )}

          <Slide direction="up" in timeout={1000}>
            <Button
              variant="text"
              onClick={handleModeSwitch}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                color: theme.palette.primary.main,
                '&:hover': {
                  backgroundColor: alpha(theme.palette.primary.main, 0.1),
                },
              }}
            >
              Already have an account? Sign In
            </Button>
          </Slide>
        </Stack>
      </Box>
    </Fade>
  );

  const renderRegistrationStep2 = () => (
    <Fade in timeout={600}>
      <Box>
        <Box display="flex" alignItems="center" mb={3}>
          <IconButton
            onClick={handleBack}
            sx={{
              mr: 2,
              p: 1,
              backgroundColor: alpha(theme.palette.primary.main, 0.1),
              color: theme.palette.primary.main,
              '&:hover': {
                backgroundColor: alpha(theme.palette.primary.main, 0.2),
                transform: 'translateX(-2px)',
              },
              transition: 'all 0.3s ease',
            }}
          >
            <ArrowBack />
          </IconButton>
          <Typography 
            variant="h5" 
            fontWeight={700}
            sx={{ color: theme.palette.text.primary }}
          >
            Secure Your Account
          </Typography>
        </Box>

        <Stack spacing={3}>
          <FormField
            label="Password"
            value={password}
            onChange={setPassword}
            icon={<Lock sx={{ color: theme.palette.primary.main }} />}
            showPassword={showPassword}
            onTogglePassword={() => setShowPassword(!showPassword)}
            delay={0}
          />
          <FormField
            label="Confirm Password"
            value={confirmPassword}
            onChange={setConfirmPassword}
            icon={<Lock sx={{ color: theme.palette.primary.main }} />}
            showPassword={showConfirmPassword}
            onTogglePassword={() => setShowConfirmPassword(!showConfirmPassword)}
            delay={1}
          />

          <Slide direction="up" in timeout={800}>
            <Button
              variant="contained"
              onClick={handleSubmit}
              fullWidth
              size="large"
              disabled={loading}
              sx={{
                py: 1.8,
                fontWeight: 700,
                fontSize: '1.1rem',
                borderRadius: 3,
                textTransform: 'none',
                background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.4)}`,
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: `0 8px 25px ${alpha(theme.palette.primary.main, 0.5)}`,
                },
                '&:active': {
                  transform: 'translateY(0)',
                },
              }}
            >
              {loading ? (
                <CircularProgress size={24} sx={{ color: 'white' }} />
              ) : (
                'Create Account'
              )}
            </Button>
          </Slide>

          {error && (
            <Zoom in>
              <Typography
                color="error"
                fontSize={14}
                sx={{
                  textAlign: 'center',
                  fontWeight: 500,
                  p: 1,
                  backgroundColor: alpha(theme.palette.error.main, 0.1),
                  borderRadius: 2,
                  border: `1px solid ${alpha(theme.palette.error.main, 0.2)}`,
                }}
              >
                {error}
              </Typography>
            </Zoom>
          )}

          {success && (
            <Zoom in>
              <Typography
                color="success.main"
                fontSize={14}
                sx={{
                  textAlign: 'center',
                  fontWeight: 500,
                  p: 1,
                  backgroundColor: alpha(theme.palette.success.main, 0.1),
                  borderRadius: 2,
                  border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 1,
                }}
              >
                <CheckCircleOutline sx={{ fontSize: 18 }} />
                {success}
              </Typography>
            </Zoom>
          )}

          <Slide direction="up" in timeout={900}>
            <Button
              variant="text"
              onClick={handleModeSwitch}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                color: theme.palette.primary.main,
                '&:hover': {
                  backgroundColor: alpha(theme.palette.primary.main, 0.1),
                },
              }}
            >
              Already have an account? Sign In
            </Button>
          </Slide>
        </Stack>
      </Box>
    </Fade>
  );

  const renderLogin = () => (
    <Fade in timeout={600}>
      <Box>
        <Typography
          variant="h5"
          fontWeight={700}
          mb={3}
          sx={{
            color: theme.palette.text.primary,
            textAlign: 'center'
          }}
        >
          Welcome Back
        </Typography>

        <Stack spacing={3}>
          <FormField
            label="Email Address"
            value={email}
            onChange={setEmail}
            type="email"
            icon={<Email sx={{ color: theme.palette.primary.main }} />}
            delay={0}
          />
          <FormField
            label="Password"
            value={password}
            onChange={setPassword}
            icon={<Lock sx={{ color: theme.palette.primary.main }} />}
            showPassword={showPassword}
            onTogglePassword={() => setShowPassword(!showPassword)}
            delay={1}
          />

          <Slide direction="up" in timeout={800}>
            <Button
              variant="contained"
              onClick={handleSubmit}
              fullWidth
              size="large"
              disabled={loading}
              sx={{
                py: 1.8,
                fontWeight: 700,
                fontSize: '1.1rem',
                borderRadius: 3,
                textTransform: 'none',
                background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`,
                boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.4)}`,
                transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                '&:hover': {
                  transform: 'translateY(-2px)',
                  boxShadow: `0 8px 25px ${alpha(theme.palette.primary.main, 0.5)}`,
                },
                '&:active': {
                  transform: 'translateY(0)',
                },
              }}
            >
              {loading ? (
                <CircularProgress size={24} sx={{ color: 'white' }} />
              ) : (
                'Sign In'
              )}
            </Button>
          </Slide>

          {error && (
            <Zoom in>
              <Typography
                color="error"
                fontSize={14}
                sx={{
                  textAlign: 'center',
                  fontWeight: 500,
                  p: 1,
                  backgroundColor: alpha(theme.palette.error.main, 0.1),
                  borderRadius: 2,
                  border: `1px solid ${alpha(theme.palette.error.main, 0.2)}`,
                }}
              >
                {error}
              </Typography>
            </Zoom>
          )}

          {success && (
            <Zoom in>
              <Typography
                color="success.main"
                fontSize={14}
                sx={{
                  textAlign: 'center',
                  fontWeight: 500,
                  p: 1,
                  backgroundColor: alpha(theme.palette.success.main, 0.1),
                  borderRadius: 2,
                  border: `1px solid ${alpha(theme.palette.success.main, 0.2)}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: 1,
                }}
              >
                <CheckCircleOutline sx={{ fontSize: 18 }} />
                {success}
              </Typography>
            </Zoom>
          )}

          <Slide direction="up" in timeout={900}>
            <Button
              variant="text"
              onClick={handleModeSwitch}
              sx={{
                textTransform: 'none',
                fontWeight: 600,
                color: theme.palette.primary.main,
                '&:hover': {
                  backgroundColor: alpha(theme.palette.primary.main, 0.1),
                },
              }}
            >
              Do not have an account? Sign Up
            </Button>
          </Slide>
        </Stack>
      </Box>
    </Fade>
  );

  const renderWelcomePanel = (isLoginMode: boolean) => (
    <Fade in timeout={800}>
      <Box
        sx={{
          width: '100%',
          height: '100%',
          background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
          color: 'white',
          p: 4,
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          textAlign: 'center',
          position: 'relative',
          overflow: 'hidden',
          '&::before': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'radial-gradient(circle at 30% 70%, rgba(255,255,255,0.1) 0%, transparent 50%)',
          },
          '&::after': {
            content: '""',
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'radial-gradient(circle at 70% 30%, rgba(255,255,255,0.05) 0%, transparent 50%)',
          },
        }}
      >
        <Box sx={{ position: 'relative', zIndex: 1 }}>
          <Zoom in timeout={1000}>
            <Box mb={3}>
              <Logo variant="icon" size={64} /> {/* Reduced from 80 */}
            </Box>
          </Zoom>

          <Slide direction="up" in timeout={1200}>
            <Typography variant="h3" fontWeight={800} mb={2} sx={{ fontSize: { xs: '2rem', md: '2.5rem' } }}>
              {isLoginMode ? 'Welcome Back!' : 'Join Jobby!'}
            </Typography>
          </Slide>

          <Slide direction="up" in timeout={1400}>
            <Typography variant="h6" sx={{ fontSize: { xs: '1rem', md: '1.2rem' }, opacity: 0.9, maxWidth: 400, mx: 'auto', lineHeight: 1.6 }}>
              {isLoginMode
                ? 'Access your personalized dashboard, saved jobs, and AI-powered recommendations to accelerate your career journey.'
                : 'Discover amazing remote opportunities tailored just for you. Your dream job is waiting.'}
            </Typography>
          </Slide>
        </Box>
      </Box>
    </Fade>
  );

  return (
    <Box
      display="flex"
      justifyContent="center"
      alignItems="center"
      minHeight="100vh"
      sx={{
        background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.05)}, ${alpha(theme.palette.secondary.main, 0.05)})`,
        px: { xs: 1, sm: 2 },
        py: { xs: 2, sm: 3 },
      }}
    >
      <Zoom in timeout={600}>
        <Box
          sx={{
            width: '100%',
            maxWidth: { xs: '100%', sm: 900, md: 1000 }, // Reduced from 1100
            height: { xs: 'auto', md: 580 }, // Reduced from 650
            display: 'flex',
            flexDirection: { xs: 'column', md: 'row' },
            borderRadius: 4,
            overflow: 'hidden',
            position: 'relative',
            backgroundColor: theme.palette.background.paper,
            backdropFilter: 'blur(20px)',
            border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
            boxShadow: `0 20px 60px ${alpha(theme.palette.primary.main, 0.15)}`,
            // Ensure it fits within viewport
            maxHeight: { xs: 'auto', md: '90vh' },
          }}
        >
          {/* Left Panel */}
          <Box
            sx={{
              width: { xs: '100%', md: '50%' },
              minHeight: { xs: 250, md: 'auto' }, // Reduced from 300
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {isLogin 
              ? renderWelcomePanel(true)
              : (
                <Box sx={{ p: { xs: 3, sm: 4 }, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <Fade in timeout={600}>
                    <Box textAlign="center" mb={4}>
                      <Zoom in timeout={800}>
                        <Box mb={2}>
                          <Logo variant="full" size={160} /> {/* Reduced from 200 */}
                        </Box>
                      </Zoom>
                      <Typography variant="h6" color="text.secondary" fontWeight={500}>
                        Your next remote job is just a click away
                      </Typography>
                    </Box>
                  </Fade>
                  {registrationStep === 1 ? renderRegistrationStep1() : renderRegistrationStep2()}
                </Box>
              )
            }
          </Box>

          {/* Right Panel */}
          <Box
            sx={{
              width: { xs: '100%', md: '50%' },
              minHeight: { xs: 250, md: 'auto' }, // Reduced from 300
              position: 'relative',
              overflow: 'hidden',
            }}
          >
            {isLogin 
              ? (
                <Box sx={{ p: { xs: 3, sm: 4 }, height: '100%', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                  <Fade in timeout={600}>
                    <Box textAlign="center" mb={4}>
                      <Zoom in timeout={800}>
                        <Box mb={2}>
                          <Logo variant="full" size={160} /> {/* Reduced from 200 */}
                        </Box>
                      </Zoom>
                      <Typography variant="h6" color="text.secondary" fontWeight={500}>
                        Your next remote job is just a click away
                      </Typography>
                    </Box>
                  </Fade>
                  {renderLogin()}
                </Box>
              )
              : renderWelcomePanel(false)
            }
          </Box>
        </Box>
      </Zoom>
    </Box>
  );
};

export default LoginRegisterPage;