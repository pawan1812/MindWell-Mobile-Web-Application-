/**
 * ===========================================
 * AUTHENTICATION ROUTES
 * ===========================================
 * Routes for user registration, login, and profile management
 */

const express = require('express');
const router = express.Router();

// Controllers
const {
    register,
    login,
    getMe,
    updateProfile,
    changePassword,
    logout
} = require('../controllers/authController');

// Middleware
const { protect } = require('../middleware/authMiddleware');
const { authLimiter } = require('../middleware/rateLimiter');
const { asyncHandler } = require('../middleware/errorHandler');

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 * @body    { name, email, password }
 */
router.post('/register', authLimiter, asyncHandler(register));

/**
 * @route   POST /api/auth/login
 * @desc    Authenticate user and get token
 * @access  Public
 * @body    { email, password }
 */
router.post('/login', authLimiter, asyncHandler(login));

/**
 * @route   GET /api/auth/me
 * @desc    Get current user profile
 * @access  Private
 * @headers Authorization: Bearer <token>
 */
router.get('/me', protect, asyncHandler(getMe));

/**
 * @route   PUT /api/auth/me
 * @desc    Update current user profile
 * @access  Private
 * @body    { name?, preferences? }
 */
router.put('/me', protect, asyncHandler(updateProfile));

/**
 * @route   PUT /api/auth/password
 * @desc    Change password
 * @access  Private
 * @body    { currentPassword, newPassword }
 */
router.put('/password', protect, asyncHandler(changePassword));

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user
 * @access  Private
 */
router.post('/logout', protect, asyncHandler(logout));

module.exports = router;
