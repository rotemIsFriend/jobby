import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Stack,
  Chip,
  Button,
  Box,
} from '@mui/material';
import FavoriteButton from "./FavoriteButton";

type JobCardProps = {
  job: {
    _id: string;
    title: string;
    company_name: string;
    location: string;
    experience_level: string;
    technologies: string[];
    created_at: string;
  };
  onDetailsClick: (id: string) => void;
};

const JobCard: React.FC<JobCardProps> = ({ job, onDetailsClick }) => {
  return (
    <Card elevation={2}>
      <CardContent>
        <Typography variant="h6" fontWeight={600} gutterBottom>
          {job.title}
        </Typography>

        <Typography variant="subtitle1" color="text.secondary">
          {job.company_name} • {job.location} • {job.experience_level}
        </Typography>

        <Stack direction="row" spacing={1} mt={1} flexWrap="wrap">
          {job.technologies.slice(0, 5).map((tech) => (
            <Chip key={tech} label={tech} size="small" color="secondary" />
          ))}
        </Stack>

        <Box mt={2} display="flex" justifyContent="space-between" alignItems="center">
          <Typography variant="caption" color="text.secondary">
            Posted: {new Date(job.created_at).toLocaleDateString()}
          </Typography>

          <Box display="flex" alignItems="center" gap={1}>
            <FavoriteButton jobId={job._id} />
            <Button
              variant="outlined"
              size="small"
              onClick={() => onDetailsClick(job._id)}
            >
              Details
            </Button>
          </Box>
        </Box>

      </CardContent>
    </Card>
  );
};

export default JobCard;
