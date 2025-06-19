import apiBase from '../services/axiosInstance';

export const REGISTER_URL = "/auth/register";
export const LOGIN_URL = "/auth/login";
export const PROFILE_URL = "/users/profile";
export const DASHBOARD_URL = "/dashboard";
export const DASHBOARD_STATS_URL = "/api/dashboard/stats";
export const FAVORITES_URL = "/favorites";
export const JOBS_URL = "/jobs";
export const JOB_DETAILS_URL = (id: string) => `/jobs/${id}`;
export const FILTERED_JOBS_URL = "/jobs/filter";
export const INTERVIEW_CHAT_URL = "/chat/interview";

export const registerUser = async (payload: any) => {
  const res = await apiBase.post(REGISTER_URL, payload);
  return res.data;
};

export const loginUser = async (payload: any) => {
  const res = await apiBase.post(LOGIN_URL, payload);
  return res.data;
};

export const getProfile = async () => {
  const res = await apiBase.get(PROFILE_URL);
  return res.data?.data;
};

export const getDashboard = async () => {
  const res = await apiBase.get(DASHBOARD_URL);
  return res.data?.data;
};

export const getFavorites = async () => {
  const res = await apiBase.get(FAVORITES_URL);
  return res.data?.data;
};

export const getJobs = async () => {
  const res = await apiBase.get(JOBS_URL);
  return res.data?.data;
};

export const getJobDetails = async (id: string) => {
  const res = await apiBase.get(JOB_DETAILS_URL(id));
  return res.data?.data;
};

export const filterJobs = async (params: any) => {
  const res = await apiBase.get(FILTERED_JOBS_URL, { params });
  return res.data?.data;
};

export const sendInterviewMessage = async (jobId: string, message: string) => {
  const res = await apiBase.post(INTERVIEW_CHAT_URL, {
    job_id: jobId,
    message,
  });
  return res.data?.data?.reply;
};
