import express from "express";
import { 
    createApplication, 
    getUserApplications, 
    getJobApplications, 
    updateApplicationStatus,
    getApplicationById,
    getApplicationStats,
    getApplicants
} from "../controllers/application.controller.js";
import isAuthenticated from "../middlewares/isAuthenticated.js";

const router = express.Router();

// Protected routes
router.route("/create").post(isAuthenticated, createApplication);
router.route("/user").get(isAuthenticated, getUserApplications);
router.route("/status").get(isAuthenticated, getApplicationStats);
router.route("/get").post(isAuthenticated, getJobApplications);
router.route("/:id").get(isAuthenticated, getApplicationById);
router.route("/:id/applicants").get(isAuthenticated, getApplicants);
router.route("/:applicationId/status").patch(isAuthenticated, updateApplicationStatus);

export default router;

