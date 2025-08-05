import { User } from "../models/user.model.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import getDataUri from "../utils/datauri.js";
import cloudinary from "../utils/cloudinary.js";
import { sendMail } from '../utils/sendmail.js';
import { validateRegistrationData, sanitizeInput } from '../utils/validation.js';

export const register = async (req, res) => {
    try {
        const { fullname, email, phoneNumber, password, role } = req.body;

        // Validate input data
        const validation = validateRegistrationData({ fullname, email, phoneNumber, password, role });
        if (!validation.isValid) {
            return res.status(400).json({
                message: validation.errors.join(', '),
                success: false
            });
        }

        // Check if file exists
        if (!req.file) {
            return res.status(400).json({
                message: "Profile photo is required",
                success: false
            });
        }

        // Sanitize inputs
        const sanitizedData = {
            fullname: sanitizeInput(fullname),
            email: sanitizeInput(email).toLowerCase(),
            phoneNumber: sanitizeInput(phoneNumber),
            role: sanitizeInput(role)
        };

        // Check if user already exists
        const existingUser = await User.findOne({ email: sanitizedData.email });
        if (existingUser) {
            return res.status(400).json({
                message: 'User already exists with this email.',
                success: false,
            });
        }

        // Upload image to cloudinary
        const fileUri = getDataUri(req.file);
        const cloudResponse = await cloudinary.uploader.upload(fileUri.content, {
            folder: 'hirehub-profiles',
            transformation: [
                { width: 300, height: 300, crop: 'fill' },
                { quality: 'auto' }
            ]
        });

        // Hash password
        const hashedPassword = await bcrypt.hash(password, 12);

        // Create user
        const user = await User.create({
            fullname: sanitizedData.fullname,
            email: sanitizedData.email,
            phoneNumber: sanitizedData.phoneNumber,
            password: hashedPassword,
            role: sanitizedData.role,
            profile: {
                profilePhoto: cloudResponse.secure_url,
            }
        });

        // Send welcome email
        try {
            await sendMail(
                sanitizedData.email,
                '🎉 Welcome to HireHub!',
                `Hello ${sanitizedData.fullname}, your account has been created.`,
                `
        <div style="font-family: Arial, sans-serif; line-height: 1.6; color: #333;">
          <h2>Welcome to <span style="color: #4f46e5;">HireHub</span>, ${sanitizedData.fullname}!</h2>
          <p>We're thrilled to have you on board.</p>
          <p>Your account has been successfully created and you're ready to start exploring exciting opportunities.</p>
          <hr style="border: none; border-top: 1px solid #eee;">
          <p style="font-size: 14px; color: #888;">If you have any questions, feel free to reply to this email.</p>
          <p>🚀 Let's get started!</p>
          <p><strong>- HireHub Team</strong></p>
        </div>
        `
            );
        } catch (emailError) {
            console.log('Email sending failed:', emailError);
            // Don't fail registration if email fails
        }

        return res.status(201).json({
            message: "Account created successfully.",
            success: true
        });
    } catch (error) {
        console.error('Registration error:', error);
        return res.status(500).json({
            message: "Something went wrong during registration.",
            success: false
        });
    }
}

export const login = async (req, res) => {
    try {
        const { email, password, role } = req.body;

        // Validate input
        if (!email || !password || !role) {
            return res.status(400).json({
                message: "Email, password and role are required",
                success: false
            });
        }

        // Sanitize email
        const sanitizedEmail = sanitizeInput(email).toLowerCase();

        // Find user
        const user = await User.findOne({ email: sanitizedEmail }).select('+password');
        if (!user) {
            return res.status(400).json({
                message: "Incorrect email or password.",
                success: false,
            });
        }

        // Verify password
        const isPasswordMatch = await bcrypt.compare(password, user.password);
        if (!isPasswordMatch) {
            return res.status(400).json({
                message: "Incorrect email or password.",
                success: false,
            });
        }

        // Check role
        if (role !== user.role) {
            return res.status(400).json({
                message: "Invalid role for this account.",
                success: false,
            });
        }

        // Generate token
        const token = jwt.sign(
            { 
                userId: user._id,
                email: user.email,
                role: user.role
            },
            process.env.SECRET_KEY,
            { expiresIn: '7d' }
        );

        // Set cookie
        res.cookie('token', token, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict',
            maxAge: 7 * 24 * 60 * 60 * 1000 // 7 days
        });

        // Remove password from response
        const userResponse = {
            _id: user._id,
            fullname: user.fullname,
            email: user.email,
            phoneNumber: user.phoneNumber,
            role: user.role,
            profile: user.profile
        };

        return res.status(200).json({
            message: "Login successful",
            success: true,
            user: userResponse
        });
    } catch (error) {
        console.error('Login error:', error);
        return res.status(500).json({
            message: "Something went wrong during login.",
            success: false
        });
    }
}

export const logout = async (req, res) => {
    try {
        res.cookie('token', '', {
            httpOnly: true,
            expires: new Date(0),
            secure: process.env.NODE_ENV === 'production',
            sameSite: 'strict'
        });

        return res.status(200).json({
            message: "Logged out successfully",
            success: true
        });
    } catch (error) {
        console.error('Logout error:', error);
        return res.status(500).json({
            message: "Something went wrong during logout.",
            success: false
        });
    }
}

export const updateProfile = async (req, res) => {
    try {
        const { bio, skills, resume, resumeOriginalName } = req.body;
        const userId = req.id;

        // Validate user exists
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                message: "User not found",
                success: false
            });
        }

        // Update profile data
        const updateData = {};
        
        if (bio !== undefined) {
            updateData['profile.bio'] = sanitizeInput(bio);
        }
        
        if (skills !== undefined) {
            let parsedSkills = [];
        if (Array.isArray(skills)) {
            parsedSkills = skills;
        } else if (typeof skills === "string") {
            parsedSkills = skills.split(",").map(skill => skill.trim());
        }
        updateData['profile.skills'] = parsedSkills.map(skill => sanitizeInput(skill));
        }


        // Handle resume upload if provided
        if (req.file) {
            const fileUri = getDataUri(req.file);
            const cloudResponse = await cloudinary.uploader.upload(fileUri.content, {
                folder: 'hirehub-resumes',
                resource_type: 'raw'
            });
            
            updateData['profile.resume'] = cloudResponse.secure_url;
            updateData['profile.resumeOriginalName'] = req.file.originalname;
        }

        // Update user profile
        const updatedUser = await User.findByIdAndUpdate(
            userId,
            updateData,
            { new: true, runValidators: true }
        );

        return res.status(200).json({
            message: "Profile updated successfully",
            success: true,
            user: updatedUser
        });
    } catch (error) {
        console.error('Profile update error:', error);
        return res.status(500).json({
            message: "Something went wrong while updating profile.",
            success: false
        });
    }
}

// Get current user
export const getCurrentUser = async (req, res) => {
    try {
        const userId = req.id;
        
        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                message: "User not found",
                success: false
            });
        }

        return res.status(200).json({
            message: "User fetched successfully",
            success: true,
            user
        });
    } catch (error) {
        console.error('Get current user error:', error);
        return res.status(500).json({
            message: "Something went wrong while fetching user.",
            success: false
        });
    }
}