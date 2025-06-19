// src/hooks/useDashboard.ts
import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { fetchDashboardData, DashboardData } from '../services/dashboardService';
import { generateRecentActivity } from '../utils/jobUtils';

export const useDashboard = () => {
  const { token } = useAuth();
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
  const [recentActivity, setRecentActivity] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadDashboardData = async () => {
      if (!token) {
        setLoading(false);
        setError('No authentication token found');
        return;
      }

      try {
        setLoading(true);
        setError('');

        // Fetch all dashboard data
        const data = await fetchDashboardData();
        setDashboardData(data);

        // Generate recent activity based on saved jobs
        const activity = generateRecentActivity(data.savedJobs);
        setRecentActivity(activity);

        console.log('Dashboard data loaded:', {
          savedJobs: data.savedJobs.length,
          newJobs: data.newJobs.length,
          recommendations: data.recommendedJobs.length,
          user: data.user.username
        });

      } catch (err: any) {
        console.error('Dashboard loading error:', err);
        setError(err.message || 'Failed to load dashboard');
        
        // Set minimal safe data
        setDashboardData({
          user: { username: 'User', email: '', full_name: '' },
          stats: { savedJobsCount: 0, newJobsCount: 0, applicationsCount: 0, thisWeekCount: 0 },
          savedJobs: [],
          newJobs: [],
          recommendedJobs: [],
        });
        setRecentActivity([]);
      } finally {
        setLoading(false);
      }
    };

    loadDashboardData();
  }, [token]);

  return {
    dashboardData,
    recentActivity,
    loading,
    error,
    // Expose individual data for easier access
    user: dashboardData?.user,
    stats: dashboardData?.stats,
    savedJobs: dashboardData?.savedJobs || [],
    newJobs: dashboardData?.newJobs || [],
    recommendedJobs: dashboardData?.recommendedJobs || [],
  };
};