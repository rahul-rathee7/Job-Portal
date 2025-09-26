import express from "express";
import cookieParser from "cookie-parser";
import cors from "cors";
import dotenv from "dotenv";
import connectDB from "./utils/db.js";
import userRoute from "./routes/user.route.js";
import companyRoute from "./routes/company.route.js";
import jobRoute from "./routes/job.route.js";
import applicationRoute from "./routes/application.route.js";
import adminRoute from "./routes/admin.route.js";
import categoryRoute from "./routes/category.route.js";
import { handleMulterError } from "./middlewares/mutler.js";
import { handleResumeUploadError } from "./middlewares/resumeUpload.js";

dotenv.config({});

const app = express();

// Security middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));
app.use(cookieParser());

// CORS configuration
const corsOptions = {
    origin: process.env.NODE_ENV === 'production' 
        ? ['https://job-portal-blond-rho.vercel.app/'] 
        : ['http://localhost:5173', 'http://localhost:3000'],
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH'],
    allowedHeaders: ['Content-Type', 'Authorization', 'Cookie']
}

app.use(cors(corsOptions));

// Rate limiting middleware
const rateLimit = (req, res, next) => {
    const clientIP = req.ip;
    const currentTime = Date.now();
    
    if (!req.app.locals.rateLimit) {
        req.app.locals.rateLimit = new Map();
    }
    
    const clientRequests = req.app.locals.rateLimit.get(clientIP) || [];
    const validRequests = clientRequests.filter(time => currentTime - time < 60000); // 1 minute window
    
    if (validRequests.length >= 100) { // 100 requests per minute
        return res.status(429).json({
            message: 'Too many requests. Please try again later.',
            success: false
        });
    }
    
    validRequests.push(currentTime);
    req.app.locals.rateLimit.set(clientIP, validRequests);
    next();
};

app.use(rateLimit);

const PORT = process.env.PORT || 3000;

// Routes
app.use("/api/v1/user", userRoute);
app.use("/api/v1/company", companyRoute);
app.use("/api/v1/job", jobRoute);
app.use("/api/v1/application", applicationRoute);
app.use("/api/v1/admin", adminRoute);
app.use("/api/v1/category", categoryRoute);

// Error handling middleware
app.use(handleMulterError);
app.use(handleResumeUploadError);

// Global error handling middleware
app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({
        message: 'Something went wrong!',
        success: false,
        error: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
    });
});

// 404 handler
app.use('*', (req, res) => {
    res.status(404).json({
        message: 'Route not found',
        success: false
    });
});

app.listen(PORT, () => {
    connectDB();
    console.log(`Server running at port ${PORT}`);
});