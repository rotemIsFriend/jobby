import React, { useState } from 'react';
import {
  Container,
  Typography,
  TextField,
  Button,
  Box,
  Paper,
  Snackbar,
} from '@mui/material';
import MuiAlert, { AlertColor } from '@mui/material/Alert';
import { useNavigate } from 'react-router-dom';
import { registerUser } from '../config/apiRoutes';

const Alert = React.forwardRef(function Alert(props: any, ref) {
  return <MuiAlert elevation={6} ref={ref} variant="filled" {...props} />;
});

const RegisterPage: React.FC = () => {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [usernameError, setUsernameError] = useState('');
  const [emailError, setEmailError] = useState('');
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMessage, setSnackbarMessage] = useState('');
  const [snackbarSeverity, setSnackbarSeverity] = useState<AlertColor>('error');
  const navigate = useNavigate();

  const handleRegister = async () => {
    setUsernameError('');
    setEmailError('');
    setSnackbarOpen(false);
    try {
      const response = await registerUser({ username, email, password });

      if (response.data?.access_token) {
        setSnackbarMessage('Registration successful! Redirecting...');
        setSnackbarSeverity('success');
        setSnackbarOpen(true);
        setTimeout(() => navigate('/dashboard'), 1500);
      } else {
        setSnackbarMessage('Registration completed. Please log in.');
        setSnackbarSeverity('info');
        setSnackbarOpen(true);
        setTimeout(() => navigate('/login'), 2000);
      }
    } catch (err: any) {
      const message =
        err.response?.data?.detail ||
        err.response?.data?.message ||
        'Registration failed. Please try again.';

      setSnackbarMessage(message);
      setSnackbarSeverity('error');
      setSnackbarOpen(true);

      const msgLower = message.toLowerCase();
      if (msgLower.includes('username')) {
        setUsernameError(message);
      }
      if (msgLower.includes('email')) {
        setEmailError(message);
      }
    }
  };

  return (
    <Container maxWidth="sm">
      <Paper elevation={3} sx={{ p: 4, mt: 8 }}>
        <Typography variant="h4" fontWeight={600} gutterBottom color="primary">
          Create Account
        </Typography>
        <Typography variant="subtitle1" color="text.secondary" gutterBottom>
          Join us and discover new job opportunities.
        </Typography>

        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
          <TextField
            label="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            fullWidth
            variant="outlined"
            error={!!usernameError}
            helperText={usernameError}
          />
          <TextField
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            fullWidth
            variant="outlined"
            error={!!emailError}
            helperText={emailError}
          />
          <TextField
            label="Password"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            fullWidth
            variant="outlined"
          />
          <Button
            variant="contained"
            size="large"
            onClick={handleRegister}
            color="primary"
          >
            Register
          </Button>
        </Box>
      </Paper>

      <Snackbar
        open={snackbarOpen}
        autoHideDuration={4000}
        onClose={() => setSnackbarOpen(false)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
      >
        <Alert
          onClose={() => setSnackbarOpen(false)}
          severity={snackbarSeverity}
          sx={{ width: '100%' }}
        >
          {snackbarMessage}
        </Alert>
      </Snackbar>
    </Container>
  );
};

export default RegisterPage;
