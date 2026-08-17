import axios from 'axios';

// Base URL configured for Spring Boot REST API
const REST_API_BASE_URL = 'http://localhost:8080/api/applications';

const apiClient = axios.create({
  baseURL: REST_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 5000
});

// Response interceptor for unified error logging
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('Spring Boot REST API Error:', error.response?.data || error.message);
    return Promise.reject(error);
  }
);

export const applicationService = {
  // Fetch all applications
  getAllApplications: async () => {
    const response = await apiClient.get('');
    return response.data;
  },

  // Get application by ID
  getApplicationById: async (id) => {
    const response = await apiClient.get(`/${id}`);
    return response.data;
  },

  // Create new placement application
  createApplication: async (applicationData) => {
    const response = await apiClient.post('', applicationData);
    return response.data;
  },

  // Update existing application details
  updateApplication: async (id, applicationData) => {
    const response = await apiClient.put(`/${id}`, applicationData);
    return response.data;
  },

  // Update only application status (Applied, Shortlisted, Interview, Selected, Rejected)
  updateStatus: async (id, status) => {
    const response = await apiClient.patch(`/${id}/status`, { status });
    return response.data;
  },

  // Delete application record
  deleteApplication: async (id) => {
    const response = await apiClient.delete(`/${id}`);
    return response.data;
  }
};

export default applicationService;
