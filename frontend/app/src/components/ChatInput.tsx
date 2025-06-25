import React, { useState, useRef, useEffect, useCallback } from 'react';
import { 
  Box, 
  TextField, 
  IconButton, 
  InputAdornment,
  styled,
  CircularProgress,
  Tooltip,
  Typography,
  alpha,
  useTheme
} from '@mui/material';
import { Send, AttachFile, EmojiEmotions } from '@mui/icons-material';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  disabled?: boolean;
  placeholder?: string;
  isAiTyping?: boolean;
  maxLength?: number;
  allowAttachments?: boolean;
}

const StyledTextField = styled(TextField)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: theme.spacing(3),
    backgroundColor: alpha(theme.palette.background.paper, 0.8),
    backdropFilter: 'blur(8px)',
    border: `1px solid ${alpha(theme.palette.divider, 0.2)}`,
    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
    '&:hover': {
      backgroundColor: alpha(theme.palette.background.paper, 0.9),
      borderColor: alpha(theme.palette.primary.main, 0.3),
      transform: 'translateY(-1px)',
      boxShadow: `0 4px 12px ${alpha(theme.palette.primary.main, 0.1)}`,
    },
    '&.Mui-focused': {
      backgroundColor: theme.palette.background.paper,
      borderColor: theme.palette.primary.main,
      boxShadow: `0 0 0 3px ${alpha(theme.palette.primary.main, 0.1)}`,
      transform: 'translateY(-2px)',
    },
    '&.Mui-disabled': {
      backgroundColor: alpha(theme.palette.action.disabled, 0.1),
    },
  },
  '& .MuiOutlinedInput-input': {
    padding: theme.spacing(1.5, 2),
    fontSize: '14px',
    lineHeight: 1.5,
    '&::placeholder': {
      opacity: 0.7,
      fontStyle: 'italic',
    },
  },
  '& .MuiOutlinedInput-notchedOutline': {
    border: 'none',
  },
}));

const SendButton = styled(IconButton)(({ theme }) => ({
  padding: theme.spacing(1.2),
  marginLeft: theme.spacing(1),
  background: `linear-gradient(135deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
  color: theme.palette.primary.contrastText,
  borderRadius: theme.spacing(2),
  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
  boxShadow: `0 2px 8px ${alpha(theme.palette.primary.main, 0.3)}`,
  '&:hover': {
    transform: 'translateY(-2px) scale(1.05)',
    boxShadow: `0 6px 16px ${alpha(theme.palette.primary.main, 0.4)}`,
  },
  '&:active': {
    transform: 'translateY(-1px) scale(0.98)',
  },
  '&.Mui-disabled': {
    background: alpha(theme.palette.action.disabled, 0.3),
    color: theme.palette.action.disabled,
    transform: 'none',
    boxShadow: 'none',
  },
}));

const ActionButton = styled(IconButton)(({ theme }) => ({
  padding: theme.spacing(0.8),
  color: theme.palette.text.secondary,
  transition: 'all 0.2s ease',
  '&:hover': {
    color: theme.palette.primary.main,
    backgroundColor: alpha(theme.palette.primary.main, 0.08),
    transform: 'scale(1.1)',
  },
  '&:active': {
    transform: 'scale(0.95)',
  },
}));

const ChatInput: React.FC<ChatInputProps> = ({ 
  onSendMessage, 
  disabled = false, 
  placeholder = "Type your message...",
  isAiTyping = false,
  maxLength = 1000,
  allowAttachments = false
}) => {
  const [message, setMessage] = useState('');
  const [isFocused, setIsFocused] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const theme = useTheme();

  // Auto-focus input when enabled
  useEffect(() => {
    if (!disabled && inputRef.current) {
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [disabled]);

  const handleSend = useCallback(() => {
    const trimmedMessage = message.trim();
    if (trimmedMessage && !disabled && !isAiTyping) {
      onSendMessage(trimmedMessage);
      setMessage('');
      
      // Smooth refocus after sending
      requestAnimationFrame(() => {
        inputRef.current?.focus();
      });
    }
  }, [message, disabled, isAiTyping, onSendMessage]);

  const handleKeyPress = useCallback((event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  }, [handleSend]);

  const handleInputChange = useCallback((event: React.ChangeEvent<HTMLInputElement>) => {
    const newValue = event.target.value;
    if (newValue.length <= maxLength) {
      setMessage(newValue);
    }
  }, [maxLength]);

  const handleFocus = () => setIsFocused(true);
  const handleBlur = () => setIsFocused(false);

  const handleAttachment = () => {
    // Create a file input and trigger it
    const fileInput = document.createElement('input');
    fileInput.type = 'file';
    fileInput.accept = 'image/*,.pdf,.doc,.docx,.txt';
    fileInput.onchange = (e) => {
      const file = (e.target as HTMLInputElement).files?.[0];
      if (file) {
        // In a real implementation, you would upload the file here
        console.log('File selected:', file.name);
        // For now, just add the filename to the message
        setMessage(prev => prev + `[Attached: ${file.name}] `);
      }
    };
    fileInput.click();
  };

  const isInputDisabled = disabled || isAiTyping;
  const isSendDisabled = isInputDisabled || !message.trim();

  const getPlaceholderText = () => {
    if (isAiTyping) return "AI is responding...";
    if (disabled) return "Chat is disabled";
    return placeholder;
  };

  const remainingChars = maxLength - message.length;
  const showCharCount = message.length > maxLength * 0.8;

  return (
    <Box 
      sx={{ 
        p: { xs: 2, sm: 3 },
        background: `linear-gradient(180deg, transparent 0%, ${alpha(theme.palette.background.default, 0.8)} 100%)`,
        backdropFilter: 'blur(8px)',
        borderTop: `1px solid ${alpha(theme.palette.divider, 0.1)}`,
        position: 'relative',
      }}
    >
      {/* Typing indicator */}
      {isAiTyping && (
        <Box 
          sx={{ 
            display: 'flex', 
            alignItems: 'center', 
            gap: 1, 
            mb: 2,
            color: 'text.secondary',
            fontSize: '0.875rem'
          }}
        >
          <Box sx={{ display: 'flex', gap: 0.5 }}>
            {[0, 1, 2].map((i) => (
              <Box
                key={i}
                sx={{
                  width: 6,
                  height: 6,
                  borderRadius: '50%',
                  backgroundColor: 'primary.main',
                  animation: 'pulse 1.4s infinite',
                  animationDelay: `${i * 0.2}s`,
                  '@keyframes pulse': {
                    '0%, 80%, 100%': { opacity: 0.3, transform: 'scale(0.8)' },
                    '40%': { opacity: 1, transform: 'scale(1)' },
                  },
                }}
              />
            ))}
          </Box>
          <Typography variant="body2">AI is thinking...</Typography>
        </Box>
      )}

      <Box display="flex" alignItems="flex-end" gap={1}>
        <Box sx={{ flex: 1, position: 'relative' }}>
          <StyledTextField
            ref={inputRef}
            fullWidth
            multiline
            maxRows={4}
            value={message}
            onChange={handleInputChange}
            onKeyPress={handleKeyPress}
            onFocus={handleFocus}
            onBlur={handleBlur}
            placeholder={getPlaceholderText()}
            disabled={isInputDisabled}
            variant="outlined"
            InputProps={{
              startAdornment: allowAttachments && (
                <InputAdornment position="start">
                  <Tooltip title="Attach file">
                    <ActionButton
                      onClick={handleAttachment}
                      disabled={isInputDisabled}
                      size="small"
                    >
                      <AttachFile sx={{ fontSize: 18 }} />
                    </ActionButton>
                  </Tooltip>
                </InputAdornment>
              ),
              endAdornment: (
                <InputAdornment position="end">
                  <Tooltip title="Emoji">
                    <ActionButton
                      disabled={isInputDisabled}
                      size="small"
                      onClick={() => {
                        // Simple emoji insertion - in real app you'd use an emoji picker
                        setMessage(prev => prev + '😊 ');
                        inputRef.current?.focus();
                      }}
                    >
                      <EmojiEmotions sx={{ fontSize: 18 }} />
                    </ActionButton>
                  </Tooltip>
                </InputAdornment>
              ),
            }}
          />
          
          {/* Character count */}
          {showCharCount && (
            <Typography
              variant="caption"
              sx={{
                position: 'absolute',
                bottom: -20,
                right: 8,
                color: remainingChars < 50 ? 'error.main' : 'text.secondary',
                fontSize: '0.75rem',
              }}
            >
              {remainingChars} characters remaining
            </Typography>
          )}
        </Box>
        
        <Tooltip 
          title={
            isSendDisabled 
              ? "Type a message to send" 
              : "Send message (Enter)"
          }
        >
          <span>
            <SendButton
              onClick={handleSend}
              disabled={isSendDisabled}
              size="large"
            >
              {isAiTyping ? (
                <CircularProgress 
                  size={18} 
                  color="inherit"
                  thickness={3}
                />
              ) : (
                <Send sx={{ fontSize: 18 }} />
              )}
            </SendButton>
          </span>
        </Tooltip>
      </Box>

      {/* Focus indicator */}
      {isFocused && !isInputDisabled && (
        <Box
          sx={{
            position: 'absolute',
            bottom: 0,
            left: '50%',
            transform: 'translateX(-50%)',
            width: 60,
            height: 3,
            background: `linear-gradient(90deg, ${theme.palette.primary.main}, ${theme.palette.secondary.main})`,
            borderRadius: '3px 3px 0 0',
            animation: 'slideIn 0.3s ease-out',
            '@keyframes slideIn': {
              from: { width: 0 },
              to: { width: 60 },
            },
          }}
        />
      )}
    </Box>
  );
};

export default ChatInput;