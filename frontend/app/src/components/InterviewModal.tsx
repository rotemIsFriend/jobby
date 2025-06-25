import React, { useState, useEffect, useRef } from 'react';
import {
  Dialog,
  DialogContent,
  DialogTitle,
  Box,
  Typography,
  IconButton,
  Slide,
  Paper,
  Divider,
  Alert,
  CircularProgress,
  styled,
  Chip,
  Button,
  useTheme,
  alpha,
} from '@mui/material';
import { TransitionProps } from '@mui/material/transitions';
import { Close, Psychology, ArrowBack, Business, LocationOn } from '@mui/icons-material';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';

interface InterviewJob {
  id: string;
  title: string;
  company_name: string;
  technologies: string[];
  experience_level: string;
  location: string;
  description_preview: string;
}

interface ChatMessage {
  id: string;
  message: string;
  isUser: boolean;
  timestamp: string;
}

interface InterviewModalProps {
  open: boolean;
  onClose: () => void;
  jobs: InterviewJob[];
  onStartInterview: (jobId: string) => Promise<string>;
  onSendMessage: (jobId: string, message: string) => Promise<string>;
  loading?: boolean;
  error?: string;
}

const Transition = React.forwardRef(function Transition(
  props: TransitionProps & {
    children: React.ReactElement<any, any>;
  },
  ref: React.Ref<unknown>,
) {
  return <Slide direction="up" ref={ref} {...props} />;
});

const StyledDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialog-paper': {
    borderRadius: theme.spacing(2),
    maxWidth: '90vw',
    maxHeight: '90vh',
    width: '1000px',
    height: '700px',
    margin: 0,
    background: `linear-gradient(135deg, 
      ${alpha(theme.palette.background.paper, 0.95)} 0%, 
      ${alpha(theme.palette.background.default, 0.95)} 100%)`,
    backdropFilter: 'blur(12px)',
    border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
  },
  '& .MuiBackdrop-root': {
    backgroundColor: alpha(theme.palette.common.black, 0.5),
    backdropFilter: 'blur(4px)',
  },
}));

const ChatContainer = styled(Box)(({ theme }) => ({
  height: '400px',
  overflowY: 'auto',
  padding: theme.spacing(2),
  backgroundColor: alpha(theme.palette.background.default, 0.5),
  borderRadius: theme.spacing(1),
  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
  '&::-webkit-scrollbar': {
    width: '6px',
  },
  '&::-webkit-scrollbar-track': {
    backgroundColor: 'transparent',
  },
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: alpha(theme.palette.divider, 0.3),
    borderRadius: '3px',
    '&:hover': {
      backgroundColor: alpha(theme.palette.text.secondary, 0.3),
    },
  },
}));

const InterviewModal: React.FC<InterviewModalProps> = ({
  open,
  onClose,
  jobs,
  onStartInterview,
  onSendMessage,
  loading = false,
  error,
}) => {
  const theme = useTheme();
  const [phase, setPhase] = useState<'job-selection' | 'chat'>('job-selection');
  const [selectedJob, setSelectedJob] = useState<InterviewJob | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [isAiTyping, setIsAiTyping] = useState(false);
  const [chatError, setChatError] = useState<string>('');
  const chatContainerRef = useRef<HTMLDivElement>(null);

  // Reset state when modal opens/closes
  useEffect(() => {
    if (open) {
      setPhase('job-selection');
      setSelectedJob(null);
      setMessages([]);
      setIsAiTyping(false);
      setChatError('');
    }
  }, [open]);

  // Auto-scroll chat to bottom
  useEffect(() => {
    if (chatContainerRef.current) {
      const container = chatContainerRef.current;
      container.scrollTo({
        top: container.scrollHeight,
        behavior: 'smooth'
      });
    }
  }, [messages, isAiTyping]);

  const handleJobSelect = async (job: InterviewJob) => {
    try {
      if (!job.id) {
        throw new Error('Invalid job selection - missing ID');
      }

      setSelectedJob(job);
      setIsAiTyping(true);
      setChatError('');
      
      const welcomeMessage = await onStartInterview(job.id);
      
      const welcomeChat: ChatMessage = {
        id: Date.now().toString(),
        message: welcomeMessage,
        isUser: false,
        timestamp: new Date().toISOString(),
      };
      
      setMessages([welcomeChat]);
      setPhase('chat');
    } catch (err: any) {
      console.error('Failed to start interview:', err);
      setChatError(err.message || 'Failed to start interview session');
    } finally {
      setIsAiTyping(false);
    }
  };

  const handleSendMessage = async (message: string) => {
    if (!selectedJob || !message.trim()) return;

    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      message: message.trim(),
      isUser: true,
      timestamp: new Date().toISOString(),
    };
    
    setMessages(prev => [...prev, userMessage]);
    setIsAiTyping(true);
    setChatError('');

    try {
      const aiResponse = await onSendMessage(selectedJob.id, message);
      
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        message: aiResponse,
        isUser: false,
        timestamp: new Date().toISOString(),
      };
      
      setMessages(prev => [...prev, aiMessage]);
    } catch (err: any) {
      console.error('Failed to send message:', err);
      setChatError(err.message || 'Failed to get response from interview coach');
      
      const errorMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        message: "I apologize, I'm having trouble responding right now. Please try again.",
        isUser: false,
        timestamp: new Date().toISOString(),
      };
      
      setMessages(prev => [...prev, errorMessage]);
    } finally {
      setIsAiTyping(false);
    }
  };

  const handleBackToJobSelection = () => {
    setPhase('job-selection');
    setSelectedJob(null);
    setMessages([]);
    setIsAiTyping(false);
    setChatError('');
  };

  const getModalTitle = () => {
    if (phase === 'job-selection') {
      return 'AI Interview Coach';
    }
    return selectedJob?.title || 'Interview Practice';
  };

  const getModalSubtitle = () => {
    if (phase === 'job-selection') {
      return 'Choose a job to practice your interview skills';
    }
    return `${selectedJob?.company_name} • ${selectedJob?.experience_level}`;
  };

  return (
    <StyledDialog
      open={open}
      onClose={onClose}
      TransitionComponent={Transition}
      maxWidth={false}
      disableEscapeKeyDown={isAiTyping}
    >
      <DialogTitle>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box display="flex" alignItems="center" gap={2}>
            {phase === 'chat' && (
              <IconButton 
                onClick={handleBackToJobSelection}
                disabled={isAiTyping}
                size="small"
                sx={{
                  '&:hover': { backgroundColor: alpha(theme.palette.primary.main, 0.08) }
                }}
              >
                <ArrowBack />
              </IconButton>
            )}
            <Psychology color="primary" sx={{ fontSize: 28 }} />
            <Box>
              <Typography variant="h6" fontWeight={600}>
                {getModalTitle()}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {getModalSubtitle()}
              </Typography>
            </Box>
          </Box>
          <IconButton 
            onClick={onClose} 
            disabled={isAiTyping}
            sx={{ color: 'text.secondary' }}
          >
            <Close />
          </IconButton>
        </Box>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ p: 0, display: 'flex', flexDirection: 'column', height: '100%' }}>
        {/* Error Alert */}
        {(error || chatError) && (
          <Alert severity="error" sx={{ m: 2, mb: 1 }}>
            {error || chatError}
          </Alert>
        )}

        {/* Job Selection Phase */}
        {phase === 'job-selection' && (
          <Box sx={{ p: 3, flex: 1, overflow: 'auto' }}>
            <Box mb={3} textAlign="center">
              <Typography variant="h5" fontWeight={700} gutterBottom>
                Choose a Job to Practice
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Select one of your saved jobs to start interview preparation
              </Typography>
            </Box>

            {loading ? (
              <Box display="flex" flexDirection="column" alignItems="center" py={6}>
                <CircularProgress size={48} />
                <Typography variant="body1" sx={{ mt: 2, color: 'text.secondary' }}>
                  Loading your saved jobs...
                </Typography>
              </Box>
            ) : error ? (
              <Alert severity="error" sx={{ my: 2 }}>
                {error}
              </Alert>
            ) : jobs.length === 0 ? (
              <Box textAlign="center" py={6}>
                <Psychology sx={{ fontSize: 64, color: 'text.secondary', mb: 2 }} />
                <Typography variant="h6" gutterBottom>
                  No Saved Jobs Found
                </Typography>
                <Typography variant="body2" color="text.secondary" mb={3}>
                  Save some jobs first to practice interviews!
                </Typography>
              </Box>
            ) : (
              <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))', gap: 2 }}>
                {jobs.map((job) => (
                  <Paper
                    key={job.id}
                    sx={{
                      p: 3,
                      cursor: 'pointer',
                      transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                      border: '2px solid transparent',
                      background: alpha(theme.palette.background.paper, 0.8),
                      backdropFilter: 'blur(8px)',
                      '&:hover': {
                        transform: 'translateY(-4px)',
                        borderColor: theme.palette.primary.main,
                        boxShadow: `0 8px 25px ${alpha(theme.palette.primary.main, 0.15)}`,
                      }
                    }}
                    onClick={() => handleJobSelect(job)}
                  >
                    <Box display="flex" alignItems="start" gap={2} mb={2}>
                      <Box
                        sx={{
                          width: 48,
                          height: 48,
                          borderRadius: 2,
                          background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                          color: 'white',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          fontSize: '20px',
                          fontWeight: 700,
                        }}
                      >
                        {job.company_name?.charAt(0) || '?'}
                      </Box>
                      <Box flex={1}>
                        <Typography variant="h6" fontWeight={600} gutterBottom>
                          {job.title}
                        </Typography>
                        <Box display="flex" alignItems="center" gap={1} mb={0.5}>
                          <Business sx={{ fontSize: 14, color: 'text.secondary' }} />
                          <Typography variant="body2" color="text.secondary">
                            {job.company_name}
                          </Typography>
                        </Box>
                        <Box display="flex" alignItems="center" gap={1}>
                          <LocationOn sx={{ fontSize: 14, color: 'text.secondary' }} />
                          <Typography variant="body2" color="text.secondary">
                            {job.location}
                          </Typography>
                        </Box>
                      </Box>
                      <Chip
                        label={job.experience_level}
                        size="small"
                        color="primary"
                        variant="outlined"
                      />
                    </Box>
                    
                    <Box mb={2}>
                      <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                        Technologies:
                      </Typography>
                      <Box display="flex" flexWrap="wrap" gap={0.5}>
                        {job.technologies?.slice(0, 4).map((tech, index) => (
                          <Chip
                            key={index}
                            label={tech}
                            size="small"
                            variant="outlined"
                            sx={{ fontSize: '0.75rem', height: 24 }}
                          />
                        ))}
                        {job.technologies?.length > 4 && (
                          <Chip
                            label={`+${job.technologies.length - 4}`}
                            size="small"
                            variant="outlined"
                            sx={{ fontSize: '0.75rem', height: 24 }}
                          />
                        )}
                      </Box>
                    </Box>
                    
                    <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                      {job.description_preview}
                    </Typography>
                    
                    <Button
                      variant="contained"
                      fullWidth
                      startIcon={<Psychology />}
                      sx={{
                        borderRadius: 2,
                        py: 1.5,
                        background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                        fontWeight: 600,
                        '&:hover': {
                          transform: 'translateY(-1px)',
                          boxShadow: `0 6px 20px ${alpha(theme.palette.primary.main, 0.4)}`,
                        },
                      }}
                    >
                      Start Interview Practice
                    </Button>
                  </Paper>
                ))}
              </Box>
            )}
          </Box>
        )}

        {/* Chat Phase */}
        {phase === 'chat' && (
          <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            {/* Job Context Banner */}
            <Paper
              elevation={0}
              sx={{ 
                p: 2, 
                background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
                color: 'white'
              }}
            >
              <Typography variant="body2" fontWeight={600}>
                🎯 Preparing for: {selectedJob?.title} at {selectedJob?.company_name}
              </Typography>
              <Typography variant="caption">
                Technologies: {selectedJob?.technologies?.join(', ') || 'N/A'}
              </Typography>
            </Paper>

            {/* Chat Messages */}
            <ChatContainer ref={chatContainerRef} sx={{ flex: 1, m: 2, mb: 1 }}>
              {messages.map((msg) => (
                <ChatMessage
                  key={msg.id}
                  message={msg.message}
                  isUser={msg.isUser}
                  timestamp={msg.timestamp}
                />
              ))}
              
              {/* Typing Indicator */}
              {isAiTyping && (
                <ChatMessage
                  message=""
                  isUser={false}
                  isTyping={true}
                />
              )}
            </ChatContainer>

            {/* Chat Input */}
            <ChatInput
              onSendMessage={handleSendMessage}
              disabled={!selectedJob}
              isAiTyping={isAiTyping}
              placeholder="Share your thoughts or ask for feedback..."
            />
          </Box>
        )}
      </DialogContent>
    </StyledDialog>
  );
};

export default InterviewModal;