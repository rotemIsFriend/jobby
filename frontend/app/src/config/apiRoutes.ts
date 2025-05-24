import API_BASE from './apiBase';

export const REGISTER_URL = `${API_BASE}/auth/register`;
export const LOGIN_URL = `${API_BASE}/auth/login`;
export const PROFILE_URL = `${API_BASE}/users/profile`;
export const DASHBOARD_URL = `${API_BASE}/dashboard`;
export const FAVORITES_URL = `${API_BASE}/favorites`;
export const JOBS_URL = `${API_BASE}/jobs`;
export const JOB_DETAILS_URL = (id: string) => `${API_BASE}/jobs/${id}`;
export const FILTERED_JOBS_URL = `${API_BASE}/jobs/filter`;
