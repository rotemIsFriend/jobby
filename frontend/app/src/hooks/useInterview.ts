// src/hooks/useInterview.ts - Clean version without ANY _id references

import { useState, useCallback, useEffect } from 'react';
import { 
  interviewService, 
  InterviewJob,
  validateInterviewMessage,
  getFriendlyErrorMessage 
} from '../services/interviewService';

// Enhanced error type
interface InterviewError {
  message: string;
  code?: string;
  statusCode?: number;
}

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
  lastError: InterviewError | null;
  
  // Actions
  loadJobs: () => Promise<void>;
  startInterview: (jobId: string) => Promise<string>;
  sendMessage: (jobId: string, message: string) => Promise<string>;
  clearError: () => void;
  reset: () => void;
  
  // Helper methods
  validateMessage: (message: string) => { isValid: boolean; error?: string };
  getJobById: (jobId: string) => InterviewJob | undefined;
}

/**
 * Custom hook for managing interview functionality
 * Backend provides jobs with normalized 'id' field only
 */
export const useInterview = (): UseInterviewState => {
  // State
  const [jobs, setJobs] = useState<InterviewJob[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [startingInterview, setStartingInterview] = useState<boolean>(false);
  const [sendingMessage, setSendingMessage] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [lastError, setLastError] = useState<InterviewError | null>(null);

  /**
   * Enhanced error handler
   */
  const handleError = useCallback((err: any, context: string): InterviewError => {
    const errorObj: InterviewError = {
      message: getFriendlyErrorMessage(err),
      code: err.code || err.name,
      statusCode: err.response?.status
    };
    
    setLastError(errorObj);
    setError(errorObj.message);
    
    console.error(`❌ Interview ${context} error:`, {
      originalError: err,
      processedError: errorObj,
      context
    });
    
    return errorObj;
  }, []);

  /**
   * Load user's saved jobs for interview practice
   * Backend normalizes all jobs to have 'id' field
   */
  const loadJobs = useCallback(async (): Promise<void> => {
    try {
      setLoading(true);
      setError('');
      setLastError(null);
      
      console.log('🔄 Loading interview jobs...');
      
      const fetchedJobs: InterviewJob[] = await interviewService.getInterviewJobs();
      
      console.log('📥 Fetched jobs from backend:', fetchedJobs);
      
      // Validate jobs - backend should provide clean data with 'id' field
      const validJobs = fetchedJobs.filter((job, index): job is InterviewJob => {
        const hasId = !!job.id;
        const hasTitle = !!job.title;
        const hasCompany = !!job.company_name;
        
        console.log(`🔍 Validating job ${index}:`, {
          id: job.id,
          title: job.title,
          company: job.company_name,
          valid: hasId && hasTitle && hasCompany
        });
        
        return hasId && hasTitle && hasCompany;
      });
      
      setJobs(validJobs);
      
      console.log(`✅ Loaded ${validJobs.length} valid interview jobs`);
      
      if (validJobs.length !== fetchedJobs.length) {
        console.warn(`⚠️ Filtered out ${fetchedJobs.length - validJobs.length} invalid jobs`);
      }
      
    } catch (err: any) {
      handleError(err, 'load jobs');
      setJobs([]);
    } finally {
      setLoading(false);
    }
  }, [handleError]);

  /**
   * Start a new interview session
   * Uses job.id to find and validate the selected job
   */
  const startInterview = useCallback(async (jobId: string): Promise<string> => {
    try {
      setStartingInterview(true);
      setError('');
      setLastError(null);
      
      console.log('🚀 Starting interview for job ID:', jobId);
      
      // Validate jobId parameter
      if (!jobId || typeof jobId !== 'string' || jobId.trim() === '') {
        throw new Error('Invalid job ID provided');
      }
      
      // Find job using only 'id' field (no _id fallback needed)
      const selectedJob = jobs.find(job => job.id === jobId);
      
      if (!selectedJob) {
        console.error('❌ Job not found. Available job IDs:', jobs.map(j => j.id));
        throw new Error('Selected job not found. Please refresh and try again.');
      }
      
      console.log(`🎯 Starting interview for: ${selectedJob.title} at ${selectedJob.company_name}`);
      
      const welcomeMessage = await interviewService.startInterviewSession(jobId);
      
      console.log('✅ Interview session started successfully');
      
      return welcomeMessage;
      
    } catch (err: any) {
      handleError(err, 'start interview');
      throw err;
    } finally {
      setStartingInterview(false);
    }
  }, [jobs, handleError]);

  /**
   * Send a message in the interview conversation
   */
  const sendMessage = useCallback(async (jobId: string, message: string): Promise<string> => {
    try {
      setSendingMessage(true);
      setError('');
      setLastError(null);
      
      console.log('💬 Sending message for job:', jobId);
      
      // Validate inputs
      if (!jobId || typeof jobId !== 'string' || jobId.trim() === '') {
        throw new Error('Invalid job ID provided');
      }
      
      if (!message || typeof message !== 'string') {
        throw new Error('Invalid message provided');
      }
      
      // Client-side validation
      const validation = validateInterviewMessage(message);
      if (!validation.isValid) {
        throw new Error(validation.error || 'Invalid message');
      }
      
      const aiResponse = await interviewService.sendInterviewMessage(jobId, message);
      
      console.log('✅ Received AI response successfully');
      
      return aiResponse;
      
    } catch (err: any) {
      handleError(err, 'send message');
      throw err;
    } finally {
      setSendingMessage(false);
    }
  }, [handleError]);

  /**
   * Clear current error state
   */
  const clearError = useCallback((): void => {
    setError('');
    setLastError(null);
  }, []);

  /**
   * Reset all state to initial values
   */
  const reset = useCallback((): void => {
    setJobs([]);
    setLoading(false);
    setStartingInterview(false);
    setSendingMessage(false);
    setError('');
    setLastError(null);
  }, []);

  /**
   * Validate a message before sending
   */
  const validateMessage = useCallback((message: string): { isValid: boolean; error?: string } => {
    return validateInterviewMessage(message);
  }, []);

  /**
   * Get a job by ID - uses only 'id' field
   */
  const getJobById = useCallback((jobId: string): InterviewJob | undefined => {
    const found = jobs.find(job => job.id === jobId);
    
    if (!found) {
      console.warn(`🔍 Job not found with ID: ${jobId}`);
      console.warn('Available jobs:', jobs.map(j => ({ id: j.id, title: j.title })));
    }
    
    return found;
  }, [jobs]);

  // Auto-load jobs when hook is first used
  useEffect(() => {
    console.log('🎯 useInterview hook mounted, loading jobs...');
    loadJobs();
  }, [loadJobs]);

  // Debug logging
  useEffect(() => {
    console.log('📊 Interview hook state:', {
      jobsCount: jobs.length,
      jobIds: jobs.map(j => j.id), // Only 'id' field used
      loading,
      startingInterview,
      sendingMessage,
      hasError: !!error
    });
  }, [jobs, loading, startingInterview, sendingMessage, error]);

  return {
    // Data
    jobs,
    
    // Loading states
    loading,
    startingInterview,
    sendingMessage,
    
    // Error states
    error,
    lastError,
    
    // Actions
    loadJobs,
    startInterview,
    sendMessage,
    clearError,
    reset,
    
    // Helper methods
    validateMessage,
    getJobById,
  };
};

export type { UseInterviewState, InterviewError };