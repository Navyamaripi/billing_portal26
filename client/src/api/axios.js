// C:\Users\acer\OneDrive\Desktop\billing portal\saas-billing-portal\client\src\api\axios.js
import axios from 'axios';

const api = axios.create({ baseURL: '/api', withCredentials: true });

// Request: attach accessToken from localStorage
api.interceptors.request.use(config => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Response: on 401, attempt token refresh, then retry
api.interceptors.response.use(
  res => res,
  async err => {
    const orig = err.config;
    if (err.response?.status === 401 && !orig._retry && orig.url !== '/auth/login' && orig.url !== '/auth/refresh-token') {
      orig._retry = true;
      try {
        const { data } = await axios.post('/api/auth/refresh-token', {}, { withCredentials: true });
        localStorage.setItem('accessToken', data.accessToken);
        orig.headers.Authorization = `Bearer ${data.accessToken}`;
        return api(orig);
      } catch (refreshError) {
        localStorage.removeItem('accessToken');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }
    return Promise.reject(err);
  }
);

export default api;
