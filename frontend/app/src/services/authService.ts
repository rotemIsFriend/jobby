// src/services/authService.ts
import axiosInstance from './axiosInstance';

const API_BASE = process.env.REACT_APP_API_BASE_URL || 'http://localhost:8000';

export const registerUser = async (data: {
  full_name: string;
  username: string;
  email: string;
  password: string;
}) => {
  const response = await axiosInstance.post(`${API_BASE}/auth/register`, data);
  return response.data;
};

export const loginUser = async (data: {
  email: string;
  password: string;
}) => {
  const response = await axiosInstance.post(`${API_BASE}/auth/login`, data);
  return response.data;
};
