import express from "express";
import { 
    getAllUsers, 
    getUserById, 
    updateUserStatus, 
    deleteUser, 
    getDashboardStats,
    getAllCompanies,
    getAllJobs
} from "../controllers/admin.controller.js";
import isAuthenticated from "../middlewares/isAuthenticated.js";

const router = express.Router();

// Admin middleware to check if user is admin
const isAdmin = async (req, res, next) => {
    try {
        if (req.user.role !== 'admin' && req.user.role !== 'recruiter') {
            return res.status(403).json({
                message: "Access denied. Admin privileges required.",
                success: false
            });
        }
        next();
    } catch (error) {
        return res.status(500).json({
            message: "Something went wrong while checking admin privileges.",
            success: false
        });
    }
};

// All admin routes require authentication and admin role
router.use(isAuthenticated);
router.use(isAdmin);

// Dashboard
router.route("/dashboard").get(getDashboardStats);

// User management
router.route("/users").get(getAllUsers);
router.route("/users/:id").get(getUserById);
router.route("/users/:id/status").patch(updateUserStatus);
router.route("/users/:id").delete(deleteUser);

// Company management
router.route("/companies").get(getAllCompanies);

// Job management
router.route("/jobs").get(getAllJobs);

export default router; 