import axios from 'axios';

export function getApiBaseUrl() {
  const saved = localStorage.getItem('skillbit_api_url');
  return saved || 'http://127.0.0.1:8000';
}

export function isLiveBackendEnabled() {
  return localStorage.getItem('skillbit_live_backend') !== 'false';
}

const api = axios.create({
  baseURL: getApiBaseUrl(),
  timeout: 60000
});

export function getActiveAuthToken() {
  const sessionToken = sessionStorage.getItem('skillbit_token');
  if (sessionToken) return sessionToken;

  const untilRaw = localStorage.getItem('skillbit_stay_signed_in_until');
  if (untilRaw) {
    const untilMs = Number(untilRaw);
    if (!Number.isNaN(untilMs) && Date.now() > untilMs) {
      localStorage.removeItem('skillbit_token');
      localStorage.removeItem('skillbit_user');
      localStorage.removeItem('skillbit_stay_signed_in_until');
      return null;
    }
  }
  return localStorage.getItem('skillbit_token');
}

// Attach JWT token and latest API URL on every outgoing request
api.interceptors.request.use(function (config) {
  config.baseURL = getApiBaseUrl();
  const token = getActiveAuthToken();
  if (token) {
    config.headers.Authorization = 'Bearer ' + token;
  }
  return config;
});

export default api;
