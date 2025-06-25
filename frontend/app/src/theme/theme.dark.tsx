import { createTheme } from '@mui/material/styles';

const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#60A5FA', // Light Blue
      light: '#93C5FD',
      dark: '#3B82F6',
      contrastText: '#0F172A',
    },
    secondary: {
      main: '#A78BFA', // Light Purple
      light: '#C4B5FD',
      dark: '#8B5CF6',
      contrastText: '#0F172A',
    },
    success: {
      main: '#34D399', // Emerald Light
      light: '#6EE7B7',
      dark: '#10B981',
      contrastText: '#0F172A',
    },
    warning: {
      main: '#FBBF24', // Amber Light
      light: '#FCD34D',
      dark: '#F59E0B',
      contrastText: '#0F172A',
    },
    error: {
      main: '#F87171', // Red Light
      light: '#FCA5A5',
      dark: '#EF4444',
      contrastText: '#0F172A',
    },
    info: {
      main: '#22D3EE', // Cyan Light
      light: '#67E8F9',
      dark: '#06B6D4',
      contrastText: '#0F172A',
    },
    background: {
      default: '#0F172A', // Slate 900
      paper: '#1E293B', // Slate 800
    },
    text: {
      primary: '#F8FAFC', // Slate 50
      secondary: '#CBD5E1', // Slate 300
    },
    divider: '#334155', // Slate 700
    action: {
      hover: '#334155', // Slate 700
      selected: '#475569', // Slate 600
      disabled: '#64748B', // Slate 500
    },
  },
  typography: {
    fontFamily: `"Inter", "Sora", -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", "Oxygen", "Ubuntu", "Cantarell", sans-serif`,
    h1: {
      fontWeight: 800,
      fontSize: '3.5rem',
      lineHeight: 1.1,
      letterSpacing: '-0.02em',
    },
    h2: {
      fontWeight: 800,
      fontSize: '2.75rem',
      lineHeight: 1.2,
      letterSpacing: '-0.01em',
    },
    h3: {
      fontWeight: 700,
      fontSize: '2.25rem',
      lineHeight: 1.2,
      letterSpacing: '-0.01em',
    },
    h4: {
      fontWeight: 700,
      fontSize: '1.875rem',
      lineHeight: 1.3,
    },
    h5: {
      fontWeight: 600,
      fontSize: '1.5rem',
      lineHeight: 1.4,
    },
    h6: {
      fontWeight: 600,
      fontSize: '1.25rem',
      lineHeight: 1.4,
    },
    subtitle1: {
      fontWeight: 500,
      fontSize: '1.125rem',
      lineHeight: 1.5,
    },
    subtitle2: {
      fontWeight: 500,
      fontSize: '1rem',
      lineHeight: 1.5,
    },
    body1: {
      fontWeight: 400,
      fontSize: '1rem',
      lineHeight: 1.6,
    },
    body2: {
      fontWeight: 400,
      fontSize: '0.875rem',
      lineHeight: 1.5,
    },
    caption: {
      fontWeight: 400,
      fontSize: '0.75rem',
      lineHeight: 1.4,
    },
    button: {
      fontWeight: 600,
      fontSize: '0.95rem',
      textTransform: 'none',
      letterSpacing: '0.01em',
    },
  },
  shape: {
    borderRadius: 12,
  },
  shadows: [
    'none',
    '0 1px 3px 0 rgba(0, 0, 0, 0.3), 0 1px 2px 0 rgba(0, 0, 0, 0.2)',
    '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.2)',
    '0 10px 15px -3px rgba(0, 0, 0, 0.3), 0 4px 6px -2px rgba(0, 0, 0, 0.2)',
    '0 20px 25px -5px rgba(0, 0, 0, 0.3), 0 10px 10px -5px rgba(0, 0, 0, 0.2)',
    '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
    '0 25px 50px -12px rgba(0, 0, 0, 0.5)',
  ],
  components: {
    MuiCssBaseline: {
      styleOverrides: {
        html: {
          scrollBehavior: 'smooth',
        },
        body: {
          background: 'linear-gradient(135deg, #0F172A 0%, #1E293B 100%)',
          backgroundAttachment: 'fixed',
        },
        '*': {
          '&::-webkit-scrollbar': {
            width: '8px',
          },
          '&::-webkit-scrollbar-track': {
            background: '#1E293B',
          },
          '&::-webkit-scrollbar-thumb': {
            background: '#475569',
            borderRadius: '4px',
            '&:hover': {
              background: '#64748B',
            },
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          borderRadius: 16,
          backgroundImage: 'none',
          backgroundColor: '#1E293B',
          border: '1px solid rgba(51, 65, 85, 0.8)',
          backdropFilter: 'blur(10px)',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.2)',
        },
        elevation0: {
          boxShadow: 'none',
          border: '1px solid rgba(51, 65, 85, 0.4)',
        },
        elevation1: {
          boxShadow: '0 1px 3px 0 rgba(0, 0, 0, 0.3), 0 1px 2px 0 rgba(0, 0, 0, 0.2)',
        },
      },
    },
    MuiCard: {
      styleOverrides: {
        root: {
          borderRadius: 20,
          backgroundColor: '#1E293B',
          border: '1px solid rgba(51, 65, 85, 0.6)',
          boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.2)',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          backgroundImage: 'none',
          '&:hover': {
            transform: 'translateY(-2px)',
            boxShadow: '0 10px 15px -3px rgba(0, 0, 0, 0.3), 0 4px 6px -2px rgba(0, 0, 0, 0.2)',
            borderColor: 'rgba(96, 165, 250, 0.4)',
          },
        },
      },
    },
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          textTransform: 'none',
          fontWeight: 600,
          fontSize: '0.95rem',
          transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
          boxShadow: 'none',
          '&:hover': {
            boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.2)',
            transform: 'translateY(-1px)',
          },
          '&:active': {
            transform: 'translateY(0)',
          },
        },
        contained: {
          background: 'linear-gradient(135deg, #60A5FA, #3B82F6)',
          color: '#0F172A',
          '&:hover': {
            background: 'linear-gradient(135deg, #93C5FD, #60A5FA)',
          },
          '&.MuiButton-containedSecondary': {
            background: 'linear-gradient(135deg, #A78BFA, #8B5CF6)',
            color: '#0F172A',
            '&:hover': {
              background: 'linear-gradient(135deg, #C4B5FD, #A78BFA)',
            },
          },
        },
        outlined: {
          borderWidth: '1.5px',
          borderColor: 'rgba(96, 165, 250, 0.5)',
          color: '#60A5FA',
          '&:hover': {
            borderWidth: '1.5px',
            borderColor: '#60A5FA',
            backgroundColor: 'rgba(96, 165, 250, 0.1)',
          },
        },
      },
    },
    MuiTextField: {
      styleOverrides: {
        root: {
          '& .MuiOutlinedInput-root': {
            borderRadius: 12,
            transition: 'all 0.3s ease',
            backgroundColor: 'rgba(30, 41, 59, 0.5)',
            '& fieldset': {
              borderWidth: '1.5px',
              borderColor: 'rgba(51, 65, 85, 0.8)',
            },
            '&:hover fieldset': {
              borderColor: 'rgba(96, 165, 250, 0.4)',
            },
            '&.Mui-focused fieldset': {
              borderWidth: '2px',
              borderColor: '#60A5FA',
            },
          },
        },
      },
    },
    MuiChip: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          fontWeight: 500,
          fontSize: '0.8rem',
          backgroundColor: 'rgba(30, 41, 59, 0.8)',
        },
        outlined: {
          borderWidth: '1.5px',
          borderColor: 'rgba(96, 165, 250, 0.3)',
        },
      },
    },
    MuiAlert: {
      styleOverrides: {
        root: {
          borderRadius: 12,
          fontWeight: 500,
          backgroundColor: 'rgba(30, 41, 59, 0.8)',
        },
      },
    },
    MuiDialog: {
      styleOverrides: {
        paper: {
          borderRadius: 24,
          backgroundColor: '#1E293B',
          backdropFilter: 'blur(20px)',
        },
      },
    },
    MuiToggleButton: {
      styleOverrides: {
        root: {
          borderRadius: 8,
          transition: 'all 0.3s ease',
          borderColor: 'rgba(96, 165, 250, 0.3)',
          color: '#60A5FA',
          '&.Mui-selected': {
            background: 'linear-gradient(135deg, #60A5FA, #3B82F6)',
            color: '#0F172A',
            '&:hover': {
              background: 'linear-gradient(135deg, #93C5FD, #60A5FA)',
            },
          },
        },
      },
    },
  },
});

export default darkTheme;