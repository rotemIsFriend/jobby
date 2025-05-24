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
import apiBase from '../config/apiBase';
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
        const res = await apiBase.get(PROFILE_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const data = res.data?.data;
        setEmail(data.email || '');
        setUsername(data.username || '');
      } catch (err: any) {
        setError(err.response?.data?.detail || err.message || 'Failed to fetch profile');
      }
    };

    fetchProfile();
  }, [token]);

  const handleUpdate = async () => {
    try {
      setError('');
      setSuccess('');
      await apiBase.patch(
        PROFILE_URL,
        { email, username },
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );
      setSuccess('Profile updated successfully');
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Update failed');
    }
  };

  const handleDelete = async () => {
    try {
      setError('');
      await apiBase.delete(PROFILE_URL, {
        headers: { Authorization: `Bearer ${token}` },
      });
      logout();
      navigate('/register');
    } catch (err: any) {
      setError(err.response?.data?.detail || err.message || 'Account deletion failed');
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
