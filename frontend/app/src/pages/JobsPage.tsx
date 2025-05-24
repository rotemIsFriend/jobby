import React, { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  CircularProgress,
  Alert,
  Grid,
} from '@mui/material';
import JobCard from '../components/JobCard';
import { useNavigate } from 'react-router-dom';
import { JOBS_URL } from '../config/apiRoutes';

type Job = {
  _id: string;
  title: string;
  company_name: string;
  location: string;
  experience_level: string;
  technologies: string[];
  created_at: string;
};

const JobsPage: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const navigate = useNavigate();

  useEffect(() => {
    const fetchJobs = async () => {
      try {
        const response = await fetch(JOBS_URL);
        const data = await response.json();
        if (!response.ok) throw new Error(data.detail || 'Failed to fetch jobs');
        setJobs(data.data || []);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchJobs();
  }, []);

  const handleDetailsClick = (id: string) => {
    navigate(`/jobs/${id}`);
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4 }}>
      <Typography variant="h4" gutterBottom>
        Available Jobs
      </Typography>

      {loading && <CircularProgress />}
      {error && <Alert severity="error">{error}</Alert>}

      <Grid container spacing={3}>
        {jobs.map((job) => (
          <Grid size={{ xs: 12, sm: 6, md: 4}} key={job._id}>
            <JobCard job={job} onDetailsClick={handleDetailsClick} />
          </Grid>
        ))}
      </Grid>
    </Container>
  );
};

export default JobsPage;
