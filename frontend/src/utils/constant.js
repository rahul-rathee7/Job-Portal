// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://job-portal-b0fd.onrender.com/';

// API Endpoints
export const API_ENDPOINTS = {
    // Auth
    REGISTER: '/user/register',
    LOGIN: '/user/login',
    LOGOUT: '/user/logout',
    GET_CURRENT_USER: '/user/me',
    UPDATE_PROFILE: '/user/profile/update',
    
    // Jobs
    GET_ALL_JOBS: '/job',
    GET_JOB_BY_ID: '/job',
    CREATE_JOB: '/job/create',
    UPDATE_JOB: '/job',
    DELETE_JOB: '/job',
    
    // Companies
    GET_ALL_COMPANIES: '/company/get',
    GET_COMPANY_BY_ID: '/company',
    CREATE_COMPANY: '/company/register',
    UPDATE_COMPANY: '/company/update/',
    
    // Applications
    GET_ALL_APPLICATIONS: '/application/get',
    GET_APPLICATION_BY_ID: '/application',
    CREATE_APPLICATION: '/application/create',
    UPDATE_APPLICATION: '/application',
    
    // Admin
    ADMIN_DASHBOARD: '/admin/dashboard',
    ADMIN_USERS: '/admin/users',
    ADMIN_COMPANIES: '/admin/companies',
    ADMIN_JOBS: '/admin/jobs',
    ADMIN_USER_STATUS: '/admin/users',
};

// Job Types
export const JOB_TYPES = [
    { value: 'full-time', label: 'Full Time' },
    { value: 'part-time', label: 'Part Time' },
    { value: 'contract', label: 'Contract' },
    { value: 'internship', label: 'Internship' }
];

// Experience Levels
export const EXPERIENCE_LEVELS = [
    { value: 0, label: 'Entry Level' },
    { value: 1, label: '1 Year' },
    { value: 2, label: '2 Years' },
    { value: 3, label: '3 Years' },
    { value: 4, label: '4 Years' },
    { value: 5, label: '5+ Years' }
];

// Application Status
export const APPLICATION_STATUS = {
    PENDING: 'pending',
    ACCEPTED: 'accepted',
    REJECTED: 'rejected'
};

// User Roles
export const USER_ROLES = {
    STUDENT: 'student',
    RECRUITER: 'recruiter',
    ADMIN: 'admin'
};

// Job Status
export const JOB_STATUS = {
    ACTIVE: 'active',
    INACTIVE: 'inactive',
    CLOSED: 'closed'
};

// File Upload Limits
export const FILE_LIMITS = {
    PROFILE_PHOTO: 5 * 1024 * 1024, // 5MB
    RESUME: 10 * 1024 * 1024, // 10MB
};

// Pagination
export const PAGINATION = {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 10,
    MAX_LIMIT: 50
};

// Error Messages
export const ERROR_MESSAGES = {
    NETWORK_ERROR: 'Network error. Please check your connection.',
    UNAUTHORIZED: 'You are not authorized to perform this action.',
    NOT_FOUND: 'Resource not found.',
    VALIDATION_ERROR: 'Please check your input and try again.',
    SERVER_ERROR: 'Something went wrong. Please try again later.',
    FILE_TOO_LARGE: 'File is too large. Please choose a smaller file.',
    INVALID_FILE_TYPE: 'Invalid file type. Please choose a valid file.',
};

// Success Messages
export const SUCCESS_MESSAGES = {
    LOGIN_SUCCESS: 'Login successful!',
    LOGOUT_SUCCESS: 'Logged out successfully!',
    REGISTER_SUCCESS: 'Account created successfully!',
    PROFILE_UPDATED: 'Profile updated successfully!',
    JOB_CREATED: 'Job posted successfully!',
    JOB_UPDATED: 'Job updated successfully!',
    APPLICATION_SUBMITTED: 'Application submitted successfully!',
    COMPANY_CREATED: 'Company created successfully!',
    COMPANY_UPDATED: 'Company updated successfully!',
};

// Local Storage Keys
export const STORAGE_KEYS = {
    USER: 'hirehub_user',
    TOKEN: 'hirehub_token',
    THEME: 'hirehub_theme',
};

// Theme Configuration
export const THEME_CONFIG = {
    LIGHT: 'light',
    DARK: 'dark',
    SYSTEM: 'system'
};