import { Category } from "../models/category.model.js";
import { Job } from "../models/job.model.js";
import { sanitizeInput } from '../utils/validation.js';

// Get all categories
export const getAllCategories = async (req, res) => {
    try {
        const { active = true } = req.query;
        
        const filter = {};
        if (active !== undefined) {
            filter.isActive = active === 'true';
        }
        
        const categories = await Category.find(filter)
            .populate('created_by', 'fullname')
            .sort({ jobCount: -1, name: 1 });
            
        return res.status(200).json({
            message: "Categories fetched successfully",
            success: true,
            categories
        });
    } catch (error) {
        console.error('Get all categories error:', error);
        return res.status(500).json({
            message: "Something went wrong while fetching categories.",
            success: false
        });
    }
};

// Create new category
export const createCategory = async (req, res) => {
    try {
        const { name, description, icon, color } = req.body;
        const userId = req.id;
        
        if (!name) {
            return res.status(400).json({
                message: "Category name is required",
                success: false
            });
        }
        
        // Check if category already exists
        const existingCategory = await Category.findOne({ 
            name: { $regex: new RegExp(`^${name}$`, 'i') }
        });
        
        if (existingCategory) {
            return res.status(400).json({
                message: "Category with this name already exists",
                success: false
            });
        }
        
        const category = await Category.create({
            name: sanitizeInput(name),
            description: description ? sanitizeInput(description) : '',
            icon: icon || 'briefcase',
            color: color || '#4f46e5',
            created_by: userId
        });
        
        await category.populate('created_by', 'fullname');
        
        return res.status(201).json({
            message: "Category created successfully",
            success: true,
            category
        });
    } catch (error) {
        console.error('Create category error:', error);
        return res.status(500).json({
            message: "Something went wrong while creating category.",
            success: false
        });
    }
};

// Update category
export const updateCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const updateData = req.body;
        const userId = req.id;
        
        const category = await Category.findById(id);
        if (!category) {
            return res.status(404).json({
                message: "Category not found",
                success: false
            });
        }
        
        // Only admin or creator can update
        if (category.created_by.toString() !== userId) {
            return res.status(403).json({
                message: "You can only update categories you created",
                success: false
            });
        }
        
        const sanitizedData = {};
        if (updateData.name) sanitizedData.name = sanitizeInput(updateData.name);
        if (updateData.description !== undefined) sanitizedData.description = sanitizeInput(updateData.description);
        if (updateData.icon) sanitizedData.icon = sanitizeInput(updateData.icon);
        if (updateData.color) sanitizedData.color = sanitizeInput(updateData.color);
        if (updateData.isActive !== undefined) sanitizedData.isActive = updateData.isActive;
        
        const updatedCategory = await Category.findByIdAndUpdate(
            id,
            sanitizedData,
            { new: true, runValidators: true }
        ).populate('created_by', 'fullname');
        
        return res.status(200).json({
            message: "Category updated successfully",
            success: true,
            category: updatedCategory
        });
    } catch (error) {
        console.error('Update category error:', error);
        return res.status(500).json({
            message: "Something went wrong while updating category.",
            success: false
        });
    }
};

// Delete category
export const deleteCategory = async (req, res) => {
    try {
        const { id } = req.params;
        const userId = req.id;
        
        const category = await Category.findById(id);
        if (!category) {
            return res.status(404).json({
                message: "Category not found",
                success: false
            });
        }
        
        // Check if category has jobs
        const jobCount = await Job.countDocuments({ category: category.name });
        if (jobCount > 0) {
            return res.status(400).json({
                message: `Cannot delete category. ${jobCount} jobs are using this category.`,
                success: false
            });
        }
        
        // Only admin or creator can delete
        if (category.created_by.toString() !== userId) {
            return res.status(403).json({
                message: "You can only delete categories you created",
                success: false
            });
        }
        
        await Category.findByIdAndDelete(id);
        
        return res.status(200).json({
            message: "Category deleted successfully",
            success: true
        });
    } catch (error) {
        console.error('Delete category error:', error);
        return res.status(500).json({
            message: "Something went wrong while deleting category.",
            success: false
        });
    }
};

// Get category by ID
export const getCategoryById = async (req, res) => {
    try {
        const { id } = req.params;
        
        const category = await Category.findById(id)
            .populate('created_by', 'fullname');
            
        if (!category) {
            return res.status(404).json({
                message: "Category not found",
                success: false
            });
        }
        
        return res.status(200).json({
            message: "Category fetched successfully",
            success: true,
            category
        });
    } catch (error) {
        console.error('Get category by ID error:', error);
        return res.status(500).json({
            message: "Something went wrong while fetching category.",
            success: false
        });
    }
};

// Get category statistics
export const getCategoryStats = async (req, res) => {
    try {
        const categories = await Category.find({ isActive: true })
            .select('name jobCount')
            .sort({ jobCount: -1 });
            
        const totalCategories = categories.length;
        const totalJobs = categories.reduce((sum, cat) => sum + cat.jobCount, 0);
        
        return res.status(200).json({
            message: "Category statistics fetched successfully",
            success: true,
            stats: {
                totalCategories,
                totalJobs,
                categories
            }
        });
    } catch (error) {
        console.error('Get category stats error:', error);
        return res.status(500).json({
            message: "Something went wrong while fetching category statistics.",
            success: false
        });
    }
};

// Update job count for categories
export const updateCategoryJobCount = async () => {
    try {
        const categories = await Category.find({ isActive: true });
        
        for (const category of categories) {
            const jobCount = await Job.countDocuments({ 
                category: category.name,
                status: 'active'
            });
            
            category.jobCount = jobCount;
            await category.save();
        }
        
        console.log('Category job counts updated successfully');
    } catch (error) {
        console.error('Error updating category job counts:', error);
    }
}; 