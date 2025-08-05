import { Job } from "../models/job.model.js";
import { Company } from "../models/company.model.js";
import { validateJobData, sanitizeInput } from '../utils/validation.js';

// Get all jobs with advanced filtering and search
export const getAllJobs = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 10,
            search,
            location,
            jobType,
            experienceLevel,
            minSalary,
            maxSalary,
            category,
            status = 'active',
            sortBy = 'createdAt',
            sortOrder = 'desc'
        } = req.query;

        // Build filter object
        const filter = { status };
        
        if (search) {
            filter.$or = [
                { title: { $regex: search, $options: 'i' } },
                { description: { $regex: search, $options: 'i' } },
                { requirements: { $in: [new RegExp(search, 'i')] } }
            ];
        }
        
        if (location) {
            filter.location = { $regex: location, $options: 'i' };
        }
        
        if (jobType) {
            filter.jobType = jobType;
        }
        
        if (experienceLevel !== undefined) {
            filter.experienceLevel = parseInt(experienceLevel);
        }
        
        if (minSalary || maxSalary) {
            filter.salary = {};
            if (minSalary) filter.salary.$gte = parseInt(minSalary);
            if (maxSalary) filter.salary.$lte = parseInt(maxSalary);
        }
        
        if (category) {
            filter.category = { $regex: category, $options: 'i' };
        }

        // Build sort object
        const sort = {};
        sort[sortBy] = sortOrder === 'desc' ? -1 : 1;

        const skip = (page - 1) * limit;
        
        const jobs = await Job.find(filter)
            .populate('company', 'name logo location')
            .populate('created_by', 'fullname')
            .sort(sort)
            .skip(skip)
            .limit(parseInt(limit));
            
        const total = await Job.countDocuments(filter);
        
        // Get unique values for filters
        const locations = await Job.distinct('location');
        const categories = await Job.distinct('category');
        const jobTypes = await Job.distinct('jobType');
        
        return res.status(200).json({
            message: "Jobs fetched successfully",
            success: true,
            jobs,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalJobs: total,
                jobsPerPage: parseInt(limit)
            },
            filters: {
                locations,
                categories,
                jobTypes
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

// Get job by ID with detailed information
export const getJobById = async (req, res) => {
    try {
        const { id } = req.params;
        
        const job = await Job.findById(id)
            .populate('company', 'name description website location logo')
            .populate('created_by', 'fullname email')
            .populate({
                path: 'applications',
                populate: {
                    path: 'applicant',
                    select: 'fullname email profile'
                }
            });
            
        if (!job) {
            return res.status(404).json({
                message: "Job not found",
                success: false
            });
        }
        
        return res.status(200).json({
            message: "Job fetched successfully",
            success: true,
            job
        });
    } catch (error) {
        console.error('Get job by ID error:', error);
        return res.status(500).json({
            message: "Something went wrong while fetching job.",
            success: false
        });
    }
};

// Create new job
export const createJob = async (req, res) => {
    console.log("Incoming body", req.body);
    try {
        const jobData = req.body;
        const userId = req.id;
        
        // Validate job data
        const validation = validateJobData(jobData);
        if (!validation.isValid) {
            return res.status(400).json({
                message: validation.errors.join(', '),
                success: false
            });
        }
        
        // Sanitize inputs
        const sanitizedData = {
            title: sanitizeInput(jobData.title),
            description: sanitizeInput(jobData.description),
            requirements: jobData.requirements?.map(req => sanitizeInput(req)) || [],
            salary: parseInt(jobData.salary),
            experienceLevel: parseInt(jobData.experienceLevel),
            location: sanitizeInput(jobData.location),
            jobType: sanitizeInput(jobData.jobType),
            position: parseInt(jobData.position),
            category: sanitizeInput(jobData.category),
            tags: jobData.tags?.map(tag => sanitizeInput(tag)) || [],
            company: jobData.company,
            created_by: userId
        };
        
        const job = await Job.create(sanitizedData);
        
        // Populate company and creator info
        await job.populate('company', 'name logo');
        await job.populate('created_by', 'fullname');
        
        return res.status(201).json({
            message: "Job created successfully",
            success: true,
            job
        });
    } catch (error) {
        console.error('Create job error:', error);
        return res.status(500).json({
            message: "Something went wrong while creating job.",
            success: false
        });
    }
};

// Update job
export const updateJob = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;
        const userId = req.id;
        
        // Check if job exists and user owns it
        const job = await Job.findById(id);
        if (!job) {
            return res.status(404).json({
                message: "Job not found",
                success: false
            });
        }
        
        if (job.created_by.toString() !== userId) {
            return res.status(403).json({
                message: "You can only update your own jobs",
                success: false
            });
        }
        
        // Validate update data
        const validation = validateJobData(updateData);
        if (!validation.isValid) {
            return res.status(400).json({
                message: validation.errors.join(', '),
                success: false
            });
        }
        
        // Sanitize inputs
        const sanitizedData = {};
        if (updateData.title) sanitizedData.title = sanitizeInput(updateData.title);
        if (updateData.description) sanitizedData.description = sanitizeInput(updateData.description);
        if (updateData.requirements) sanitizedData.requirements = updateData.requirements.map(req => sanitizeInput(req));
        if (updateData.salary) sanitizedData.salary = parseInt(updateData.salary);
        if (updateData.experienceLevel) sanitizedData.experienceLevel = parseInt(updateData.experienceLevel);
        if (updateData.location) sanitizedData.location = sanitizeInput(updateData.location);
        if (updateData.jobType) sanitizedData.jobType = sanitizeInput(updateData.jobType);
        if (updateData.position) sanitizedData.position = parseInt(updateData.position);
        if (updateData.category) sanitizedData.category = sanitizeInput(updateData.category);
        if (updateData.tags) sanitizedData.tags = updateData.tags.map(tag => sanitizeInput(tag));
        if (updateData.status) sanitizedData.status = sanitizeInput(updateData.status);
        
        const updatedJob = await Job.findByIdAndUpdate(
            id,
            sanitizedData,
            { new: true, runValidators: true }
        ).populate('company', 'name logo');
        
        return res.status(200).json({
            message: "Job updated successfully",
            success: true,
            job: updatedJob
        });
    } catch (error) {
        console.error('Update job error:', error);
        return res.status(500).json({
            message: "Something went wrong while updating job.",
            success: false
        });
    }
};

// Delete job
export const deleteJob = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.id;
        
        const job = await Job.findById(id);
        if (!job) {
            return res.status(404).json({
                message: "Job not found",
                success: false
            });
        }
        
        if (job.created_by.toString() !== userId) {
            return res.status(403).json({
                message: "You can only delete your own jobs",
                success: false
            });
        }
        
        await Job.findByIdAndDelete(id);
        
        return res.status(200).json({
            message: "Job deleted successfully",
            success: true
        });
    } catch (error) {
        console.error('Delete job error:', error);
        return res.status(500).json({
            message: "Something went wrong while deleting job.",
            success: false
        });
    }
};

// Get jobs by company
export const getJobsByCompany = async (req, res) => {
    try {
        const { companyId } = req.params;
        const { page = 1, limit = 10, status = 'active' } = req.query;
        
        const filter = { company: companyId, status };
        const skip = (page - 1) * limit;
        
        const jobs = await Job.find(filter)
            .populate('company', 'name logo')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));
            
        const total = await Job.countDocuments(filter);
        
        return res.status(200).json({
            message: "Company jobs fetched successfully",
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
        console.error('Get jobs by company error:', error);
        return res.status(500).json({
            message: "Something went wrong while fetching company jobs.",
            success: false
        });
    }
};

// Get job statistics
export const getJobStats = async (req, res) => {
    try {
        const totalJobs = await Job.countDocuments();
        const activeJobs = await Job.countDocuments({ status: 'active' });
        const jobsByType = await Job.aggregate([
            { $group: { _id: '$jobType', count: { $sum: 1 } } }
        ]);
        const jobsByLocation = await Job.aggregate([
            { $group: { _id: '$location', count: { $sum: 1 } } },
            { $sort: { count: -1 } },
            { $limit: 10 }
        ]);
        
        return res.status(200).json({
            message: "Job statistics fetched successfully",
            success: true,
            stats: {
                totalJobs,
                activeJobs,
                jobsByType,
                jobsByLocation
            }
        });
    } catch (error) {
        console.error('Get job stats error:', error);
        return res.status(500).json({
            message: "Something went wrong while fetching job statistics.",
            success: false
        });
    }
};
