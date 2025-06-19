import React, { useState } from 'react';
import { 
  Box, 
  Card, 
  CardContent, 
  Typography, 
  Chip, 
  Button, 
  Grid,
  Avatar,
  Stack,
  CircularProgress,
  Alert,
  styled,
  keyframes
} from '@mui/material';
import { 
  Work, 
  LocationOn, 
  TrendingUp,
  Business 
} from '@mui/icons-material';

// Types
interface InterviewJob {
  id: string;
  title: string;
  company_name: string;
  technologies: string[];
  experience_level: string;
  location: string;
  description_preview: string;
}

interface JobSelectorProps {
  jobs: InterviewJob[];
  onJobSelect: (job: InterviewJob) => void;
  loading?: boolean;
  error?: string;
}

// Animations
const fadeInUp = keyframes`
  from {
    opacity: 0;
    transform: translateY(20px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
`;

const pulseGlow = keyframes`
  0%, 100% {
    box-shadow: 0 4px 20px rgba(25, 118, 210, 0.15);
  }
  50% {
    box-shadow: 0 8px 30px rgba(25, 118, 210, 0.25);
  }
`;

// Styled Components
const JobCard = styled(Card)(({ theme }) => ({
  height: '100%',
  cursor: 'pointer',
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  border: `2px solid transparent`,
  animation: `${fadeInUp} 0.5s ease-out`,
  '&:hover': {
    transform: 'translateY(-8px)',
    borderColor: theme.palette.primary.main,
    animation: `${pulseGlow} 2s infinite`,
  },
  '&:active': {
    transform: 'translateY(-4px)',
  }
}));

const TechChip = styled(Chip)(({ theme }) => ({
  fontSize: '12px',
  height: '24px',
  fontWeight: 600,
  backgroundColor: theme.palette.mode === 'dark' 
    ? theme.palette.primary.dark 
    : theme.palette.primary.light,
  color: theme.palette.primary.contrastText,
  '&:hover': {
    backgroundColor: theme.palette.primary.main,
  }
}));

const JobSelector: React.FC<JobSelectorProps> = ({ 
  jobs, 
  onJobSelect, 
  loading = false, 
  error 
}) => {
  const [selectedJobId, setSelectedJobId] = useState<string | null>(null);

  const handleJobClick = (job: InterviewJob) => {
    setSelectedJobId(job.id);
    // Add small delay for visual feedback
    setTimeout(() => {
      onJobSelect(job);
    }, 200);
  };

  const getCompanyInitial = (companyName: string) => {
    return companyName.charAt(0).toUpperCase();
  };

  const getExperienceColor = (level: string) => {
    switch (level.toLowerCase()) {
      case 'junior': return 'success';
      case 'mid': case 'middle': return 'warning';
      case 'senior': return 'error';
      default: return 'default';
    }
  };

  if (loading) {
    return (
      <Box display="flex" flexDirection="column" alignItems="center" py={6}>
        <CircularProgress size={48} />
        <Typography variant="body1" sx={{ mt: 2, color: 'text.secondary' }}>
          Loading your saved jobs...
        </Typography>
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ my: 2 }}>
        {error}
      </Alert>
    );
  }

  if (jobs.length === 0) {
    return (
      <Box textAlign="center" py={6}>
        <Work sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
        <Typography variant="h6" gutterBottom>
          No Saved Jobs Found
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={3}>
          Save some jobs first to practice interviews!
        </Typography>
        <Button variant="contained" startIcon={<Work />}>
          Browse Jobs
        </Button>
      </Box>
    );
  }

  return (
    <Box>
      <Box mb={3} textAlign="center">
        <Typography variant="h5" fontWeight={700} gutterBottom>
          Choose a Job to Practice
        </Typography>
        <Typography variant="body2" color="text.secondary">
          Select one of your saved jobs to start interview preparation
        </Typography>
      </Box>

      <Grid container spacing={3}>
        {jobs.map((job, index) => (
          <Grid size={{ xs: 12, sm: 6, md: 4 }} key={job.id}>
            <JobCard
              onClick={() => handleJobClick(job)}
              sx={{
                animationDelay: `${index * 0.1}s`,
                opacity: selectedJobId === job.id ? 0.7 : 1,
                transform: selectedJobId === job.id ? 'scale(0.95)' : 'scale(1)',
              }}
            >
              <CardContent sx={{ p: 3 }}>
                {/* Header with Company Avatar */}
                <Box display="flex" alignItems="flex-start" gap={2} mb={2}>
                  <Avatar
                    sx={{
                      width: 48,
                      height: 48,
                      backgroundColor: 'primary.main',
                      fontSize: '20px',
                      fontWeight: 700,
                    }}
                  >
                    {getCompanyInitial(job.company_name)}
                  </Avatar>
                  <Box flex={1}>
                    <Typography variant="h6" fontWeight={600} gutterBottom>
                      {job.title}
                    </Typography>
                    <Box display="flex" alignItems="center" gap={0.5} mb={1}>
                      <Business sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        {job.company_name}
                      </Typography>
                    </Box>
                    <Box display="flex" alignItems="center" gap={0.5}>
                      <LocationOn sx={{ fontSize: 16, color: 'text.secondary' }} />
                      <Typography variant="body2" color="text.secondary">
                        {job.location}
                      </Typography>
                    </Box>
                  </Box>
                </Box>

                {/* Experience Level Badge */}
                <Box mb={2}>
                  <Chip
                    icon={<TrendingUp sx={{ fontSize: 16 }} />}
                    label={job.experience_level}
                    color={getExperienceColor(job.experience_level) as any}
                    variant="outlined"
                    size="small"
                  />
                </Box>

                {/* Technologies */}
                <Box mb={2}>
                  <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                    Key Technologies:
                  </Typography>
                  <Stack direction="row" spacing={0.5} flexWrap="wrap">
                    {job.technologies.map((tech, techIndex) => (
                      <TechChip key={techIndex} label={tech} size="small" />
                    ))}
                  </Stack>
                </Box>

                {/* Description Preview */}
                <Typography variant="body2" color="text.secondary" sx={{ mb: 2, lineHeight: 1.4 }}>
                  {job.description_preview}
                </Typography>

                {/* Action Button */}
                <Button
                  variant="contained"
                  fullWidth
                  startIcon={<Work />}
                  sx={{
                    borderRadius: 2,
                    textTransform: 'none',
                    fontWeight: 600,
                    py: 1,
                  }}
                  disabled={selectedJobId === job.id}
                >
                  {selectedJobId === job.id ? 'Starting...' : 'Start Interview Practice'}
                </Button>
              </CardContent>
            </JobCard>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

// ==================== DEMO COMPONENT ====================

const JobSelectorDemo: React.FC = () => {
  const [selectedJob, setSelectedJob] = useState<InterviewJob | null>(null);

  const mockJobs: InterviewJob[] = [
    {
      id: '1',
      title: 'Frontend Developer',
      company_name: 'TechCorp',
      technologies: ['React', 'TypeScript', 'Node.js'],
      experience_level: 'Mid',
      location: 'Remote',
      description_preview: 'Join our dynamic team to build cutting-edge web applications using modern React and TypeScript. You\'ll work on user-facing features...'
    },
    {
      id: '2',
      title: 'Full Stack Engineer',
      company_name: 'StartupXYZ',
      technologies: ['Python', 'Django', 'PostgreSQL'],
      experience_level: 'Senior',
      location: 'San Francisco, CA',
      description_preview: 'We\'re looking for a seasoned full-stack engineer to lead our backend architecture and mentor junior developers...'
    },
    {
      id: '3',
      title: 'Data Scientist',
      company_name: 'DataCorp',
      technologies: ['Python', 'Machine Learning', 'TensorFlow'],
      experience_level: 'Junior',
      location: 'New York, NY',
      description_preview: 'Great opportunity for a junior data scientist to work with large datasets and build predictive models using cutting-edge ML...'
    }
  ];

  const handleJobSelect = (job: InterviewJob) => {
    setSelectedJob(job);
    // In real app, this would open the chat interface
    alert(`Selected: ${job.title} at ${job.company_name}\n\nIn the real app, this would open the chat interface!`);
  };

  return (
    <Box sx={{ p: 4, minHeight: '100vh', backgroundColor: 'background.default' }}>
      <Typography variant="h4" gutterBottom textAlign="center" fontWeight={700}>
        🎯 Job Selector Component Demo
      </Typography>
      
      <JobSelector
        jobs={mockJobs}
        onJobSelect={handleJobSelect}
        loading={false}
        error=""
      />

      <Box mt={4} textAlign="center">
        <Typography variant="body2" color="text.secondary">
          Click on any job card to see the selection animation!
        </Typography>
      </Box>
    </Box>
  );
};

export default JobSelectorDemo;