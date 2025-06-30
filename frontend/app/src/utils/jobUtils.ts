// src/utils/jobUtils.ts
export interface Job {
  _id: string;
  title: string;
  company_name: string;
  location: string;
  experience_level: string;
  technologies: string[];
  description: string;
  created_at: string;
}

export interface DashboardStats {
  savedJobsCount: number;
  newJobsCount: number;
  applicationsCount: number;
  thisWeekCount: number;
}

export interface RecentActivity {
  id: number;
  action: string;
  time: string;
  type: string;
  job_id: string | null;
}

/**
 * Extract unique technologies from a list of jobs
 */
export const extractTechnologies = (jobs: Job[]): Set<string> => {
  const technologies = new Set<string>();
  jobs.forEach(job => {
    if (job.technologies && Array.isArray(job.technologies)) {
      job.technologies.forEach((tech: string) => 
        technologies.add(tech.toLowerCase())
      );
    }
  });
  return technologies;
};

/**
 * Filter jobs by matching technologies
 */
export const filterJobsByTechnologies = (
  allJobs: Job[], 
  technologies: Set<string>, 
  excludeJobIds: string[] = []
): Job[] => {
  return allJobs.filter(job => {
    // Skip if already excluded
    if (excludeJobIds.includes(job._id)) return false;
    
    // Check if job has matching technologies
    if (job.technologies && Array.isArray(job.technologies)) {
      return job.technologies.some((tech: string) => 
        technologies.has(tech.toLowerCase())
      );
    }
    return false;
  });
};

/**
 * Get recommended jobs based on user's saved jobs
 */
export const getRecommendedJobs = (
  allJobs: Job[], 
  savedJobs: Job[], 
  limit: number = 4
): Job[] => {
  // Extract technologies from saved jobs
  const preferredTechnologies = extractTechnologies(savedJobs);
  const savedJobIds = savedJobs.map(job => job._id);

  let recommended: Job[] = [];

  // Try to find jobs with matching technologies first
  if (preferredTechnologies.size > 0) {
    recommended = filterJobsByTechnologies(allJobs, preferredTechnologies, savedJobIds);
  }

  // If no technology matches, get recent jobs (excluding saved ones)
  if (recommended.length === 0) {
    recommended = allJobs.filter(job => !savedJobIds.includes(job._id));
  }

  return recommended.slice(0, limit);
};

/**
 * Calculate dashboard statistics - PRODUCTION VERSION
 */
export const calculateStats = (
  savedJobs: Job[], 
  totalJobs: number,
  realApplicationsCount?: number,
  realThisWeekCount?: number
): DashboardStats => {
  const savedCount = savedJobs.length;
  
  // Use real data when available, fallback to 0 (not mock calculations)
  const applicationsCount = realApplicationsCount ?? 0;
  const thisWeekCount = realThisWeekCount ?? 0;

  return {
    savedJobsCount: savedCount,
    newJobsCount: totalJobs,
    applicationsCount,
    thisWeekCount,
  };
};

/**
 * Generate recent activity based on real data - PRODUCTION VERSION
 */
export const generateRecentActivity = (
  savedJobs: Job[], 
  realApplications?: RecentActivity[]
): RecentActivity[] => {
  const activities: RecentActivity[] = [];
  
  // Add saved job activities (real data)
  savedJobs.slice(0, 3).forEach((job, index) => {
    activities.push({
      id: index + 1,
      action: `Saved ${job.title} at ${job.company_name}`,
      time: index === 0 ? 'Today' : index === 1 ? 'Yesterday' : `${index + 1}d ago`,
      type: 'job_saved',
      job_id: job._id
    });
  });

  // Add real application activities if provided by backend
  if (realApplications && realApplications.length > 0) {
    realApplications.slice(0, 5 - activities.length).forEach((app, index) => {
      activities.push({
        id: activities.length + index + 1,
        action: app.action,
        time: app.time,
        type: app.type,
        job_id: app.job_id
      });
    });
  }

  // Only add welcome message if no activities at all
  if (activities.length === 0) {
    activities.push({
      id: 1,
      action: 'Welcome to Jobby! Start exploring jobs.',
      time: 'Today',
      type: 'welcome',
      job_id: null
    });
  }

  return activities.slice(0, 5);
};