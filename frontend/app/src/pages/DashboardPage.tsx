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
import JobCard from '../components/JobCard';
import { useAuth } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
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
        const profileRes = await fetch(PROFILE_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const profileData = await profileRes.json();
        if (profileRes.ok) {
          setUsername(profileData.data.username || '');
        }

        const favRes = await fetch(FAVORITES_URL, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const favData = await favRes.json();

        const jobsRes = await fetch(JOBS_URL, {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
        const jobsData = await jobsRes.json();

        if (!favRes.ok || !jobsRes.ok) {
          throw new Error(favData.detail || jobsData.detail || 'Failed to fetch data');
        }

        setFavorites(favData.data.slice(0, 3));
        setLatestJobs(jobsData.data.slice(0, 3));
      } catch (err: any) {
        setError(err.message);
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
      <Paper elevation={3} sx={{ p: 4, mb: 4 }}>
        <Stack spacing={1}>
          <Typography variant="h4" fontWeight={600}>
            Welcome back, {username} 👋
          </Typography>
          <Typography variant="body1" color="text.secondary">
            Here at <strong>Jobby</strong>, you can:
            <ul style={{ marginTop: 8 }}>
              <li>⭐ Save jobs for later and organize your favorites</li>
              <li>🧠 Use our smart AI chatbot to prepare for interviews</li>
              <li>💼 Explore new opportunities tailored to your profile</li>
            </ul>
          </Typography>
        </Stack>
      </Paper>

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
              <Grid size= {{xs: 12, sm: 6, md: 4}} key={job._id}>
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
              <Grid size= {{xs: 12, sm: 6, md: 4}} key={job._id}>
                <JobCard job={job} onDetailsClick={handleDetailsClick} />
              </Grid>
            ))}
          </Grid>
        </section>
      </Stack>
    </Container>
  );
};

export default DashboardPage;