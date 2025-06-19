import React, { useState, useRef, useEffect } from 'react';
import { 
  Box, 
  TextField, 
  IconButton, 
  InputAdornment,
  styled,
  CircularProgress,
  Tooltip
} from '@mui/material';
import { Send, Mic, MicOff } from '@mui/icons-material';

interface ChatInputProps {
  onSendMessage: (message: string) => void;
  disabled?: boolean;
  placeholder?: string;
  isAiTyping?: boolean;
}

const StyledTextField = styled(TextField)(({ theme }) => ({
  '& .MuiOutlinedInput-root': {
    borderRadius: theme.spacing(3),
    backgroundColor: theme.palette.mode === 'dark' 
      ? theme.palette.grey[800] 
      : theme.palette.grey[50],
    transition: 'all 0.2s ease-in-out',
    '&:hover': {
      backgroundColor: theme.palette.mode === 'dark' 
        ? theme.palette.grey[700] 
        : theme.palette.grey[100],
    },
    '&.Mui-focused': {
      backgroundColor: theme.palette.background.paper,
      boxShadow: `0 0 0 2px ${theme.palette.primary.main}25`,
    },
  },
  '& .MuiOutlinedInput-input': {
    padding: theme.spacing(1.5, 2),
    fontSize: '14px',
    lineHeight: 1.5,
    '&::placeholder': {
      opacity: 0.7,
    },
  },
}));

const SendButton = styled(IconButton)(({ theme }) => ({
  padding: theme.spacing(1),
  marginLeft: theme.spacing(0.5),
  backgroundColor: theme.palette.primary.main,
  color: theme.palette.primary.contrastText,
  transition: 'all 0.2s ease-in-out',
  '&:hover': {
    backgroundColor: theme.palette.primary.dark,
    transform: 'scale(1.05)',
  },
  '&:active': {
    transform: 'scale(0.95)',
  },
  '&.Mui-disabled': {
    backgroundColor: theme.palette.action.disabled,
    color: theme.palette.action.disabled,
  },
}));

const ChatInput: React.FC<ChatInputProps> = ({ 
  onSendMessage, 
  disabled = false, 
  placeholder = "Type your response...",
  isAiTyping = false
}) => {
  const [message, setMessage] = useState('');
  const [isListening, setIsListening] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Auto-focus input when enabled
  useEffect(() => {
    if (!disabled && inputRef.current) {
      inputRef.current.focus();
    }
  }, [disabled]);

  const handleSend = () => {
    const trimmedMessage = message.trim();
    if (trimmedMessage && !disabled) {
      onSendMessage(trimmedMessage);
      setMessage('');
      // Refocus input after sending
      setTimeout(() => {
        if (inputRef.current) {
          inputRef.current.focus();
        }
      }, 100);
    }
  };

  const handleKeyPress = (event: React.KeyboardEvent) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleSend();
    }
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    setMessage(event.target.value);
  };

  // Mock voice recognition toggle
  const toggleVoiceRecording = () => {
    setIsListening(!isListening);
    // In a real implementation, this would start/stop speech recognition
    if (!isListening) {
      // Simulate voice input after 2 seconds
      setTimeout(() => {
        setMessage("This is a simulated voice input");
        setIsListening(false);
      }, 2000);
    }
  };

  const isInputDisabled = disabled || isAiTyping;
  const isSendDisabled = isInputDisabled || !message.trim();

  const getPlaceholderText = () => {
    if (isAiTyping) return "AI is responding...";
    if (disabled) return "Chat is disabled";
    if (isListening) return "Listening...";
    return placeholder;
  };

  return (
    <Box 
      sx={{ 
        p: 2,
        backgroundColor: 'background.default',
        borderTop: 1,
        borderColor: 'divider',
      }}
    >
      <Box display="flex" alignItems="flex-end" gap={1}>
        <StyledTextField
          ref={inputRef}
          fullWidth
          multiline
          maxRows={4}
          value={message}
          onChange={handleInputChange}
          onKeyPress={handleKeyPress}
          placeholder={getPlaceholderText()}
          disabled={isInputDisabled}
          variant="outlined"
          InputProps={{
            endAdornment: (
              <InputAdornment position="end">
                <Tooltip title={isListening ? "Stop recording" : "Voice input"}>
                  <IconButton
                    onClick={toggleVoiceRecording}
                    disabled={isInputDisabled}
                    size="small"
                    sx={{
                      color: isListening ? 'error.main' : 'text.secondary',
                      '&:hover': {
                        color: isListening ? 'error.dark' : 'primary.main',
                      },
                    }}
                  >
                    {isListening ? (
                      <MicOff sx={{ fontSize: 20 }} />
                    ) : (
                      <Mic sx={{ fontSize: 20 }} />
                    )}
                  </IconButton>
                </Tooltip>
              </InputAdornment>
            ),
          }}
        />
        
        <Tooltip title={isSendDisabled ? "Type a message to send" : "Send message"}>
          <span>
            <SendButton
              onClick={handleSend}
              disabled={isSendDisabled}
              size="large"
            >
              {isAiTyping ? (
                <CircularProgress size={20} color="inherit" />
              ) : (
                <Send sx={{ fontSize: 20 }} />
              )}
            </SendButton>
          </span>
        </Tooltip>
      </Box>
      
      {/* Character count hint for long messages */}
      {message.length > 100 && (
        <Box mt={1} textAlign="right">
          <span 
            style={{ 
              fontSize: '12px', 
              color: message.length > 500 ? '#f44336' : '#666',
            }}
          >
            {message.length}/500
          </span>
        </Box>
      )}
      
      {/* Typing indicator */}
      {isListening && (
        <Box mt={1} display="flex" alignItems="center" gap={1}>
          <Box
            sx={{
              width: 8,
              height: 8,
              borderRadius: '50%',
              backgroundColor: 'error.main',
              animation: 'pulse 1s infinite',
              '@keyframes pulse': {
                '0%, 100%': { opacity: 1 },
                '50%': { opacity: 0.5 },
              },
            }}
          />
          <span style={{ fontSize: '12px', color: '#666' }}>
            Listening for voice input...
          </span>
        </Box>
      )}
    </Box>
  );
};

export default ChatInput;