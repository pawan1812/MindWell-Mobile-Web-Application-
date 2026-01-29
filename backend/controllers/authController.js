/**
 * ===========================================
 * AUTHENTICATION CONTROLLER
 * ===========================================
 * Handles user registration, login, and profile management
 */

const User = require('../models/User');
const { createTokenResponse } = require('../utils/generateToken');
const { successResponse, errorResponse } = require('../utils/apiResponse');
const { validatePassword, isValidEmail } = require('../utils/validation');

/**
 * @desc    Register a new user
 * @route   POST /api/auth/register
 * @access  Public
 */
const register = async (req, res) => {
    try {
        const { name, email, password, phone, dateOfBirth, location } = req.body;

        // Validate required fields
        if (!name || !email || !password) {
            return errorResponse(res, 400, 'Please provide name, email, and password');
        }

        // Validate email format
        if (!isValidEmail(email)) {
            return errorResponse(res, 400, 'Please provide a valid email address');
        }

        // Validate password strength
        const passwordCheck = validatePassword(password);
        if (!passwordCheck.isValid) {
            return errorResponse(res, 400, passwordCheck.message);
        }

        // Check if user already exists
        const existingUser = await User.findOne({ email: email.toLowerCase() });
        if (existingUser) {
            return errorResponse(res, 400, 'An account with this email already exists');
        }

        // Create user
        const user = await User.create({
            name: name.trim(),
            email: email.toLowerCase().trim(),
            password,
            phone,
            dateOfBirth,
            location,
            role: 'user' // Default role
        });

        // Generate token and send response
        const tokenResponse = createTokenResponse(user);

        return res.status(201).json({
            ...tokenResponse,
            message: 'Registration successful! Welcome to Mental Health Support.'
        });
    } catch (error) {
        console.error('Registration error:', error);

        // Handle mongoose validation errors
        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map((err) => err.message);
            return errorResponse(res, 400, messages[0]);
        }

        return errorResponse(res, 500, 'Registration failed. Please try again.');
    }
};

/**
 * @desc    Login user
 * @route   POST /api/auth/login
 * @access  Public
 */
const login = async (req, res) => {
    try {
        const { email, password } = req.body;

        // Validate required fields
        if (!email || !password) {
            return errorResponse(res, 400, 'Please provide email and password');
        }

        // Find user by credentials
        const user = await User.findByCredentials(email.toLowerCase(), password);

        if (!user) {
            // Generic message for security (don't reveal if email exists)
            return errorResponse(res, 401, 'Invalid email or password');
        }

        // Update last login
        await user.updateLastLogin();

        // Generate token and send response
        const tokenResponse = createTokenResponse(user);

        return res.status(200).json({
            ...tokenResponse,
            message: 'Login successful!'
        });
    } catch (error) {
        console.error('Login error:', error);
        return errorResponse(res, 500, 'Login failed. Please try again.');
    }
};

/**
 * @desc    Get current user profile
 * @route   GET /api/auth/me
 * @access  Private
 */
const getMe = async (req, res) => {
    try {
        const user = await User.findById(req.user._id).select('-password');

        if (!user) {
            return errorResponse(res, 404, 'User not found');
        }

        return successResponse(res, 200, 'Profile retrieved successfully', {
            user: user.getPublicProfile()
        });
    } catch (error) {
        console.error('Get profile error:', error);
        return errorResponse(res, 500, 'Failed to retrieve profile');
    }
};

/**
 * @desc    Update user profile
 * @route   PUT /api/auth/me
 * @access  Private
 */
const updateProfile = async (req, res) => {
    try {
        const { name, preferences } = req.body;
        const updates = {};

        // Only allow certain fields to be updated
        if (name) updates.name = name.trim();
        if (req.body.phone !== undefined) updates.phone = req.body.phone;
        if (req.body.dateOfBirth !== undefined) updates.dateOfBirth = req.body.dateOfBirth;
        if (req.body.location !== undefined) updates.location = req.body.location;
        if (preferences) {
            updates.preferences = {
                ...req.user.preferences,
                ...preferences
            };
        }

        const user = await User.findByIdAndUpdate(
            req.user._id,
            updates,
            { new: true, runValidators: true }
        ).select('-password');

        return successResponse(res, 200, 'Profile updated successfully', {
            user: user.getPublicProfile()
        });
    } catch (error) {
        console.error('Update profile error:', error);

        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map((err) => err.message);
            return errorResponse(res, 400, messages[0]);
        }

        return errorResponse(res, 500, 'Failed to update profile');
    }
};

/**
 * @desc    Change password
 * @route   PUT /api/auth/password
 * @access  Private
 */
const changePassword = async (req, res) => {
    try {
        const { currentPassword, newPassword } = req.body;

        if (!currentPassword || !newPassword) {
            return errorResponse(res, 400, 'Please provide current and new password');
        }

        // Validate new password strength
        const passwordCheck = validatePassword(newPassword);
        if (!passwordCheck.isValid) {
            return errorResponse(res, 400, passwordCheck.message);
        }

        // Get user with password
        const user = await User.findById(req.user._id).select('+password');

        // Verify current password
        const isMatch = await user.matchPassword(currentPassword);
        if (!isMatch) {
            return errorResponse(res, 401, 'Current password is incorrect');
        }

        // Update password
        user.password = newPassword;
        await user.save();

        return successResponse(res, 200, 'Password changed successfully');
    } catch (error) {
        console.error('Change password error:', error);
        return errorResponse(res, 500, 'Failed to change password');
    }
};

/**
 * @desc    Logout user (client-side token removal)
 * @route   POST /api/auth/logout
 * @access  Private
 */
const logout = async (req, res) => {
    try {
        // Clear cookie if using cookie-based auth
        res.cookie('token', '', {
            expires: new Date(0),
            httpOnly: true
        });

        return successResponse(res, 200, 'Logged out successfully');
    } catch (error) {
        console.error('Logout error:', error);
        return errorResponse(res, 500, 'Logout failed');
    }
};

module.exports = {
    register,
    login,
    getMe,
    updateProfile,
    changePassword,
    logout
};
