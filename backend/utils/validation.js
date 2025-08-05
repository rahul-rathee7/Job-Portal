import validator from 'validator';

// Email validation
export const validateEmail = (email) => {
    if (!email || !validator.isEmail(email)) {
        return { isValid: false, message: 'Please provide a valid email address' };
    }
    return { isValid: true };
};

// Password validation
export const validatePassword = (password) => {
    if (!password || password.length < 6) {
        return { isValid: false, message: 'Password must be at least 6 characters long' };
    }
    
    const hasUpperCase = /[A-Z]/.test(password);
    const hasLowerCase = /[a-z]/.test(password);
    const hasNumbers = /\d/.test(password);
    
    if (!hasUpperCase || !hasLowerCase || !hasNumbers) {
        return { 
            isValid: false, 
            message: 'Password must contain at least one uppercase letter, one lowercase letter, and one number' 
        };
    }
    
    return { isValid: true };
};

// Phone number validation
export const validatePhoneNumber = (phoneNumber) => {
    if (!phoneNumber || !validator.isMobilePhone(phoneNumber.toString(), 'any')) {
        return { isValid: false, message: 'Please provide a valid phone number' };
    }
    return { isValid: true };
};

// Name validation
export const validateName = (name) => {
    if (!name || name.trim().length < 2) {
        return { isValid: false, message: 'Name must be at least 2 characters long' };
    }
    
    if (!/^[a-zA-Z\s]+$/.test(name)) {
        return { isValid: false, message: 'Name can only contain letters and spaces' };
    }
    
    return { isValid: true };
};

// Salary validation
export const validateSalary = (salary) => {
    if (!salary || isNaN(salary) || salary < 0) {
        return { isValid: false, message: 'Please provide a valid salary amount' };
    }
    return { isValid: true };
};

// Job title validation
export const validateJobTitle = (title) => {
    if (!title || title.trim().length < 3) {
        return { isValid: false, message: 'Job title must be at least 3 characters long' };
    }
    return { isValid: true };
};

// Company name validation
export const validateCompanyName = (name) => {
    if (!name || name.trim().length < 2) {
        return { isValid: false, message: 'Company name must be at least 2 characters long' };
    }
    return { isValid: true };
};

// URL validation
export const validateURL = (url) => {
    if (!url) return { isValid: true }; // Optional field
    
    if (!validator.isURL(url)) {
        return { isValid: false, message: 'Please provide a valid URL' };
    }
    return { isValid: true };
};

// Sanitize input
export const sanitizeInput = (input) => {
    if (typeof input === 'string') {
        return validator.escape(input.trim());
    }
    return input;
};

// Validate registration data
export const validateRegistrationData = (data) => {
    const errors = [];
    
    const nameValidation = validateName(data.fullname);
    if (!nameValidation.isValid) errors.push(nameValidation.message);
    
    const emailValidation = validateEmail(data.email);
    if (!emailValidation.isValid) errors.push(emailValidation.message);
    
    const phoneValidation = validatePhoneNumber(data.phoneNumber);
    if (!phoneValidation.isValid) errors.push(phoneValidation.message);
    
    const passwordValidation = validatePassword(data.password);
    if (!passwordValidation.isValid) errors.push(passwordValidation.message);
    
    if (!data.role || !['student', 'recruiter', 'admin'].includes(data.role)) {
        errors.push('Please select a valid role');
    }
    
    return {
        isValid: errors.length === 0,
        errors
    };
};

// Validate job data
export const validateJobData = (data) => {
    const errors = [];
    
    const titleValidation = validateJobTitle(data.title);
    if (!titleValidation.isValid) errors.push(titleValidation.message);
    
    if (!data.description || data.description.trim().length < 10) {
        errors.push('Job description must be at least 10 characters long');
    }
    
    const salaryValidation = validateSalary(data.salary);
    if (!salaryValidation.isValid) errors.push(salaryValidation.message);
    
    if (!data.location || data.location.trim().length < 2) {
        errors.push('Please provide a valid location');
    }
    
    if (!data.jobType || !['full-time', 'part-time', 'contract', 'internship'].includes(data.jobType)) {
        errors.push('Please select a valid job type');
    }
    
    if (!data.experienceLevel || isNaN(data.experienceLevel) || data.experienceLevel < 0) {
        errors.push('Please provide a valid experience level');
    }
    
    return {
        isValid: errors.length === 0,
        errors
    };
}; 