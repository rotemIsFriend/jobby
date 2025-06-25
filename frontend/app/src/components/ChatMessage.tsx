import React, { useState, useRef, useEffect } from 'react';
import { 
  Box, 
  Typography, 
  Avatar, 
  styled, 
  keyframes, 
  IconButton,
  Tooltip,
  Fade,
  alpha,
  useTheme
} from '@mui/material';
import { 
  Person, 
  SmartToy, 
  ContentCopy, 
  ThumbUp, 
  ThumbDown,
  VolumeUp,
  Check
} from '@mui/icons-material';

interface ChatMessageProps {
  message: string;
  isUser: boolean;
  timestamp?: string;
  isTyping?: boolean;
  userName?: string;
  onCopy?: (message: string) => void;
  onFeedback?: (isPositive: boolean, messageId?: string) => void;
  messageId?: string;
  isLastMessage?: boolean;
}

// Enhanced animations
const slideInLeft = keyframes`
  from {
    opacity: 0;
    transform: translateX(-30px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateX(0) scale(1);
  }
`;

const slideInRight = keyframes`
  from {
    opacity: 0;
    transform: translateX(30px) scale(0.95);
  }
  to {
    opacity: 1;
    transform: translateX(0) scale(1);
  }
`;

const typingDot = keyframes`
  0%, 80%, 100% {
    transform: scale(0.8);
    opacity: 0.5;
  }
  40% {
    transform: scale(1.2);
    opacity: 1;
  }
`;

const pulseGlow = keyframes`
  0%, 100% {
    box-shadow: 0 0 5px rgba(33, 150, 243, 0.3);
  }
  50% {
    box-shadow: 0 0 20px rgba(33, 150, 243, 0.6);
  }
`;

// Styled Components
const MessageContainer = styled(Box)<{ isUser: boolean }>(({ theme, isUser }) => ({
  display: 'flex',
  justifyContent: isUser ? 'flex-end' : 'flex-start',
  marginBottom: theme.spacing(2),
  animation: `${isUser ? slideInRight : slideInLeft} 0.4s cubic-bezier(0.4, 0, 0.2, 1)`,
  position: 'relative',
  '&:hover .message-actions': {
    opacity: 1,
    transform: 'translateY(0)',
  },
}));

const MessageBubble = styled(Box)<{ isUser: boolean; isTyping?: boolean }>(({ theme, isUser, isTyping }) => ({
  maxWidth: '75%',
  padding: theme.spacing(1.5, 2.5),
  borderRadius: theme.spacing(2.5),
  backgroundColor: isUser 
    ? `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`
    : alpha(theme.palette.background.paper, 0.8),
  background: isUser 
    ? `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.primary.dark})`
    : alpha(theme.palette.background.paper, 0.9),
  color: isUser 
    ? theme.palette.primary.contrastText 
    : theme.palette.text.primary,
  borderTopLeftRadius: isUser ? theme.spacing(2.5) : theme.spacing(0.8),
  borderTopRightRadius: isUser ? theme.spacing(0.8) : theme.spacing(2.5),
  wordBreak: 'break-word',
  backdropFilter: 'blur(8px)',
  border: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
  boxShadow: isUser 
    ? `0 4px 20px ${alpha(theme.palette.primary.main, 0.3)}`
    : `0 4px 20px ${alpha(theme.palette.common.black, 0.08)}`,
  position: 'relative',
  transition: 'all 0.3s ease',
  ...(isTyping && {
    animation: `${pulseGlow} 2s infinite`,
  }),
  '&:hover': {
    transform: 'translateY(-1px)',
    boxShadow: isUser 
      ? `0 6px 25px ${alpha(theme.palette.primary.main, 0.4)}`
      : `0 6px 25px ${alpha(theme.palette.common.black, 0.12)}`,
  },
}));

const TypingDot = styled(Box)<{ delay: number }>(({ theme, delay }) => ({
  width: 8,
  height: 8,
  borderRadius: '50%',
  backgroundColor: theme.palette.primary.main,
  animation: `${typingDot} 1.6s infinite ease-in-out`,
  animationDelay: `${delay}s`,
}));

const MessageActions = styled(Box)(({ theme }) => ({
  display: 'flex',
  gap: theme.spacing(0.5),
  opacity: 0,
  transform: 'translateY(5px)',
  transition: 'all 0.2s ease',
  marginTop: theme.spacing(0.5),
}));

const ActionButton = styled(IconButton)(({ theme }) => ({
  padding: theme.spacing(0.5),
  fontSize: '0.875rem',
  color: theme.palette.text.secondary,
  transition: 'all 0.2s ease',
  '&:hover': {
    color: theme.palette.primary.main,
    backgroundColor: alpha(theme.palette.primary.main, 0.08),
    transform: 'scale(1.1)',
  },
}));

const ChatMessage: React.FC<ChatMessageProps> = ({ 
  message, 
  isUser, 
  timestamp, 
  isTyping = false,
  userName,
  onCopy,
  onFeedback,
  messageId,
  isLastMessage = false
}) => {
  const [copied, setCopied] = useState(false);
  const [feedback, setFeedback] = useState<'positive' | 'negative' | null>(null);
  const messageRef = useRef<HTMLDivElement>(null);
  const theme = useTheme();

  // Auto-scroll to last message
  useEffect(() => {
    if (isLastMessage && messageRef.current) {
      messageRef.current.scrollIntoView({ 
        behavior: 'smooth', 
        block: 'end' 
      });
    }
  }, [isLastMessage, message]);

  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    const now = new Date();
    const diffInHours = Math.abs(now.getTime() - date.getTime()) / (1000 * 60 * 60);
    
    if (diffInHours < 24) {
      return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
      return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
  };

  const handleCopy = async () => {
    if (navigator.clipboard && onCopy) {
      try {
        await navigator.clipboard.writeText(message);
        onCopy(message);
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
      } catch (err) {
        console.error('Failed to copy message:', err);
      }
    }
  };

  const handleFeedback = (isPositive: boolean) => {
    if (onFeedback) {
      onFeedback(isPositive, messageId);
      setFeedback(isPositive ? 'positive' : 'negative');
    }
  };

  const handleSpeak = () => {
    if ('speechSynthesis' in window) {
      const utterance = new SpeechSynthesisUtterance(message);
      utterance.rate = 0.9;
      utterance.pitch = 1;
      utterance.volume = 0.8;
      speechSynthesis.speak(utterance);
    }
  };

  const getUserInitials = () => {
    if (userName) {
      return userName.split(' ').map(name => name[0]).join('').toUpperCase();
    }
    return 'U';
  };

  return (
    <MessageContainer isUser={isUser} ref={messageRef}>
      <Box
        display="flex"
        alignItems="flex-start"
        gap={1.5}
        flexDirection={isUser ? 'row-reverse' : 'row'}
        width="100%"
      >
        {/* Enhanced Avatar */}
        <Avatar
          sx={{
            width: 36,
            height: 36,
            backgroundColor: isUser ? 'primary.main' : 'secondary.main',
            fontSize: '14px',
            fontWeight: 600,
            flexShrink: 0,
            border: `2px solid ${alpha(theme.palette.background.paper, 0.8)}`,
            boxShadow: `0 2px 8px ${alpha(theme.palette.common.black, 0.15)}`,
            transition: 'all 0.3s ease',
            '&:hover': {
              transform: 'scale(1.05)',
            },
          }}
        >
          {isUser ? (
            userName ? getUserInitials() : <Person sx={{ fontSize: 18 }} />
          ) : (
            <SmartToy sx={{ fontSize: 18 }} />
          )}
        </Avatar>

        {/* Message Content */}
        <Box flex={1}>
          {/* Username for non-user messages */}
          {!isUser && (
            <Typography
              variant="caption"
              sx={{
                display: 'block',
                mb: 0.5,
                color: 'text.secondary',
                fontWeight: 500,
                fontSize: '0.75rem',
              }}
            >
              AI Assistant
            </Typography>
          )}

          <MessageBubble isUser={isUser} isTyping={isTyping}>
            {/* Typing Animation */}
            {isTyping ? (
              <Box display="flex" alignItems="center" gap={1} py={1}>
                <Box display="flex" gap={0.5}>
                  <TypingDot delay={0} />
                  <TypingDot delay={0.2} />
                  <TypingDot delay={0.4} />
                </Box>
                <Typography variant="body2" sx={{ opacity: 0.8, fontSize: '0.875rem' }}>
                  Thinking...
                </Typography>
              </Box>
            ) : (
              <Typography 
                variant="body2" 
                sx={{ 
                  whiteSpace: 'pre-line',
                  lineHeight: 1.6,
                  fontSize: '0.875rem',
                  fontWeight: 400,
                }}
              >
                {message}
              </Typography>
            )}
          </MessageBubble>

          {/* Message Actions - Only for AI messages */}
          {!isUser && !isTyping && (
            <MessageActions className="message-actions">
              <Tooltip title={copied ? "Copied!" : "Copy message"}>
                <ActionButton onClick={handleCopy} size="small">
                  {copied ? <Check sx={{ fontSize: 16 }} /> : <ContentCopy sx={{ fontSize: 16 }} />}
                </ActionButton>
              </Tooltip>

              <Tooltip title="Read aloud">
                <ActionButton onClick={handleSpeak} size="small">
                  <VolumeUp sx={{ fontSize: 16 }} />
                </ActionButton>
              </Tooltip>

              <Tooltip title="Helpful response">
                <ActionButton 
                  onClick={() => handleFeedback(true)} 
                  size="small"
                  sx={{ 
                    color: feedback === 'positive' ? 'success.main' : 'text.secondary' 
                  }}
                >
                  <ThumbUp sx={{ fontSize: 16 }} />
                </ActionButton>
              </Tooltip>

              <Tooltip title="Not helpful">
                <ActionButton 
                  onClick={() => handleFeedback(false)} 
                  size="small"
                  sx={{ 
                    color: feedback === 'negative' ? 'error.main' : 'text.secondary' 
                  }}
                >
                  <ThumbDown sx={{ fontSize: 16 }} />
                </ActionButton>
              </Tooltip>
            </MessageActions>
          )}

          {/* Timestamp */}
          {timestamp && !isTyping && (
            <Fade in timeout={1000}>
              <Typography
                variant="caption"
                sx={{
                  display: 'block',
                  mt: 0.5,
                  textAlign: isUser ? 'right' : 'left',
                  opacity: 0.6,
                  fontSize: '0.75rem',
                  color: 'text.secondary',
                  fontWeight: 400,
                }}
              >
                {formatTimestamp(timestamp)}
              </Typography>
            </Fade>
          )}
        </Box>
      </Box>
    </MessageContainer>
  );
};

export default ChatMessage;