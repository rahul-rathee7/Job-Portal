import axios from 'axios';
import { API_BASE_URL, ERROR_MESSAGES } from './constant.js';

// Create axios instance with default configuration
const api = axios.create({
    baseURL: API_BASE_URL,
    withCredentials: true,
    timeout: 10000,
    headers: {
        'Content-Type': 'application/json',
    },
});

// Request interceptor to add auth token
api.interceptors.request.use(
    (config) => {
        // Add any request headers here if needed
        return config;
    },
    (error) => {
        return Promise.reject(error);
    }
);

// Response interceptor for error handling
api.interceptors.response.use(
    (response) => {
        return response;
    },
    (error) => {
        let errorMessage = ERROR_MESSAGES.SERVER_ERROR;
        
        if (error.response) {
            // Server responded with error status
            const { status, data } = error.response;
            
            switch (status) {
                case 400:
                    errorMessage = data.message || ERROR_MESSAGES.VALIDATION_ERROR;
                    break;
                case 401:
                    errorMessage = ERROR_MESSAGES.UNAUTHORIZED;
                    // Redirect to login if unauthorized
                    if (typeof window !== 'undefined') {
                        localStorage.removeItem('hirehub_user');
                        window.location.href = '/login';
                    }
                    break;
                case 403:
                    errorMessage = 'Access denied. You do not have permission to perform this action.';
                    break;
                case 404:
                    errorMessage = ERROR_MESSAGES.NOT_FOUND;
                    break;
                case 429:
                    errorMessage = 'Too many requests. Please try again later.';
                    break;
                case 500:
                    errorMessage = ERROR_MESSAGES.SERVER_ERROR;
                    break;
                default:
                    errorMessage = data.message || ERROR_MESSAGES.SERVER_ERROR;
            }
        } else if (error.request) {
            // Network error
            errorMessage = ERROR_MESSAGES.NETWORK_ERROR;
        }
        
        // Create a standardized error object
        const standardizedError = {
            message: errorMessage,
            status: error.response?.status,
            data: error.response?.data,
            originalError: error
        };
        
        return Promise.reject(standardizedError);
    }
);

// API helper functions
export const apiHelper = {
    // GET request
    get: async (endpoint, params = {}) => {
        try {
            const response = await api.get(endpoint, { params });
            return response.data;
        } catch (error) {
            console.error("problem is comming in this ", error)
        }
    },

    // POST request
    post: async (endpoint, data = {}) => {
        try {
            const response = await api.post(endpoint, data);
            return response.data;
        } catch (error) {
            console.log("problem is comming in this ", error);
        }
    },

    // PUT request
    put: async (endpoint, data = {}) => {
        try {
            const response = await api.put(endpoint, data);
            return response.data;
        } catch (error) {
            console.log("problem is comming in this ", error);
        }
    },

    // PATCH request
    patch: async (endpoint, data = {}) => {
        try {
            const response = await api.patch(endpoint, data);
            return response.data;
        } catch (error) {
            console.log("problem is comming in this ", error);
        }
    },

    // DELETE request
    delete: async (endpoint) => {
        try {
            const response = await api.delete(endpoint);
            return response.data;
        } catch (error) {
            console.log("problem is comming in this ", error);
        }
    },

    // File upload
    upload: async (endpoint, formData) => {
        try {
            const response = await api.post(endpoint, formData, {
                headers: {
                    'Content-Type': 'multipart/form-data',
                },
            });
            return response.data;
        } catch (error) {
            console.log("problem is comming in this ", error);
        }
    },
};

// Auth API functions
export const authAPI = {
    register: async (userData) => {
        return await apiHelper.post('/user/register', userData);
    },

    login: async (credentials) => {
        return await apiHelper.post('/user/login', credentials);
    },

    logout: async () => {
        return await apiHelper.get('/user/logout');
    },

    getCurrentUser: async () => {
        return await apiHelper.get('/user/me');
    },

    updateProfile: async (profileData) => {
        return await apiHelper.post('/user/profile/update', profileData);
    },
};

// Job API functions
export const jobAPI = {
    getAllJobs: async (params = {}) => {
        return await apiHelper.get('/job', params);
    },

    getJobById: async (id) => {
        return await apiHelper.get(`/job/${id}`);
    },

    createJob: async (jobData) => {
        return await apiHelper.post('/job/create', jobData);
    },

    updateJob: async (id, jobData) => {
        return await apiHelper.put(`/job/${id}`, jobData);
    },

    deleteJob: async (id) => {
        return await apiHelper.delete(`/job/${id}`);
    },
};

// Company API functions
export const companyAPI = {
    getAllCompanies: async (params = {}) => {
        return await apiHelper.get('/company', params);
    },

    getCompanyById: async (id) => {
        return await apiHelper.get(`/company/${id}`);
    },

    createCompany: async (companyData) => {
        return await apiHelper.post('/company/create', companyData);
    },

    updateCompany: async (id, companyData) => {
        return await apiHelper.put(`/company/${id}`, companyData);
    },
};

// Application API functions
export const applicationAPI = {
    getAllApplications: async (params = {}) => {
        return await apiHelper.get('/application', params);
    },

    getApplicationById: async (id) => {
        return await apiHelper.get(`/application/${id}`);
    },

    createApplication: async (applicationData) => {
        return await apiHelper.post('/application/create', applicationData);
    },

    updateApplication: async (id, applicationData) => {
        return await apiHelper.put(`/application/${id}`, applicationData);
    },
};

// Admin API functions
export const adminAPI = {
    getDashboardStats: async () => {
        return await apiHelper.get('/admin/dashboard');
    },

    getAllUsers: async (params = {}) => {
        return await apiHelper.get('/admin/users', params);
    },

    getUserById: async (id) => {
        return await apiHelper.get(`/admin/users/${id}`);
    },

    updateUserStatus: async (id, statusData) => {
        return await apiHelper.patch(`/admin/users/${id}/status`, statusData);
    },

    deleteUser: async (id) => {
        return await apiHelper.delete(`/admin/users/${id}`);
    },

    getAllCompanies: async (params = {}) => {
        return await apiHelper.get('/admin/companies', params);
    },

    getAllJobs: async (params = {}) => {
        return await apiHelper.get('/admin/jobs', params);
    },
};

export default api; 