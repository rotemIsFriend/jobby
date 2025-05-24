import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Typography,
  MenuItem,
  Select,
  Paper,
  CircularProgress,
} from "@mui/material";
import { getFavorites, sendInterviewMessage } from "../config/apiRoutes";

interface Job {
  _id: string;
  title: string;
  company_name: string;
}

const InterviewAssistant: React.FC = () => {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string>("");
  const [response, setResponse] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const loadJobs = async () => {
      try {
        const saved = await getFavorites();
        setJobs(saved);
      } catch (err) {
        console.error("Failed to load favorites", err);
      }
    };
    loadJobs();
  }, []);

  const handleStart = async () => {
    if (!selectedJobId) return;
    setLoading(true);
    try {
      const reply = await sendInterviewMessage(selectedJobId, "start interview");
      setResponse(reply);
    } catch (err) {
      setResponse("❌ Failed to get reply from assistant.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Paper elevation={3} sx={{ p: 3, mt: 5 }}>
      <Typography variant="h5" gutterBottom>
        🎯 Interview Assistant
      </Typography>
      <Typography variant="body1" gutterBottom>
        Select one of your saved jobs and let our assistant help you prepare for your interview.
      </Typography>

      <Box mt={2}>
        <Select
          fullWidth
          value={selectedJobId}
          onChange={(e) => setSelectedJobId(e.target.value)}
          displayEmpty
        >
          <MenuItem value="" disabled>
            Select a job to begin
          </MenuItem>
          {jobs.map((job) => (
            <MenuItem key={job._id} value={job._id}>
              {job.title} @ {job.company_name}
            </MenuItem>
          ))}
        </Select>

        <Button
          variant="contained"
          color="primary"
          sx={{ mt: 2 }}
          onClick={handleStart}
          disabled={!selectedJobId || loading}
        >
          {loading ? <CircularProgress size={20} /> : "Start Practice"}
        </Button>
      </Box>

      {response && (
        <Box mt={3}>
          <Typography variant="subtitle1">Assistant:</Typography>
          <Typography variant="body2" sx={{ whiteSpace: "pre-line" }}>
            {response}
          </Typography>
        </Box>
      )}
    </Paper>
  );
};

export default InterviewAssistant;
