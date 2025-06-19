// src/hooks/useInterview.ts - Interview State Management Hook

import { useState, useCallback, useEffect } from 'react';
import { 
  interviewService, 
  InterviewJob,
  validateInterviewMessage,
  getFriendlyErrorMessage 
} from '../services/interviewService';

// Hook state interface
interface UseInterviewState {
  // Data
  jobs: InterviewJob[];
  
  // Loading states
  loading: boolean;
  startingInterview: boolean;
  sendingMessage: boolean;
  
  // Error states
  error: string;
  
  // Actions
  loadJobs: () => Promise<void>;
  startInterview: (jobId: string) => Promise<string>;
  sendMessage: (jobId: string, message: string) => Promise<string>;
  clearError: () => void;
  reset: () => void;
}

/**
 * Custom hook for managing interview functionality
 * 
 * Provides:
 * - Job loading with error handling
 * - Interview session management
 * - Message sending with validation
 * - Centralized error handling
 * - Loading state management
 */
export const useInterview = (): UseInterviewState => {
  // State
  const [jobs, setJobs] = useState<InterviewJob[]>([]);
  const [loading, setLoading] = useState(false);
  const [startingInterview, setStartingInterview] = useState(false);
  const [sendingMessage, setSendingMessage] = useState(false);
  const [error, setError] = useState('');

  /**
   * Load user's saved jobs for interview practice
   */
  const loadJobs = useCallback(async () => {
    try {
      setLoading(true);
      setError('');
      
      const fetchedJobs = await interviewService.getInterviewJobs();
      setJobs(fetchedJobs);
      
      console.log(`Loaded ${fetchedJobs.length} jobs for interview practice`);
    } catch (err) {
      const errorMessage = getFriendlyErrorMessage(err);
      setError(errorMessage);
      setJobs([]); // Clear jobs on error
      console.error('Failed to load interview jobs:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  /**
   * Start a new interview session
   */
  const startInterview = useCallback(async (jobId: string): Promise<string> => {
    try {
      setStartingInterview(true);
      setError('');
      
      // Validate job exists in our loaded jobs
      const selectedJob = jobs.find(job => job.id === jobId);
      if (!selectedJob) {
        throw new Error('Selected job not found. Please refresh and try again.');
      }
      
      console.log(`Starting interview for: ${selectedJob.title} at ${selectedJob.company_name}`);
      
      const welcomeMessage = await interviewService.startInterviewSession(jobId);
      
      console.log('Interview session started successfully');
      return welcomeMessage;
      
    } catch (err) {
      const errorMessage = getFriendlyErrorMessage(err);
      setError(errorMessage);
      console.error('Failed to start interview:', err);
      throw err; // Re-throw for component handling
    } finally {
      setStartingInterview(false);
    }
  }, [jobs]);

  /**
   * Send a message in the interview conversation
   */
  const sendMessage = useCallback(async (jobId: string, message: string): Promise<string> => {
    try {
      setSendingMessage(true);
      setError('');
      
      // Client-side validation
      const validation = validateInterviewMessage(message);
      if (!validation.isValid) {
        throw new Error(validation.error || 'Invalid message');
      }
      
      console.log(`Sending message for job ${jobId}:`, message.substring(0, 50) + '...');
      
      const aiResponse = await interviewService.sendInterviewMessage(jobId, message);
      
      console.log('Received AI response successfully');
      return aiResponse;
      
    } catch (err) {
      const errorMessage = getFriendlyErrorMessage(err);
      setError(errorMessage);
      console.error('Failed to send message:', err);
      throw err; // Re-throw for component handling
    } finally {
      setSendingMessage(false);
    }
  }, []);

  /**
   * Clear current error state
   */
  const clearError = useCallback(() => {
    setError('');
  }, []);

  /**
   * Reset all state to initial values
   */
  const reset = useCallback(() => {
    setJobs([]);
    setLoading(false);
    setStartingInterview(false);
    setSendingMessage(false);
    setError('');
  }, []);

  // Auto-load jobs when hook is first used
  useEffect(() => {
    loadJobs();
  }, [loadJobs]);

  // Return hook interface
  return {
    // Data
    jobs,
    
    // Loading states
    loading,
    startingInterview,
    sendingMessage,
    
    // Error state
    error,
    
    // Actions
    loadJobs,
    startInterview,
    sendMessage,
    clearError,
    reset,
  };
};

// Export types for external use
export type { UseInterviewState };