import axios from 'axios';

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || 'http://localhost:5000/api'
).replace(/\/+$/, '');

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 60000, // Allow time for free-tier cloud cold starts (e.g., Render)
  headers: {
    'Content-Type': 'application/json',
  },
});

/**
 * Converts Axios errors into a consistent shape so UI components
 * can display clear, user-friendly messages and inline field errors.
 */
export const extractApiError = (error) => {
  if (error.response) {
    // Server responded with a 4xx or 5xx status code
    const data = error.response.data || {};
    return {
      status: error.response.status,
      message:
        data.message || `Request failed with status ${error.response.status}.`,
      fieldErrors: data.errors || null,
    };
  }

  if (error.request) {
    // Request left the browser but no response came back (backend down / cold start / CORS / network issue)
    return {
      status: 0,
      message: `Unable to reach the server at ${API_BASE_URL}. Wait 30–60s if the backend is waking up, then click Retry.`,
      fieldErrors: null,
    };
  }

  return {
    status: 0,
    message: error.message || 'An unexpected error occurred.',
    fieldErrors: null,
  };
};

/**
 * Check backend API & MongoDB health status.
 */
export const fetchHealthStatus = async () => {
  const response = await api.get('/health', { timeout: 20000 });
  return response.data;
};

/**
 * Fetch all applications with optional search, filter, and sort query parameters.
 */
export const fetchApplications = async (params = {}) => {
  const cleanParams = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'All') {
      cleanParams[key] = value;
    }
  });

  const response = await api.get('/applications', { params: cleanParams });
  return response.data;
};

/**
 * Fetch aggregated dashboard statistics and recent applications.
 */
export const fetchApplicationStats = async () => {
  const response = await api.get('/applications/stats');
  return response.data;
};

/**
 * Fetch a single application by ID.
 */
export const fetchApplicationById = async (id) => {
  const response = await api.get(`/applications/${id}`);
  return response.data;
};

/**
 * Create a new job application.
 */
export const createApplication = async (payload) => {
  const response = await api.post('/applications', payload);
  return response.data;
};

/**
 * Update an existing job application.
 */
export const updateApplication = async (id, payload) => {
  const response = await api.put(`/applications/${id}`, payload);
  return response.data;
};

/**
 * Delete a job application by ID.
 */
export const deleteApplication = async (id) => {
  const response = await api.delete(`/applications/${id}`);
  return response.data;
};

/* ==========================================================================
   Assignments API
   ========================================================================== */

export const fetchAssignments = async (params = {}) => {
  const cleanParams = {};
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '' && value !== 'All') {
      cleanParams[key] = value;
    }
  });
  const response = await api.get('/assignments', { params: cleanParams });
  return response.data;
};

export const createAssignment = async (payload) => {
  const response = await api.post('/assignments', payload);
  return response.data;
};

export const updateAssignment = async (id, payload) => {
  const response = await api.put(`/assignments/${id}`, payload);
  return response.data;
};

export const deleteAssignment = async (id) => {
  const response = await api.delete(`/assignments/${id}`);
  return response.data;
};

export default api;
