import React, { useEffect, useState } from 'react';
import {
  Container,
  Typography,
  CircularProgress,
  Alert,
  Chip,
  Stack,
  Button,
  Paper,
} from '@mui/material';
import { useParams, useNavigate } from 'react-router-dom';
import { JOB_DETAILS_URL } from '../config/apiRoutes';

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

const JobDetailsPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [job, setJob] = useState<Job | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchJob = async () => {
      try {
        const response = await fetch(JOB_DETAILS_URL(id!));
        const data = await response.json();
        if (!response.ok) throw new Error(data.detail || 'Failed to load job');
        setJob(data.data);
      } catch (err: any) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchJob();
  }, [id]);

  if (loading) return <CircularProgress />;
  if (error) return <Alert severity="error">{error}</Alert>;
  if (!job) return null;

  return (
    <Container maxWidth="md" sx={{ mt: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Typography variant="h4" gutterBottom>
          {job.title}
        </Typography>

        <Typography variant="subtitle1" color="text.secondary" gutterBottom>
          {job.company_name} • {job.location} • {job.experience_level}
        </Typography>

        <Stack direction="row" spacing={1} mt={2} flexWrap="wrap">
          {job.technologies.map((tech) => (
            <Chip key={tech} label={tech} color="secondary" />
          ))}
        </Stack>

        <Typography variant="body1" mt={3}>
          {job.description}
        </Typography>

        <Typography variant="caption" color="text.secondary" display="block" mt={3}>
          Posted on: {new Date(job.created_at).toLocaleDateString()}
        </Typography>

        <Button sx={{ mt: 3 }} onClick={() => navigate(-1)}>
          Back
        </Button>
      </Paper>
    </Container>
  );
};

export default JobDetailsPage;
