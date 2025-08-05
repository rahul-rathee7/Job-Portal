import express from "express";
import { 
    getAllCategories, 
    createCategory, 
    updateCategory, 
    deleteCategory,
    getCategoryById,
    getCategoryStats
} from "../controllers/category.controller.js";
import isAuthenticated from "../middlewares/isAuthenticated.js";

const router = express.Router();

// Public routes
router.route("/").get(getAllCategories);
router.route("/stats").get(getCategoryStats);
router.route("/:id").get(getCategoryById);

// Protected routes (admin only)
router.route("/create").post(isAuthenticated, createCategory);
router.route("/:id").put(isAuthenticated, updateCategory);
router.route("/:id").delete(isAuthenticated, deleteCategory);

export default router; 