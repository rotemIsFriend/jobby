// src/services/interviewService.ts - Fixed to match backend API exactly

import apiBase from '../config/apiBase';
import { AxiosError } from 'axios';

// Remove duplicate auth interceptor - now handled in apiBase.ts

// Error types for better type safety
interface BackendErrorResponse {
  detail?: string;
  message?: string;
  error?: string;
}

interface ServiceError extends Error {
  response?: {
    status: number;
    statusText: string;
    data: BackendErrorResponse;
  };
  code?: string;
  request?: unknown;
}

// Updated Types to match backend response format
export interface InterviewJob {
  id: string;           // Backend always returns string id
  title: string;
  company_name: string; // Backend normalizes to company_name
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

// API response wrapper interface (backend uses create_response)
interface APIResponse<T> {
  data: T;
  message: string;
  success?: boolean;
}

// API Endpoints - now matching backend exactly
const INTERVIEW_ENDPOINTS = {
  GET_JOBS: '/interview/jobs',
  START_SESSION: '/interview/start',
  CONTINUE_CHAT: '/interview/continue',
  HEALTH_CHECK: '/interview/health'
} as const;

/**
 * Interview Service Class
 * Now properly aligned with backend API
 */
class InterviewService {
  
  /**
   * Get user's saved jobs available for interview practice
   */
  async getInterviewJobs(): Promise<InterviewJob[]> {
    try {
      console.log('🔄 Fetching interview jobs from backend...');
      
      const response = await apiBase.get<APIResponse<InterviewJob[]>>(
        INTERVIEW_ENDPOINTS.GET_JOBS
      );
      
      console.log('📦 Raw backend response:', response.data);
      
      // Backend returns { data: [...], message: "..." }
      if (response.data && response.data.data) {
        const jobs = response.data.data;
        console.log(`✅ Successfully loaded ${jobs.length} interview jobs`);
        
        // Validate each job has required fields
        const validJobs = jobs.filter((job, index) => {
          const isValid = !!(job.id && job.title && job.company_name);
          if (!isValid) {
            console.warn(`⚠️ Invalid job at index ${index}:`, job);
          }
          return isValid;
        });
        
        if (validJobs.length !== jobs.length) {
          console.warn(`⚠️ Filtered ${jobs.length - validJobs.length} invalid jobs`);
        }
        
        return validJobs;
      }
      
      console.log('📭 No jobs data in response, returning empty array');
      return [];
      
    } catch (error) {
      const serviceError = error as AxiosError<BackendErrorResponse>;
      console.error('❌ Failed to fetch interview jobs:', serviceError);
      console.error('📊 Error details:', {
        status: serviceError.response?.status,
        statusText: serviceError.response?.statusText,
        data: serviceError.response?.data,
        message: serviceError.message
      });
      
      // Handle specific error cases with user-friendly messages
      if (serviceError.response?.status === 401) {
        throw new Error('Please log in to access interview practice');
      }
      
      if (serviceError.response?.status === 403) {
        throw new Error('You don\'t have permission to access this feature');
      }
      
      if (serviceError.response?.status === 404) {
        throw new Error('Interview service is not available. Please try again later.');
      }
      
      // Check for network errors
      if (!serviceError.response) {
        throw new Error('Network error. Please check your connection and try again.');
      }
      
      // Extract backend error message if available
      const backendMessage = serviceError.response?.data?.detail || 
                           serviceError.response?.data?.message || 
                           serviceError.response?.data?.error;
      
      if (backendMessage) {
        throw new Error(backendMessage);
      }
      
      throw new Error('Failed to load your saved jobs. Please try again.');
    }
  }

  /**
   * Start a new interview session for a specific job
   */
  async startInterviewSession(jobId: string): Promise<string> {
    try {
      console.log('🚀 Starting interview session...');
      console.log('📤 Job ID:', jobId);
      
      // Validate job ID
      if (!jobId || typeof jobId !== 'string' || jobId.trim() === '') {
        throw new Error('Invalid job ID provided');
      }
      
      const requestPayload = {
        job_id: jobId.trim(),
        message: "start interview" // Backend expects this field
      };
      
      console.log('📤 Request payload:', requestPayload);
      
      const response = await apiBase.post<APIResponse<InterviewStartResponse>>(
        INTERVIEW_ENDPOINTS.START_SESSION,
        requestPayload
      );
      
      console.log('📦 Start interview response:', response.data);
      
      // Handle backend response format
      if (response.data && response.data.data) {
        const data = response.data.data;
        
        if (!data.welcome_message) {
          throw new Error('Invalid response: missing welcome message');
        }
        
        console.log('✅ Interview session started successfully');
        console.log('📝 Welcome message preview:', data.welcome_message.substring(0, 100) + '...');
        
        return data.welcome_message;
      }
      
      throw new Error('Invalid response format from interview service');
      
    } catch (error) {
      const serviceError = error as AxiosError<BackendErrorResponse>;
      console.error('❌ Failed to start interview session:', serviceError);
      console.error('📊 Error details:', {
        status: serviceError.response?.status,
        statusText: serviceError.response?.statusText,
        data: serviceError.response?.data,
        message: serviceError.message
      });
      
      // Handle specific error cases
      if (serviceError.response?.status === 404) {
        throw new Error('The selected job was not found. Please try selecting another job.');
      }
      
      if (serviceError.response?.status === 403) {
        throw new Error('You can only practice interviews for your saved jobs.');
      }
      
      if (serviceError.response?.status === 400) {
        const detail = serviceError.response?.data?.detail || serviceError.response?.data?.message;
        if (detail && detail.toLowerCase().includes('job')) {
          throw new Error('Invalid job selected. Please try selecting another job.');
        }
        throw new Error(detail || 'Invalid request. Please try again.');
      }
      
      if (serviceError.response?.status === 503) {
        throw new Error('Interview AI service is temporarily unavailable. Please try again later.');
      }
      
      // Check for network errors
      if (!serviceError.response) {
        throw new Error('Network error. Please check your connection and try again.');
      }
      
      // Extract backend error message
      const backendMessage = serviceError.response?.data?.detail || 
                           serviceError.response?.data?.message || 
                           serviceError.response?.data?.error;
      
      if (backendMessage) {
        throw new Error(backendMessage);
      }
      
      throw new Error('Failed to start interview session. Please try again.');
    }
  }

  /**
   * Send a message in an ongoing interview conversation
   */
  async sendInterviewMessage(jobId: string, message: string): Promise<string> {
    try {
      console.log('💬 Sending interview message...');
      console.log('📤 Job ID:', jobId);
      console.log('📤 Message preview:', message.substring(0, 50) + '...');
      
      // Validate inputs
      if (!jobId || typeof jobId !== 'string' || jobId.trim() === '') {
        throw new Error('Invalid job ID provided');
      }
      
      if (!message || typeof message !== 'string' || message.trim() === '') {
        throw new Error('Message cannot be empty');
      }
      
      const requestPayload = {
        job_id: jobId.trim(),
        message: message.trim(),
      };
      
      console.log('📤 Request payload:', requestPayload);
      
      const response = await apiBase.post<APIResponse<InterviewChatResponse>>(
        INTERVIEW_ENDPOINTS.CONTINUE_CHAT,
        requestPayload
      );
      
      console.log('📦 Continue chat response:', response.data);
      
      // Handle backend response format
      if (response.data && response.data.data) {
        const data = response.data.data;
        
        if (!data.ai_response) {
          throw new Error('Invalid response: missing AI response');
        }
        
        console.log('✅ AI response received successfully');
        console.log('📝 Response preview:', data.ai_response.substring(0, 100) + '...');
        
        return data.ai_response;
      }
      
      throw new Error('Invalid response format from interview service');
      
    } catch (error) {
      const serviceError = error as AxiosError<BackendErrorResponse>;
      console.error('❌ Failed to send interview message:', serviceError);
      console.error('📊 Error details:', {
        status: serviceError.response?.status,
        statusText: serviceError.response?.statusText,
        data: serviceError.response?.data,
        message: serviceError.message
      });
      
      // Handle specific error cases
      if (serviceError.response?.status === 404) {
        throw new Error('The interview session was not found. Please start a new session.');
      }
      
      if (serviceError.response?.status === 403) {
        throw new Error('You can only practice interviews for your saved jobs.');
      }
      
      if (serviceError.response?.status === 400) {
        const detail = serviceError.response?.data?.detail || serviceError.response?.data?.message;
        if (detail && detail.toLowerCase().includes('message')) {
          throw new Error('Invalid message format. Please try again.');
        }
        if (detail && detail.toLowerCase().includes('empty')) {
          throw new Error('Message cannot be empty. Please enter your response.');
        }
        throw new Error(detail || 'Invalid request. Please try again.');
      }
      
      if (serviceError.response?.status === 503) {
        throw new Error('Interview AI service is temporarily unavailable. Please try again later.');
      }
      
      // Check for network errors
      if (!serviceError.response) {
        throw new Error('Network error. Please check your connection and try again.');
      }
      
      // Extract backend error message
      const backendMessage = serviceError.response?.data?.detail || 
                           serviceError.response?.data?.message || 
                           serviceError.response?.data?.error;
      
      if (backendMessage) {
        throw new Error(backendMessage);
      }
      
      throw new Error('Failed to get response from interview coach. Please try again.');
    }
  }

  /**
   * Health check for interview service
   */
  async healthCheck(): Promise<boolean> {
    try {
      const response = await apiBase.get(INTERVIEW_ENDPOINTS.HEALTH_CHECK);
      return response.status === 200;
    } catch (error) {
      console.warn('Interview service health check failed:', error);
      return false;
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
  getFriendlyErrorMessage(error: unknown): string {
    if (error instanceof Error) {
      return error.message;
    }
    
    if (typeof error === 'string') {
      return error;
    }
    
    const serviceError = error as ServiceError;
    
    // If it's a network error
    if (serviceError?.code === 'NETWORK_ERROR' || serviceError?.request) {
      return 'Network error. Please check your internet connection and try again.';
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

export const getFriendlyErrorMessage = (error: unknown) => 
  interviewService.getFriendlyErrorMessage(error);