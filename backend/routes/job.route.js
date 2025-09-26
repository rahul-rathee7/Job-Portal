import express from "express";
import { 
    getAllJobs, 
    getJobById, 
    createJob, 
    updateJob, 
    deleteJob,
    getJobsByCompany,
    getJobStats
} from "../controllers/job.controller.js";
import isAuthenticated from "../middlewares/isAuthenticated.js";

const router = express.Router();

// Public routes
router.route("/").get(getAllJobs);
router.route("/:id").get(getJobById);
router.route("/status").get(getJobStats);
router.route("/company/:companyId").get(getJobsByCompany);

// Protected routes
router.route("/create").post(isAuthenticated, createJob);
router.route("/:id").put(isAuthenticated, updateJob);
router.route("/:id").delete(isAuthenticated, deleteJob);

export default router;