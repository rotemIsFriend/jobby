import React, { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  Grid,
  Button,
  Stack,
  CircularProgress,
  Alert,
  Paper,
} from '@mui/material';
import DashboardWelcome from '../components/DashboardWelcome';
import JobCard from '../components/JobCard';
import InterviewAssistant from '../components/InterviewAssistant';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import apiBase from '../config/apiBase';
import {
  PROFILE_URL,
  FAVORITES_URL,
  JOBS_URL,
} from '../config/apiRoutes';

type Job = {
  _id: string;
  title: string;
  company_name: string;
  location: string;
  experience_level: string;
  technologies: string[];
  description: string;
  created_at: string;
};

const DashboardPage: React.FC = () => {
  const { token } = useAuth();
  const navigate = useNavigate();
  const [favorites, setFavorites] = useState<Job[]>([]);
  const [latestJobs, setLatestJobs] = useState<Job[]>([]);
  const [username, setUsername] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const profileRes = await apiBase.get(PROFILE_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUsername(profileRes.data?.data?.username || '');

        const favRes = await apiBase.get(FAVORITES_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const jobsRes = await apiBase.get(JOBS_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });

        setFavorites(favRes.data?.data?.slice(0, 3) || []);
        setLatestJobs(jobsRes.data?.data?.slice(0, 3) || []);
      } catch (err: any) {
        setError(err.response?.data?.detail || err.message || 'Failed to fetch data');
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [token]);

  const handleDetailsClick = (id: string) => {
    navigate(`/jobs/${id}`);
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>

      <DashboardWelcome username={username} />

      {loading && <CircularProgress />}
      {error && <Alert severity="error">{error}</Alert>}

      <Stack spacing={4}>
        {/* Favorites Section */}
        <section>
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h5">Your Saved Jobs</Typography>
            <Button onClick={() => navigate('/favorites')}>See all</Button>
          </Stack>
          <Grid container spacing={3}>
            {favorites.map((job) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={job._id}>
                <JobCard job={job} onDetailsClick={handleDetailsClick} />
              </Grid>
            ))}
          </Grid>
        </section>

        {/* Latest Jobs Section */}
        <section>
          <Stack direction="row" justifyContent="space-between" alignItems="center" mb={2}>
            <Typography variant="h5">Latest Jobs</Typography>
            <Button onClick={() => navigate('/')}>See all</Button>
          </Stack>
          <Grid container spacing={3}>
            {latestJobs.map((job) => (
              <Grid size={{ xs: 12, sm: 6, md: 4 }} key={job._id}>
                <JobCard job={job} onDetailsClick={handleDetailsClick} />
              </Grid>
            ))}
          </Grid>
        </section>

        {/* Interview Assistant Section */}
        <section>
          <InterviewAssistant />
        </section>
      </Stack>
    </Container>
  );
};

export default DashboardPage;
