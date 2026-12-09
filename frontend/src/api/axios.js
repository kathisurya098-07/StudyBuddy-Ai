import axios from 'axios';

const baseURL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Attach bearer token on outgoing requests
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('studybuddy_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    // Strip trailing slashes to avoid FastAPI 307 redirects that lose auth headers
    if (config.url && config.url.endsWith('/') && config.url.length > 1) {
      config.url = config.url.replace(/\/+$/, '');
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Intercept responses for auth handling & global error notification
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response) {
      const { status, data } = error.response;
      if (status === 401) {
        localStorage.removeItem('studybuddy_token');
        // If not already on login/register/landing, redirect to login
        const path = window.location.pathname;
        if (path !== '/login' && path !== '/register' && path !== '/' && path !== '/forgot-password') {
          window.location.href = '/login';
        }
      } else {
        // Catch 502/500 quota limit errors and show a user-friendly custom toast warning
        const isQuotaError = (status === 502 || status === 500) && data?.detail && (
          data.detail.toLowerCase().includes('quota') || 
          data.detail.toLowerCase().includes('exhausted') || 
          data.detail.toLowerCase().includes('rate limit') ||
          data.detail.toLowerCase().includes('429')
        );
        
        if (isQuotaError) {
          window.dispatchEvent(
            new CustomEvent('studybuddy-toast', {
              detail: {
                type: 'error',
                message: '🔑 Gemini API Quota Exhausted! Please update your API key in backend/.env'
              }
            })
          );
        } else if (status === 500 || status === 502) {
          window.dispatchEvent(
            new CustomEvent('studybuddy-toast', {
              detail: {
                type: 'error',
                message: data?.detail || 'A critical server error occurred. Please try again.'
              }
            })
          );
        }
      }
    } else {
      // Network/CORS issues
      window.dispatchEvent(
        new CustomEvent('studybuddy-toast', {
          detail: {
            type: 'error',
            message: 'Unable to reach the study assistance server. Please check your network.'
          }
        })
      );
    }
    return Promise.reject(error);
  }
);

export const authAPI = api;
export const documentsAPI = api;
export const aiAPI = api;
export default api;
