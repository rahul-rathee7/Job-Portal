import multer from "multer";

const storage = multer.memoryStorage();

// File filter function for resumes
const resumeFileFilter = (req, file, cb) => {
    // Allow only PDF and DOC files
    const allowedMimeTypes = [
        'application/pdf',
        'application/msword',
        'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
    ];
    
    if (allowedMimeTypes.includes(file.mimetype)) {
        cb(null, true);
    } else {
        cb(new Error('Only PDF and DOC files are allowed for resumes!'), false);
    }
};

export const resumeUpload = multer({
    storage,
    limits: {
        fileSize: 10 * 1024 * 1024, // 10MB limit for resumes
    },
    fileFilter: resumeFileFilter
}).single("resume");

// Error handling middleware for resume upload
export const handleResumeUploadError = (err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        if (err.code === 'LIMIT_FILE_SIZE') {
            return res.status(400).json({
                message: 'Resume file too large. Maximum size is 10MB.',
                success: false
            });
        }
    } else if (err) {
        return res.status(400).json({
            message: err.message,
            success: false
        });
    }
    next();
}; 