import mongoose from "mongoose";

const categorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        unique: true,
        trim: true
    },
    description: {
        type: String,
        trim: true
    },
    icon: {
        type: String,
        default: 'briefcase'
    },
    color: {
        type: String,
        default: '#4f46e5'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    jobCount: {
        type: Number,
        default: 0
    },
    created_by: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, { timestamps: true });

// Indexes
categorySchema.index({ isActive: 1 });
categorySchema.index({ jobCount: -1 });

export const Category = mongoose.model('Category', categorySchema); 