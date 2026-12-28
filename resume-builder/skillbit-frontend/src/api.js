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

// Attach JWT token and latest API URL on every outgoing request
api.interceptors.request.use(function (config) {
  config.baseURL = getApiBaseUrl();
  const token = localStorage.getItem('skillbit_token');
  if (token) {
    config.headers.Authorization = 'Bearer ' + token;
  }
  return config;
});

export default api;
