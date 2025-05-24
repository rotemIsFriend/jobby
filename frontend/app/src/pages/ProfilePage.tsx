import React, { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  TextField,
  Button,
  Box,
  Alert,
  Paper,
  Stack,
} from '@mui/material';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { PROFILE_URL } from '../config/apiRoutes';

const ProfilePage: React.FC = () => {
  const { token, logout } = useAuth();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const response = await fetch(PROFILE_URL, {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        
        const data = await response.json();
        if (!response.ok) throw new Error(data.detail || 'Failed to fetch profile');
        setEmail(data.data.email || '');
        setUsername(data.data.username || '');
      } catch (err: any) {
        setError(err.message);
      }
    };

    fetchProfile();
  }, [token]);

  const handleUpdate = async () => {
    try {
      setError('');
      setSuccess('');
      const response = await fetch(PROFILE_URL, {
        method: 'PATCH',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ email, username }),
      });
      
      if (!response.ok) throw new Error('Update failed');
      setSuccess('Profile updated successfully');
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleDelete = async () => {
    try {
      setError('');
      const response = await fetch(PROFILE_URL, {
        method: 'DELETE',
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });
      
      if (!response.ok) throw new Error('Account deletion failed');
      logout();
      navigate('/register');
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <Container maxWidth="sm">
      <Paper elevation={3} sx={{ p: 4, mt: 8 }}>
        <Typography variant="h4" color="primary" fontWeight={600} gutterBottom>
          Your Profile
        </Typography>

        <Stack spacing={2} mt={2}>
          {error && <Alert severity="error">{error}</Alert>}
          {success && <Alert severity="success">{success}</Alert>}

          <TextField
            label="Username"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            fullWidth
          />
          <TextField
            label="Email"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            fullWidth
          />
          <Button variant="contained" onClick={handleUpdate}>
            Save Changes
          </Button>
          <Button variant="outlined" color="error" onClick={handleDelete}>
            Delete Account
          </Button>
        </Stack>
      </Paper>
    </Container>
  );
};

export default ProfilePage;
