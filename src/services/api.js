import axios from 'axios';

const API_BASE = import.meta.env.VITE_API_URL
  ? `${import.meta.env.VITE_API_URL}/api`
  : '/api';

const api = axios.create({
  baseURL: API_BASE,
  timeout: 15000,
});

api.interceptors.request.use(
  (config) => {
    const isJudgePath = window.location.pathname.startsWith('/judge');
    const token = isJudgePath
      ? (sessionStorage.getItem('judge_token') || localStorage.getItem('jwt_token'))
      : localStorage.getItem('jwt_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const hadToken = !!localStorage.getItem('jwt_token');
    const isAuthEndpoint =
      error.config?.url?.includes('/auth/login') ||
      error.config?.url?.includes('/auth/judge-login') ||
      error.config?.url?.includes('/judges/token/');

    if (error.response?.status === 401 && hadToken && !isAuthEndpoint) {
      localStorage.removeItem('jwt_token');
      localStorage.removeItem('user');
      if (!window.location.pathname.startsWith('/judge')) {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem('jwt_token', token);
  } else {
    localStorage.removeItem('jwt_token');
  }
};

export const setJudgeToken = (token) => {
  if (token) {
    sessionStorage.setItem('judge_token', token);
  } else {
    sessionStorage.removeItem('judge_token');
  }
};

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  judgeLogin: (token) => api.post('/auth/judge-login', { token }),
  getMe: () => api.get('/auth/me'),
};

export const eventAPI = {
  getAll: () => api.get('/events'),
  getOne: (id) => api.get(`/events/${id}`),
  getActive: () => api.get('/events/active'),
  create: (data) => api.post('/events', data),
  update: (id, data) => api.put(`/events/${id}`, data),
  delete: (id) => api.delete(`/events/${id}`),
  activate: (id) => api.put(`/events/${id}/activate`),
  setPresenting: (id, teamId) => api.put(`/events/${id}/presenting`, { teamId }),
  finish: (id) => api.put(`/events/${id}/finish`),
};

export const teamAPI = {
  getAll: (eventId) => api.get('/teams', { params: { eventId } }),
  getOne: (id) => api.get(`/teams/${id}`),
  create: (data) => api.post('/teams', data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  update: (id, data) => api.put(`/teams/${id}`, data, { headers: { 'Content-Type': 'multipart/form-data' } }),
  delete: (id) => api.delete(`/teams/${id}`),
};

export const categoryAPI = {
  getAll: (eventId) => api.get('/categories', { params: { eventId } }),
  create: (data) => api.post('/categories', data),
  createDefaults: (eventId) => api.post('/categories/defaults', { eventId }),
  update: (id, data) => api.put(`/categories/${id}`, data),
  delete: (id) => api.delete(`/categories/${id}`),
};

export const judgeAPI = {
  getAll: (eventId) => api.get('/judges', { params: { eventId } }),
  generate: (data) => api.post('/judges/generate', data),
  getQR: (id) => api.get(`/judges/${id}/qr`),
  delete: (id) => api.delete(`/judges/${id}`),
  reset: (id) => api.put(`/judges/${id}/reset`),
  getByToken: (token) => api.get(`/judges/token/${token}`),
};

export const scoreAPI = {
  submit: (data) => api.post('/scores/submit', data),
  saveDraft: (data) => api.post('/scores/draft', data),
  getLeaderboard: (eventId) => api.get(`/scores/leaderboard/${eventId}`),
  getAnalytics: (eventId) => api.get(`/scores/analytics/${eventId}`),
  getStatus: (eventId) => api.get('/scores/status', { params: { eventId } }),
  getByJudge: (judgeId, eventId) => api.get(`/scores/judge/${judgeId}`, { params: { eventId } }),
};

export default api;
