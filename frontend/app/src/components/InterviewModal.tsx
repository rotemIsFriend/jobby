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
} from '@mui/material';
import { TransitionProps } from '@mui/material/transitions';
import { Close, Psychology, ArrowBack } from '@mui/icons-material';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import JobSelector from './JobSelector';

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

// Custom transition for modal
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
    background: theme.palette.mode === 'dark' 
      ? 'linear-gradient(135deg, #1e1e1e 0%, #2d2d2d 100%)'
      : 'linear-gradient(135deg, #ffffff 0%, #f8f9fa 100%)',
  },
}));

const ChatContainer = styled(Box)(({ theme }) => ({
  height: '400px',
  overflowY: 'auto',
  padding: theme.spacing(2),
  backgroundColor: theme.palette.mode === 'dark' 
    ? theme.palette.grey[900] 
    : theme.palette.grey[50],
  borderRadius: theme.spacing(1),
  '&::-webkit-scrollbar': {
    width: '6px',
  },
  '&::-webkit-scrollbar-track': {
    backgroundColor: 'transparent',
  },
  '&::-webkit-scrollbar-thumb': {
    backgroundColor: theme.palette.divider,
    borderRadius: '3px',
    '&:hover': {
      backgroundColor: theme.palette.text.secondary,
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
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages, isAiTyping]);

  const handleJobSelect = async (job: InterviewJob) => {
    try {
      setSelectedJob(job);
      setIsAiTyping(true);
      setChatError('');
      
      // Start interview session
      const welcomeMessage = await onStartInterview(job.id);
      
      // Add welcome message to chat
      const welcomeChat: ChatMessage = {
        id: Date.now().toString(),
        message: welcomeMessage,
        isUser: false,
        timestamp: new Date().toISOString(),
      };
      
      setMessages([welcomeChat]);
      setPhase('chat');
    } catch (err: any) {
      setChatError(err.message || 'Failed to start interview session');
    } finally {
      setIsAiTyping(false);
    }
  };

  const handleSendMessage = async (message: string) => {
    if (!selectedJob) return;

    // Add user message immediately
    const userMessage: ChatMessage = {
      id: Date.now().toString(),
      message,
      isUser: true,
      timestamp: new Date().toISOString(),
    };
    
    setMessages(prev => [...prev, userMessage]);
    setIsAiTyping(true);
    setChatError('');

    try {
      // Get AI response
      const aiResponse = await onSendMessage(selectedJob.id, message);
      
      // Add AI response
      const aiMessage: ChatMessage = {
        id: (Date.now() + 1).toString(),
        message: aiResponse,
        isUser: false,
        timestamp: new Date().toISOString(),
      };
      
      setMessages(prev => [...prev, aiMessage]);
    } catch (err: any) {
      setChatError(err.message || 'Failed to get response from interview coach');
      
      // Add error message to chat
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
    return `Interview Practice: ${selectedJob?.title}`;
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
      disableEscapeKeyDown={isAiTyping} // Prevent accidental close while AI is responding
    >
      <DialogTitle>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box display="flex" alignItems="center" gap={2}>
            {phase === 'chat' && (
              <IconButton 
                onClick={handleBackToJobSelection}
                disabled={isAiTyping}
                size="small"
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
            {/* We need to create our own job selector here or import it properly */}
            <Box>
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
                  {jobs.map((job, index) => (
                    <Paper
                      key={job.id}
                      sx={{
                        p: 3,
                        cursor: 'pointer',
                        transition: 'all 0.3s ease',
                        border: '2px solid transparent',
                        '&:hover': {
                          transform: 'translateY(-4px)',
                          borderColor: 'primary.main',
                          boxShadow: 4,
                        }
                      }}
                      onClick={() => handleJobSelect(job)}
                    >
                      <Box display="flex" alignItems="start" gap={2} mb={2}>
                        <Box
                          sx={{
                            width: 48,
                            height: 48,
                            borderRadius: '50%',
                            backgroundColor: 'primary.main',
                            color: 'primary.contrastText',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '20px',
                            fontWeight: 700,
                          }}
                        >
                          {job.company_name.charAt(0)}
                        </Box>
                        <Box flex={1}>
                          <Typography variant="h6" fontWeight={600} gutterBottom>
                            {job.title}
                          </Typography>
                          <Typography variant="body2" color="text.secondary">
                            {job.company_name} • {job.location}
                          </Typography>
                        </Box>
                      </Box>
                      
                      <Box mb={2}>
                        <Typography variant="caption" color="text.secondary" gutterBottom display="block">
                          Technologies:
                        </Typography>
                        <Box display="flex" flexWrap="wrap" gap={0.5}>
                          {job.technologies.map((tech, techIndex) => (
                            <Box
                              key={techIndex}
                              sx={{
                                px: 1,
                                py: 0.5,
                                backgroundColor: 'primary.light',
                                color: 'primary.contrastText',
                                borderRadius: 1,
                                fontSize: '12px',
                                fontWeight: 600,
                              }}
                            >
                              {tech}
                            </Box>
                          ))}
                        </Box>
                      </Box>
                      
                      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                        {job.description_preview}
                      </Typography>
                      
                      <Box
                        sx={{
                          px: 2,
                          py: 1,
                          backgroundColor: 'primary.main',
                          color: 'primary.contrastText',
                          borderRadius: 2,
                          textAlign: 'center',
                          fontWeight: 600,
                        }}
                      >
                        Start Interview Practice
                      </Box>
                    </Paper>
                  ))}
                </Box>
              )}
            </Box>
          </Box>
        )}

        {/* Chat Phase */}
        {phase === 'chat' && (
          <Box sx={{ display: 'flex', flexDirection: 'column', height: '100%' }}>
            {/* Job Context Banner */}
            <Paper elevation={0} sx={{ p: 2, backgroundColor: 'primary.main', color: 'primary.contrastText' }}>
              <Typography variant="body2" fontWeight={600}>
                🎯 Preparing for: {selectedJob?.title} at {selectedJob?.company_name}
              </Typography>
              <Typography variant="caption">
                Technologies: {selectedJob?.technologies.join(', ')}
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