import React from 'react';
import { Box, Typography, Avatar, styled, keyframes } from '@mui/material';
import { Person, SmartToy } from '@mui/icons-material';

interface ChatMessageProps {
  message: string;
  isUser: boolean;
  timestamp?: string;
  isTyping?: boolean;
}

// Animations
const slideInLeft = keyframes`
  from {
    opacity: 0;
    transform: translateX(-20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
`;

const slideInRight = keyframes`
  from {
    opacity: 0;
    transform: translateX(20px);
  }
  to {
    opacity: 1;
    transform: translateX(0);
  }
`;

const typingDot = keyframes`
  0%, 80%, 100% {
    transform: scale(0);
  }
  40% {
    transform: scale(1);
  }
`;

// Styled Components
const MessageContainer = styled(Box)<{ isUser: boolean }>(({ theme, isUser }) => ({
  display: 'flex',
  justifyContent: isUser ? 'flex-end' : 'flex-start',
  marginBottom: theme.spacing(2),
  animation: `${isUser ? slideInRight : slideInLeft} 0.3s ease-out`,
}));

const MessageBubble = styled(Box)<{ isUser: boolean }>(({ theme, isUser }) => ({
  maxWidth: '75%',
  padding: theme.spacing(1.5, 2),
  borderRadius: theme.spacing(2.5),
  backgroundColor: isUser 
    ? theme.palette.primary.main 
    : theme.palette.mode === 'dark' 
      ? theme.palette.grey[800] 
      : theme.palette.grey[100],
  color: isUser 
    ? theme.palette.primary.contrastText 
    : theme.palette.text.primary,
  borderTopLeftRadius: isUser ? theme.spacing(2.5) : theme.spacing(0.5),
  borderTopRightRadius: isUser ? theme.spacing(0.5) : theme.spacing(2.5),
  wordBreak: 'break-word',
  boxShadow: isUser 
    ? `0 2px 12px ${theme.palette.primary.main}25`
    : theme.palette.mode === 'dark'
      ? '0 2px 12px rgba(0, 0, 0, 0.3)'
      : '0 2px 12px rgba(0, 0, 0, 0.1)',
  position: 'relative',
  '&::before': isUser ? {} : {
    content: '""',
    position: 'absolute',
    top: 0,
    left: -8,
    width: 0,
    height: 0,
    borderLeft: '8px solid transparent',
    borderRight: `8px solid ${theme.palette.mode === 'dark' ? theme.palette.grey[800] : theme.palette.grey[100]}`,
    borderTop: '8px solid transparent',
  },
  '&::after': !isUser ? {} : {
    content: '""',
    position: 'absolute',
    top: 0,
    right: -8,
    width: 0,
    height: 0,
    borderLeft: `8px solid ${theme.palette.primary.main}`,
    borderRight: '8px solid transparent',
    borderTop: '8px solid transparent',
  },
}));

const TypingDot = styled(Box)<{ delay: number }>(({ delay }) => ({
  width: 8,
  height: 8,
  borderRadius: '50%',
  backgroundColor: 'currentColor',
  animation: `${typingDot} 1.4s infinite ease-in-out`,
  animationDelay: `${delay}s`,
}));

const ChatMessage: React.FC<ChatMessageProps> = ({ 
  message, 
  isUser, 
  timestamp, 
  isTyping = false 
}) => {
  const formatTimestamp = (timestamp: string) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  return (
    <MessageContainer isUser={isUser}>
      <Box
        display="flex"
        alignItems="flex-start"
        gap={1}
        flexDirection={isUser ? 'row-reverse' : 'row'}
      >
        {/* Avatar */}
        <Avatar
          sx={{
            width: 32,
            height: 32,
            backgroundColor: isUser ? 'primary.main' : 'secondary.main',
            fontSize: '16px',
            flexShrink: 0,
          }}
        >
          {isUser ? <Person sx={{ fontSize: 16 }} /> : <SmartToy sx={{ fontSize: 16 }} />}
        </Avatar>

        {/* Message Content */}
        <Box>
          <MessageBubble isUser={isUser}>
            {/* Typing Animation */}
            {isTyping ? (
              <Box display="flex" alignItems="center" gap={0.5} py={0.5}>
                <TypingDot delay={0} />
                <TypingDot delay={0.2} />
                <TypingDot delay={0.4} />
                <Typography variant="body2" sx={{ ml: 1, opacity: 0.7 }}>
                  AI is thinking...
                </Typography>
              </Box>
            ) : (
              <Typography 
                variant="body2" 
                sx={{ 
                  whiteSpace: 'pre-line',
                  lineHeight: 1.5,
                  fontSize: '14px',
                }}
              >
                {message}
              </Typography>
            )}
          </MessageBubble>

          {/* Timestamp */}
          {timestamp && !isTyping && (
            <Typography
              variant="caption"
              sx={{
                display: 'block',
                mt: 0.5,
                ml: isUser ? 'auto' : 0,
                mr: isUser ? 0 : 'auto',
                textAlign: isUser ? 'right' : 'left',
                opacity: 0.6,
                fontSize: '11px',
                color: 'text.secondary',
              }}
            >
              {formatTimestamp(timestamp)}
            </Typography>
          )}
        </Box>
      </Box>
    </MessageContainer>
  );
};

export default ChatMessage;