import React from 'react';
import { Paper, Stack, Typography } from '@mui/material';

interface Props {
  username: string;
}

const DashboardWelcome: React.FC<Props> = ({ username }) => {
  return (
    <Paper elevation={3} sx={{ p: 4, mb: 4 }}>
      <Stack spacing={1}>
        <Typography variant="h4" fontWeight={600}>
          Welcome back, {username} 👋
        </Typography>
        <Typography variant="body1" color="text.secondary">
          Here at <strong>Jobby</strong>, you can:
          <ul style={{ marginTop: 8 }}>
            <li>⭐ Save jobs for later and organize your favorites</li>
            <li>🧠 Use our smart AI chatbot to prepare for interviews</li>
            <li>💼 Explore new opportunities tailored to your profile</li>
          </ul>
        </Typography>
      </Stack>
    </Paper>
  );
};

export default DashboardWelcome;
