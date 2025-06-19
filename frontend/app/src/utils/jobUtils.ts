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
 * Calculate dashboard statistics
 */
export const calculateStats = (
  savedJobs: Job[], 
  totalJobs: number
): DashboardStats => {
  const savedCount = savedJobs.length;
  const applicationsCount = Math.max(savedCount * 2, 3); // Mock calculation
  const thisWeekCount = Math.min(savedCount, 3); // Mock calculation

  return {
    savedJobsCount: savedCount,
    newJobsCount: totalJobs,
    applicationsCount,
    thisWeekCount,
  };
};

/**
 * Generate recent activity based on saved jobs
 */
export const generateRecentActivity = (savedJobs: Job[]) => {
  const activities = [];
  
  // Add saved job activities
  savedJobs.slice(0, 3).forEach((job, index) => {
    activities.push({
      id: index + 1,
      action: `Saved a job: ${job.title}`,
      time: index === 0 ? 'Today' : index === 1 ? 'Yesterday' : `${index}d ago`,
      type: 'job_saved',
      job_id: job._id
    });
  });

  // Add mock application activities if we have room
  if (activities.length < 4) {
    const mockApplications = [
      { action: 'Applied to a job: Data Scientist', company: 'TechCorp' },
      { action: 'Applied to a job: Frontend Developer', company: 'StartupXYZ' },
      { action: 'Viewed job details: Backend Engineer', company: 'BigTech' },
    ];

    mockApplications.slice(0, 4 - activities.length).forEach((app, index) => {
      activities.push({
        id: activities.length + index + 1,
        action: app.action,
        time: index === 0 ? 'Yesterday' : `${index + 1}d ago`,
        type: 'job_applied',
        job_id: null
      });
    });
  }

  // Add welcome message if no activities
  if (activities.length === 0) {
    activities.push({
      id: 1,
      action: 'Welcome to Jobby! Start exploring jobs.',
      time: 'Today',
      type: 'welcome',
      job_id: null
    });
  }

  return activities.slice(0, 5); // Limit to 5 activities
};