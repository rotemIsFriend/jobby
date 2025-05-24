import axios from "axios";

const apiBase = axios.create({
  baseURL: "http://localhost:8000",
});


apiBase.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem("token");
    }
    return Promise.reject(error);
  }
);

export default apiBase;
