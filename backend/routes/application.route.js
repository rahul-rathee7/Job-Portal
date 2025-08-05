import express from "express";
import { 
    createApplication, 
    getUserApplications, 
    getJobApplications, 
    updateApplicationStatus,
    getApplicationById,
    getApplicationStats
} from "../controllers/application.controller.js";
import isAuthenticated from "../middlewares/isAuthenticated.js";

const router = express.Router();

// Protected routes
router.route("/create").post(isAuthenticated, createApplication);
router.route("/user").get(isAuthenticated, getUserApplications);
router.route("/status").get(isAuthenticated, getApplicationStats);
router.route("/get").post(isAuthenticated, getJobApplications);
router.route("/:id").get(isAuthenticated, getApplicationById);
router.route("/:applicationId/status").patch(isAuthenticated, updateApplicationStatus);

export default router;

