import { User } from "../models/user.model.js";
import { Company } from "../models/company.model.js";
import { Job } from "../models/job.model.js";
import { Application } from "../models/application.model.js";
import { sanitizeInput } from '../utils/validation.js';

// Get all users with pagination and filters
export const getAllUsers = async (req, res) => {
    try {
        const { page = 1, limit = 10, role, search, isVerified, isActive } = req.query;
        
        const filter = {};
        
        if (role) filter.role = role;
        if (isVerified !== undefined) filter.isVerified = isVerified === 'true';
        if (isActive !== undefined) filter.isActive = isActive === 'true';
        
        if (search) {
            filter.$or = [
                { fullname: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }
        
        const skip = (page - 1) * limit;
        
        const users = await User.find(filter)
            .select('-password')
            .populate('profile.company', 'name')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));
            
        const total = await User.countDocuments(filter);
        
        return res.status(200).json({
            message: "Users fetched successfully",
            success: true,
            users,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalUsers: total,
                usersPerPage: parseInt(limit)
            }
        });
    } catch (error) {
        console.error('Get all users error:', error);
        return res.status(500).json({
            message: "Something went wrong while fetching users.",
            success: false
        });
    }
};

// Get user by ID
export const getUserById = async (req, res) => {
    try {
        const { id } = req.params;
        
        const user = await User.findById(id)
            .select('-password')
            .populate('profile.company', 'name description website location logo');
            
        if (!user) {
            return res.status(404).json({
                message: "User not found",
                success: false
            });
        }
        
        return res.status(200).json({
            message: "User fetched successfully",
            success: true,
            user
        });
    } catch (error) {
        console.error('Get user by ID error:', error);
        return res.status(500).json({
            message: "Something went wrong while fetching user.",
            success: false
        });
    }
};

// Update user status
export const updateUserStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { isVerified, isActive } = req.body;
        
        const updateData = {};
        if (isVerified !== undefined) updateData.isVerified = isVerified;
        if (isActive !== undefined) updateData.isActive = isActive;
        
        const user = await User.findByIdAndUpdate(
            id,
            updateData,
            { new: true, runValidators: true }
        ).select('-password');
        
        if (!user) {
            return res.status(404).json({
                message: "User not found",
                success: false
            });
        }
        
        return res.status(200).json({
            message: "User status updated successfully",
            success: true,
            user
        });
    } catch (error) {
        console.error('Update user status error:', error);
        return res.status(500).json({
            message: "Something went wrong while updating user status.",
            success: false
        });
    }
};

// Delete user
export const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        
        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({
                message: "User not found",
                success: false
            });
        }
        
        // Check if user has associated data
        const hasJobs = await Job.exists({ created_by: id });
        const hasApplications = await Application.exists({ applicant: id });
        
        if (hasJobs || hasApplications) {
            return res.status(400).json({
                message: "Cannot delete user with associated jobs or applications. Deactivate instead.",
                success: false
            });
        }
        
        await User.findByIdAndDelete(id);
        
        return res.status(200).json({
            message: "User deleted successfully",
            success: true
        });
    } catch (error) {
        console.error('Delete user error:', error);
        return res.status(500).json({
            message: "Something went wrong while deleting user.",
            success: false
        });
    }
};

// Get dashboard statistics
export const getDashboardStats = async (req, res) => {
    try {
        const totalUsers = await User.countDocuments();
        const totalStudents = await User.countDocuments({ role: 'student' });
        const totalRecruiters = await User.countDocuments({ role: 'recruiter' });
        const totalCompanies = await Company.countDocuments();
        const totalJobs = await Job.countDocuments();
        const totalApplications = await Application.countDocuments();
        const activeJobs = await Job.countDocuments({ status: 'active' });
        const pendingApplications = await Application.countDocuments({ status: 'pending' });
        
        // Recent activities
        const recentUsers = await User.find()
            .select('fullname email role createdAt')
            .sort({ createdAt: -1 })
            .limit(5);
            
        const recentJobs = await Job.find()
            .select('title company createdAt')
            .populate('company', 'name')
            .sort({ createdAt: -1 })
            .limit(5);
            
        const recentApplications = await Application.find()
            .select('status createdAt')
            .populate('job', 'title')
            .populate('applicant', 'fullname')
            .sort({ createdAt: -1 })
            .limit(5);
        
        return res.status(200).json({
            message: "Dashboard statistics fetched successfully",
            success: true,
            stats: {
                totalUsers,
                totalStudents,
                totalRecruiters,
                totalCompanies,
                totalJobs,
                totalApplications,
                activeJobs,
                pendingApplications
            },
            recentActivities: {
                users: recentUsers,
                jobs: recentJobs,
                applications: recentApplications
            }
        });
    } catch (error) {
        console.error('Get dashboard stats error:', error);
        return res.status(500).json({
            message: "Something went wrong while fetching dashboard statistics.",
            success: false
        });
    }
};

// Get all companies with pagination
export const getAllCompanies = async (req, res) => {
    try {
        const { page = 1, limit = 10, search } = req.query;
        
        const filter = {};
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { location: { $regex: search, $options: 'i' } }
            ];
        }
        
        const skip = (page - 1) * limit;
        
        const companies = await Company.find(filter)
            .populate('userId', 'fullname email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));
            
        const total = await Company.countDocuments(filter);
        
        return res.status(200).json({
            message: "Companies fetched successfully",
            success: true,
            companies,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalCompanies: total,
                companiesPerPage: parseInt(limit)
            }
        });
    } catch (error) {
        console.error('Get all companies error:', error);
        return res.status(500).json({
            message: "Something went wrong while fetching companies.",
            success: false
        });
    }
};

// Get all jobs with pagination
export const getAllJobs = async (req, res) => {
    try {
        const { page = 1, limit = 10, status, search } = req.query;
        
        const filter = {};
        if (status) filter.status = status;
        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { location: { $regex: search, $options: 'i' } }
            ];
        }
        
        const skip = (page - 1) * limit;
        
        const jobs = await Job.find(filter)
            .populate('company', 'name logo')
            .populate('created_by', 'fullname email')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));
            
        const total = await Job.countDocuments(filter);
        
        return res.status(200).json({
            message: "Jobs fetched successfully",
            success: true,
            jobs,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalJobs: total,
                jobsPerPage: parseInt(limit)
            }
        });
    } catch (error) {
        console.error('Get all jobs error:', error);
        return res.status(500).json({
            message: "Something went wrong while fetching jobs.",
            success: false
        });
    }
}; 