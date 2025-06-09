import axiosInstance from './axiosInstance';

export const setupInterceptors = (
  logout: () => void,
  navigate: (path: string) => void
) => {
  axiosInstance.interceptors.response.use(
    (response) => response,
    (error) => {
      if (error.response && error.response.status === 401) {
        logout();
        localStorage.removeItem('token');
        navigate('/login');
      }
      return Promise.reject(error);
    }
  );
};
