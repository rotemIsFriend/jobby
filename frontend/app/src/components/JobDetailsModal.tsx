import React, { useEffect, useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Typography,
  CircularProgress,
  Alert,
  Chip,
  Stack,
  Button,
  Paper,
  Box,
  IconButton,
  Divider,
  useTheme,
  alpha,
  Fade,
  Slide,
  Link,
} from '@mui/material';
import {
  Close,
  Work,
  LocationOn,
  Business,
  CalendarToday,
  Launch,
  Send,
  TrendingUp,
} from '@mui/icons-material';
import { TransitionProps } from '@mui/material/transitions';
import apiBase from '../config/apiBase';
import { JOB_DETAILS_URL } from '../config/apiRoutes';
import { useAuth } from '../context/AuthContext';

type Job = {
  _id: string;
  title: string;
  company_name: string;
  location: string;
  experience_level: string;
  technologies: string[];
  description: string;
  created_at: string;
  company_website?: string; // Optional company website field
  apply_url?: string; // Optional direct apply URL
};

interface JobDetailsModalProps {
  open: boolean;
  onClose: () => void;
  jobId: string | null;
}

// Custom transition component
const SlideTransition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<any, any>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const JobDetailsModal: React.FC<JobDetailsModalProps> = ({ open, onClose, jobId }) => {
  const theme = useTheme();
  const [job, setJob] = useState<Job | null>(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { token } = useAuth();

  useEffect(() => {
    const fetchJob = async () => {
      if (!jobId || !token) return;
      
      setLoading(true);
      setError('');
      
      try {
        const res = await apiBase.get(JOB_DETAILS_URL(jobId), {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        });
        setJob(res.data?.data);
      } catch (err: any) {
        setError(err.response?.data?.detail || err.message || 'Failed to load job details');
      } finally {
        setLoading(false);
      }
    };

    if (open && jobId) {
      fetchJob();
    }
  }, [open, jobId, token]);

  const handleClose = () => {
    onClose();
    // Reset state when closing
    setTimeout(() => {
      setJob(null);
      setError('');
    }, 300);
  };

  const handleQuickApply = () => {
    if (job?.apply_url) {
      window.open(job.apply_url, '_blank', 'noopener,noreferrer');
    } else if (job?.company_website) {
      window.open(job.company_website, '_blank', 'noopener,noreferrer');
    }
  };

  const getApplyButtonText = () => {
    if (job?.apply_url) return 'Quick Apply';
    if (job?.company_website) return 'Visit Company';
    return 'Apply';
  };

  const canApply = job?.apply_url || job?.company_website;

  return (
    <Dialog
      open={open}
      onClose={handleClose}
      maxWidth="md"
      fullWidth
      TransitionComponent={SlideTransition}
      PaperProps={{
        sx: {
          borderRadius: 4,
          maxHeight: '90vh',
          m: 2,
          background: `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.95)}, ${alpha(theme.palette.background.paper, 0.98)})`,
          backdropFilter: 'blur(20px)',
          boxShadow: `0 24px 80px ${alpha(theme.palette.common.black, 0.15)}`,
          border: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
        },
      }}
      sx={{
        '& .MuiBackdrop-root': {
          backgroundColor: alpha(theme.palette.common.black, 0.7),
          backdropFilter: 'blur(8px)',
        },
      }}
    >
      {/* Header */}
      <DialogTitle
        sx={{
          p: 0,
          position: 'relative',
          background: `linear-gradient(135deg, ${alpha(theme.palette.primary.main, 0.08)}, ${alpha(theme.palette.secondary.main, 0.08)})`,
          borderBottom: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
        }}
      >
        <Box sx={{ p: 3, pr: 7 }}>
          <Box display="flex" alignItems="center" gap={2} mb={2}>
            <Box
              sx={{
                p: 1.5,
                borderRadius: 2,
                background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                boxShadow: `0 8px 24px ${alpha(theme.palette.primary.main, 0.3)}`,
              }}
            >
              <Work sx={{ fontSize: 24, color: 'white' }} />
            </Box>
            <Box flex={1}>
              <Typography 
                variant="h5" 
                fontWeight={700}
                sx={{
                  background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                  backgroundClip: 'text',
                  WebkitBackgroundClip: 'text',
                  WebkitTextFillColor: 'transparent',
                }}
              >
                {loading ? 'Loading...' : job?.title || 'Job Details'}
              </Typography>
              <Typography variant="subtitle1" color="text.secondary" fontWeight={500}>
                {job && `${job.company_name} • ${job.location} • ${job.experience_level}`}
              </Typography>
            </Box>
          </Box>
        </Box>
        
        {/* Close Button */}
        <IconButton
          onClick={handleClose}
          sx={{
            position: 'absolute',
            right: 16,
            top: 16,
            backgroundColor: alpha(theme.palette.background.paper, 0.8),
            backdropFilter: 'blur(10px)',
            border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
            '&:hover': {
              backgroundColor: alpha(theme.palette.error.main, 0.1),
              border: `1px solid ${alpha(theme.palette.error.main, 0.3)}`,
              color: theme.palette.error.main,
            },
          }}
        >
          <Close />
        </IconButton>
      </DialogTitle>

      {/* Content */}
      <DialogContent sx={{ p: 0 }}>
        {loading && (
          <Box display="flex" justifyContent="center" alignItems="center" py={8}>
            <CircularProgress size={48} />
          </Box>
        )}

        {error && (
          <Box p={3}>
            <Alert 
              severity="error"
              sx={{
                borderRadius: 3,
                border: `1px solid ${alpha(theme.palette.error.main, 0.2)}`,
                backgroundColor: alpha(theme.palette.error.main, 0.05),
              }}
            >
              {error}
            </Alert>
          </Box>
        )}

        {job && !loading && (
          <Fade in timeout={600}>
            <Box>
              {/* Technologies */}
              <Box sx={{ p: 3, pb: 2 }}>
                <Typography variant="h6" fontWeight={600} mb={2} display="flex" alignItems="center" gap={1}>
                  <TrendingUp color="primary" />
                  Technologies & Skills
                </Typography>
                <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                  {job.technologies.map((tech) => (
                    <Chip
                      key={tech}
                      label={tech}
                      color="primary"
                      variant="outlined"
                      sx={{
                        borderRadius: 2,
                        fontWeight: 500,
                        border: `1px solid ${alpha(theme.palette.primary.main, 0.3)}`,
                        backgroundColor: alpha(theme.palette.primary.main, 0.05),
                        '&:hover': {
                          backgroundColor: alpha(theme.palette.primary.main, 0.1),
                        },
                      }}
                    />
                  ))}
                </Stack>
              </Box>

              <Divider sx={{ mx: 3 }} />

              {/* Job Details */}
              <Box sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={600} mb={2}>
                  Job Details
                </Typography>
                
                <Stack spacing={2}>
                  <Box display="flex" alignItems="center" gap={2}>
                    <Business color="action" />
                    <Box>
                      <Typography variant="body2" color="text.secondary">Company</Typography>
                      <Typography variant="body1" fontWeight={500}>{job.company_name}</Typography>
                    </Box>
                  </Box>
                  
                  <Box display="flex" alignItems="center" gap={2}>
                    <LocationOn color="action" />
                    <Box>
                      <Typography variant="body2" color="text.secondary">Location</Typography>
                      <Typography variant="body1" fontWeight={500}>{job.location}</Typography>
                    </Box>
                  </Box>

                  <Box display="flex" alignItems="center" gap={2}>
                    <Work color="action" />
                    <Box>
                      <Typography variant="body2" color="text.secondary">Experience Level</Typography>
                      <Typography variant="body1" fontWeight={500}>{job.experience_level}</Typography>
                    </Box>
                  </Box>

                  <Box display="flex" alignItems="center" gap={2}>
                    <CalendarToday color="action" />
                    <Box>
                      <Typography variant="body2" color="text.secondary">Posted</Typography>
                      <Typography variant="body1" fontWeight={500}>
                        {new Date(job.created_at).toLocaleDateString('en-US', {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric'
                        })}
                      </Typography>
                    </Box>
                  </Box>
                </Stack>
              </Box>

              <Divider sx={{ mx: 3 }} />

              {/* Description */}
              <Box sx={{ p: 3 }}>
                <Typography variant="h6" fontWeight={600} mb={2}>
                  Job Description
                </Typography>
                <Typography 
                  variant="body1" 
                  sx={{ 
                    lineHeight: 1.7,
                    whiteSpace: 'pre-wrap',
                  }}
                >
                  {job.description}
                </Typography>
              </Box>

              {/* Company Website Link */}
              {job.company_website && (
                <>
                  <Divider sx={{ mx: 3 }} />
                  <Box sx={{ p: 3 }}>
                    <Typography variant="h6" fontWeight={600} mb={2}>
                      Company Information
                    </Typography>
                    <Link
                      href={job.company_website}
                      target="_blank"
                      rel="noopener noreferrer"
                      sx={{
                        display: 'inline-flex',
                        alignItems: 'center',
                        gap: 1,
                        textDecoration: 'none',
                        color: theme.palette.primary.main,
                        '&:hover': {
                          textDecoration: 'underline',
                        },
                      }}
                    >
                      <Launch fontSize="small" />
                      Visit {job.company_name} Website
                    </Link>
                  </Box>
                </>
              )}
            </Box>
          </Fade>
        )}
      </DialogContent>

      {/* Actions */}
      {job && !loading && (
        <DialogActions
          sx={{
            p: 3,
            background: `linear-gradient(135deg, ${alpha(theme.palette.background.paper, 0.8)}, ${alpha(theme.palette.background.paper, 0.95)})`,
            borderTop: `1px solid ${alpha(theme.palette.divider, 0.08)}`,
            gap: 2,
          }}
        >
          <Button
            onClick={handleClose}
            variant="outlined"
            sx={{
              borderRadius: 2.5,
              px: 3,
              py: 1,
              fontWeight: 600,
              textTransform: 'none',
              border: `1.5px solid ${alpha(theme.palette.divider, 0.3)}`,
              '&:hover': {
                border: `1.5px solid ${theme.palette.text.secondary}`,
              },
            }}
          >
            Close
          </Button>
          
          {canApply && (
            <Button
              onClick={handleQuickApply}
              variant="contained"
              startIcon={job.apply_url ? <Send /> : <Launch />}
              sx={{
                borderRadius: 2.5,
                px: 4,
                py: 1,
                fontWeight: 600,
                textTransform: 'none',
                background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                boxShadow: `0 8px 24px ${alpha(theme.palette.primary.main, 0.3)}`,
                '&:hover': {
                  boxShadow: `0 12px 32px ${alpha(theme.palette.primary.main, 0.4)}`,
                  transform: 'translateY(-2px)',
                },
                transition: 'all 0.3s ease',
              }}
            >
              {getApplyButtonText()}
            </Button>
          )}
        </DialogActions>
      )}
    </Dialog>
  );
};

export default JobDetailsModal;