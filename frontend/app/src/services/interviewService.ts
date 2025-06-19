// src/services/interviewService.ts - Interview API Service

import apiBase from './axiosInstance';

// Types
export interface InterviewJob {
  id: string;
  title: string;
  company_name: string;
  technologies: string[];
  experience_level: string;
  location: string;
  description_preview: string;
}

export interface InterviewStartResponse {
  welcome_message: string;
  job_context: {
    id: string;
    title: string;
    company_name: string;
    technologies: string[];
  };
  timestamp: string;
}

export interface InterviewChatResponse {
  ai_response: string;
  timestamp: string;
}

// API Endpoints
const INTERVIEW_ENDPOINTS = {
  GET_JOBS: '/interview/jobs',
  START_SESSION: '/interview/start',
  CONTINUE_CHAT: '/interview/continue',
} as const;

/**
 * Interview Service Class
 * Handles all interview-related API calls
 */
class InterviewService {
  
  /**
   * Get user's saved jobs available for interview practice
   */
  async getInterviewJobs(): Promise<InterviewJob[]> {
    try {
      const response = await apiBase.get(INTERVIEW_ENDPOINTS.GET_JOBS);
      
      if (response.data && response.data.data) {
        return response.data.data;
      }
      
      return [];
    } catch (error: any) {
      console.error('Failed to fetch interview jobs:', error);
      
      // Handle specific error cases
      if (error.response?.status === 401) {
        throw new Error('Please log in to access interview practice');
      }
      
      if (error.response?.status === 403) {
        throw new Error('You don\'t have permission to access this feature');
      }
      
      if (error.response?.data?.detail) {
        throw new Error(error.response.data.detail);
      }
      
      throw new Error('Failed to load your saved jobs. Please try again.');
    }
  }

  /**
   * Start a new interview session for a specific job
   */
  async startInterviewSession(jobId: string): Promise<string> {
    try {
      const response = await apiBase.post(INTERVIEW_ENDPOINTS.START_SESSION, {
        job_id: jobId,
      });
      
      if (response.data && response.data.data) {
        const data = response.data.data as InterviewStartResponse;
        return data.welcome_message;
      }
      
      throw new Error('Invalid response from interview service');
    } catch (error: any) {
      console.error('Failed to start interview session:', error);
      
      // Handle specific error cases
      if (error.response?.status === 404) {
        throw new Error('The selected job was not found. Please try selecting another job.');
      }
      
      if (error.response?.status === 403) {
        throw new Error('You can only practice interviews for your saved jobs.');
      }
      
      if (error.response?.status === 503) {
        throw new Error('Interview AI service is temporarily unavailable. Please try again later.');
      }
      
      if (error.response?.data?.detail) {
        throw new Error(error.response.data.detail);
      }
      
      throw new Error('Failed to start interview session. Please try again.');
    }
  }

  /**
   * Send a message in an ongoing interview conversation
   */
  async sendInterviewMessage(jobId: string, message: string): Promise<string> {
    try {
      const response = await apiBase.post(INTERVIEW_ENDPOINTS.CONTINUE_CHAT, {
        job_id: jobId,
        message: message,
      });
      
      if (response.data && response.data.data) {
        const data = response.data.data as InterviewChatResponse;
        return data.ai_response;
      }
      
      throw new Error('Invalid response from interview service');
    } catch (error: any) {
      console.error('Failed to send interview message:', error);
      
      // Handle specific error cases
      if (error.response?.status === 404) {
        throw new Error('The interview session was not found. Please start a new session.');
      }
      
      if (error.response?.status === 403) {
        throw new Error('You can only practice interviews for your saved jobs.');
      }
      
      if (error.response?.status === 503) {
        throw new Error('Interview AI service is temporarily unavailable. Please try again.');
      }
      
      if (error.response?.data?.detail) {
        throw new Error(error.response.data.detail);
      }
      
      throw new Error('Failed to get response from interview coach. Please try again.');
    }
  }

  /**
   * Validate if a message is appropriate for interview context
   * (Client-side validation before sending to API)
   */
  validateMessage(message: string): { isValid: boolean; error?: string } {
    const trimmedMessage = message.trim();
    
    if (!trimmedMessage) {
      return { isValid: false, error: 'Please enter a message' };
    }
    
    if (trimmedMessage.length < 2) {
      return { isValid: false, error: 'Message is too short' };
    }
    
    if (trimmedMessage.length > 1000) {
      return { isValid: false, error: 'Message is too long (max 1000 characters)' };
    }
    
    return { isValid: true };
  }

  /**
   * Generate a friendly error message for users
   */
  getFriendlyErrorMessage(error: any): string {
    if (error.message) {
      return error.message;
    }
    
    if (typeof error === 'string') {
      return error;
    }
    
    return 'Something went wrong. Please try again.';
  }
}

// Export singleton instance
export const interviewService = new InterviewService();

// Export class for testing
export { InterviewService };

// Helper functions for external use
export const validateInterviewMessage = (message: string) => 
  interviewService.validateMessage(message);

export const getFriendlyErrorMessage = (error: any) => 
  interviewService.getFriendlyErrorMessage(error);