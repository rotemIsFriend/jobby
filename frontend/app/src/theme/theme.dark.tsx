// theme.dark.tsx
import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#66d9ef',
    },
    secondary: {
      main: '#c792ea',
    },
    background: {
      default: '#121212',
      paper: '#1e1e1e',
    },
    text: {
      primary: '#ffffff',
      secondary: '#b0bec5',
    },
  },
  typography: {
    fontFamily: `"Inter", "Sora", "Roboto", "Helvetica", "Arial", sans-serif`,
  },
  shape: {
    borderRadius: 16,
  },
});

export default theme;
