// src/services/dashboardService.ts
import { getProfile, getFavorites, getJobs } from '../config/apiRoutes';
import { Job, calculateStats, getRecommendedJobs } from '../utils/jobUtils';
import { sortByDateDesc } from '../utils/dateUtils';

export interface DashboardData {
  user: {
    username: string;
    email: string;
    full_name: string;
  };
  stats: {
    savedJobsCount: number;
    newJobsCount: number;
    applicationsCount: number;
    thisWeekCount: number;
  };
  savedJobs: Job[];
  newJobs: Job[];
  recommendedJobs: Job[];
}

/**
 * Fetch user profile data
 */
export const fetchUserProfile = async () => {
  try {
    const userData = await getProfile();
    return userData || { username: 'User', email: '', full_name: '' };
  } catch (error) {
    console.error('Error fetching user profile:', error);
    return { username: 'User', email: '', full_name: '' };
  }
};

/**
 * Fetch user's saved jobs
 */
export const fetchSavedJobs = async (limit?: number): Promise<Job[]> => {
  try {
    const favoriteJobs = await getFavorites();
    const jobs = favoriteJobs || [];
    return limit ? jobs.slice(0, limit) : jobs;
  } catch (error) {
    console.error('Error fetching saved jobs:', error);
    return [];
  }
};

/**
 * Fetch recent job postings
 */
export const fetchRecentJobs = async (limit: number = 4): Promise<Job[]> => {
  try {
    const allJobs = await getJobs();
    if (!allJobs || !Array.isArray(allJobs)) return [];
    
    // Sort by creation date and limit
    const sortedJobs = sortByDateDesc(allJobs);
    return sortedJobs.slice(0, limit);
  } catch (error) {
    console.error('Error fetching recent jobs:', error);
    return [];
  }
};

/**
 * Fetch all jobs for recommendations and stats
 */
export const fetchAllJobs = async (): Promise<Job[]> => {
  try {
    const allJobs = await getJobs();
    return allJobs || [];
  } catch (error) {
    console.error('Error fetching all jobs:', error);
    return [];
  }
};

/**
 * Fetch complete dashboard data
 */
export const fetchDashboardData = async (): Promise<DashboardData> => {
  try {
    // Fetch all data in parallel for better performance
    const [user, savedJobs, allJobs] = await Promise.all([
      fetchUserProfile(),
      fetchSavedJobs(3), // Limit to 3 for dashboard display
      fetchAllJobs(),
    ]);

    // Get recent jobs (first 4 from all jobs)
    const newJobs = sortByDateDesc(allJobs).slice(0, 4);
    
    // Get recommended jobs
    const recommendedJobs = getRecommendedJobs(allJobs, savedJobs, 4);
    
    // Calculate stats
    const stats = calculateStats(savedJobs, allJobs.length);

    return {
      user,
      stats,
      savedJobs,
      newJobs,
      recommendedJobs,
    };
  } catch (error) {
    console.error('Error fetching dashboard data:', error);
    
    // Return safe defaults
    return {
      user: { username: 'User', email: '', full_name: '' },
      stats: { savedJobsCount: 0, newJobsCount: 0, applicationsCount: 0, thisWeekCount: 0 },
      savedJobs: [],
      newJobs: [],
      recommendedJobs: [],
    };
  }
};