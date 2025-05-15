import { createTheme } from '@mui/material/styles';

const theme = createTheme({
  palette: {
    primary: {
      main: '#5B9DF9',
    },
    secondary: {
      main: '#00B894',
    },
    background: {
      default: '#F5F7FA',
    },
    text: {
      primary: '#212529',
    },
  },
  shape: {
    borderRadius: 10,
  },
  typography: {
    fontFamily: 'Roboto, Arial, sans-serif',
    button: {
      textTransform: 'none',
      fontWeight: 600,
    },
  },
});

export default theme;
