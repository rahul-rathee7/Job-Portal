import { Application } from "../models/application.model.js";
import { Job } from "../models/job.model.js";
import { User } from "../models/user.model.js";
import { notificationService } from '../utils/notification.js';

export const createApplication = async (req, res) => {
    try {
        const { jobId } = req.body;
        const applicantId = req.id;

        // Check if job exists
        const job = await Job.findById(jobId).populate('company', 'name');
        if (!job) {
            return res.status(404).json({
                message: "Job not found",
                success: false
            });
        }

        // Check if job is active
        if (job.status !== 'active') {
            return res.status(400).json({
                message: "This job is not accepting applications",
                success: false
            });
        }

        // Check if user already applied
        const existingApplication = await Application.findOne({
            applicant: applicantId
        });

        if (existingApplication) {
            return res.status(400).json({
                message: "You have already applied for this job",
                success: false
            });
        }

        // Create application
        const application = await Application.create({
            job: jobId,
            applicant: applicantId,
            status: 'pending'
        });

        // Populate application with job and applicant details
        await application.populate('job', 'title company');
        await application.populate('applicant', 'fullname email');
        await application.populate('job.company', 'name');

        // Send email notifications
        try {
            // Send confirmation to applicant
            await notificationService.sendApplicationSubmittedEmail(
                application.applicant.email,
                application.job.title,
                application.job.company.name
            );

            // Send notification to job creator
            const jobCreator = await User.findById(job.created_by);
            if (jobCreator) {
                await notificationService.sendNewApplicationNotification(
                    jobCreator.email,
                    application.job.title,
                    application.applicant.fullname
                );
            }
        } catch (emailError) {
            console.log('Email sending failed:', emailError);
            // Don't fail application if email fails
        }

        return res.status(201).json({
            message: "Application submitted successfully",
            success: true,
            application
        });
    } catch (error) {
        console.error('Create application error:', error);
        return res.status(500).json({
            message: "Something went wrong while submitting application.",
            success: false
        });
    }
};

// Get all applications for a user
export const getUserApplications = async (req, res) => {
    try {
        const userId = req.id;
        const { page = 1, limit = 10, status } = req.query;

        const filter = { applicant: userId };
        if (status) filter.status = status;

        const skip = (page - 1) * limit;

        const applications = await Application.find(filter)
            .populate('job', 'title company salary location jobType')
            .populate('job.company', 'name logo')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Application.countDocuments(filter);

        return res.status(200).json({
            message: "Applications fetched successfully",
            success: true,
            applications,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalApplications: total,
                applicationsPerPage: parseInt(limit)
            }
        });
    } catch (error) {
        console.error('Get user applications error:', error);
        return res.status(500).json({
            message: "Something went wrong while fetching applications.",
            success: false
        });
    }
};


// admin dekhega kitna user ne apply kiya hai
export const getApplicants = async (req,res) => {
    try {
        const jobId = req.params.id;
        // Check if job exists
        const job = await Job.findById(jobId);
        if (!job) {
            return res.status(404).json({
                message: "Job not found",
                success: false
            });
        }

        // Check if job is active
        if (job.status !== 'active') {
            return res.status(400).json({
                message: "This job is not accepting applications",
                success: false
            });
        }

        // Check if user owns the job
        if (job.created_by.toString() !== req.id) {
            return res.status(403).json({
                message: "You can only view applications for your own jobs",
                success: false
            });
        }
        
        const applications = await Application.find({job: jobId})

        if(!applications){
            return res.status(404).json({
                message: "Applications not found",
                success: false
            });
        }

        // Populate applications with job and applicant details
        await Promise.all(applications.map(async (application) => {
            await application.populate('job', 'title company');
            await application.populate('applicant', 'fullname email profile');
            await application.populate('job.company', 'name');
        }));

        return res.status(200).json({
            message: "Applications fetched successfully",
            success: true,
            applications
        });

    } catch (error) {
        console.log(error);
    }
}

// Get applications for a specific job (for recruiters)
export const getJobApplications = async (req, res) => {
    try {
        const { jobId, userId } = req.body;

        console.log("jobId:", jobId);
        console.log("userId:", userId);
        const { page = 1, limit = 10, status } = req.query;

        // Check if user owns the job
        const job = await Job.findById(jobId);
        if (!job) {
            return res.status(404).json({
                message: "Job not found",
                success: false
            });
        }

        if (job.created_by.toString() !== userId) {
            return res.status(403).json({
                message: "You can only view applications for your own jobs",
                success: false
            });
        }

        const filter = { job: jobId };
        if (status) filter.status = status;

        const skip = (page - 1) * limit;

        const applications = await Application.find(filter)
            .populate('applicant', 'fullname email profile')
            .populate('job', 'title')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(parseInt(limit));

        const total = await Application.countDocuments(filter);

        return res.status(200).json({
            message: "Job applications fetched successfully",
            success: true,
            applications,
            pagination: {
                currentPage: parseInt(page),
                totalPages: Math.ceil(total / limit),
                totalApplications: total,
                applicationsPerPage: parseInt(limit)
            }
        });
    } catch (error) {
        console.error('Get job applications error:', error);
        return res.status(500).json({
            message: "Something went wrong while fetching job applications.",
            success: false
        });
    }
};

// Update application status
export const updateApplicationStatus = async (req, res) => {
    try {
        const { applicationId } = req.params;
        const { status } = req.body;
        const userId = req.id;

        // Validate status
        const validStatuses = ['pending', 'accepted', 'rejected'];
        if (!validStatuses.includes(status)) {
            return res.status(400).json({
                message: "Invalid status. Must be pending, accepted, or rejected",
                success: false
            });
        }

        // Find application and check ownership
        const application = await Application.findById(applicationId)
            .populate('job', 'title created_by company')
            .populate('job.company', 'name')
            .populate('applicant', 'fullname email');

        if (!application) {
            return res.status(404).json({
                message: "Application not found",
                success: false
            });
        }

        // Check if user owns the job
        if (application.job.created_by.toString() !== userId) {
            return res.status(403).json({
                message: "You can only update applications for your own jobs",
                success: false
            });
        }

        // Update application status
        application.status = status;
        await application.save();

        // Send email notification to applicant
        try {
            await notificationService.sendApplicationStatusUpdate(
                application.applicant.email,
                application.job.title,
                application.job.company.name,
                status
            );
        } catch (emailError) {
            console.log('Email sending failed:', emailError);
        }

        return res.status(200).json({
            message: "Application status updated successfully",
            success: true,
            application
        });
    } catch (error) {
        console.error('Update application status error:', error);
        return res.status(500).json({
            message: "Something went wrong while updating application status.",
            success: false
        });
    }
};

// Get application by ID
export const getApplicationById = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.id;

        const application = await Application.findById(id)
            .populate('job', 'title company salary location jobType created_by')
            .populate('job.company', 'name logo')
            .populate('applicant', 'fullname email profile');

        if (!application) {
            return res.status(404).json({
                message: "Application not found",
                success: false
            });
        }

        // Check if user can view this application
        const canView = application.applicant._id.toString() === userId || 
                       application.job.created_by.toString() === userId;

        if (!canView) {
            return res.status(403).json({
                message: "You don't have permission to view this application",
                success: false
            });
        }

        return res.status(200).json({
            message: "Application fetched successfully",
            success: true,
            application
        });
    } catch (error) {
        console.error('Get application by ID error:', error);
        return res.status(500).json({
            message: "Something went wrong while fetching application.",
            success: false
        });
    }
};

// Get application statistics
export const getApplicationStats = async (req, res) => {
    try {
        const userId = req.id;
        const { jobId } = req.query;

        let filter = {};
        if (jobId) {
            // Check if user owns the job
            const job = await Job.findById(jobId);
            if (!job || job.created_by.toString() !== userId) {
                return res.status(403).json({
                    message: "You can only view stats for your own jobs",
                    success: false
                });
            }
            filter.job = jobId;
        } else {
            // For applicants, show their applications
            filter.applicant = userId;
        }

        const totalApplications = await Application.countDocuments(filter);
        const pendingApplications = await Application.countDocuments({ ...filter, status: 'pending' });
        const acceptedApplications = await Application.countDocuments({ ...filter, status: 'accepted' });
        const rejectedApplications = await Application.countDocuments({ ...filter, status: 'rejected' });

        // Get applications by status
        const applicationsByStatus = await Application.aggregate([
            { $match: filter },
            { $group: { _id: '$status', count: { $sum: 1 } } }
        ]);

        return res.status(200).json({
            message: "Application statistics fetched successfully",
            success: true,
            stats: {
                totalApplications,
                pendingApplications,
                acceptedApplications,
                rejectedApplications,
                applicationsByStatus
            }
        });
    } catch (error) {
        console.error('Get application stats error:', error);
        return res.status(500).json({
            message: "Something went wrong while fetching application statistics.",
            success: false
        });
    }
};