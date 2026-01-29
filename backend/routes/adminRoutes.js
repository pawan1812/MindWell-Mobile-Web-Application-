/**
 * ===========================================
 * ADMIN ROUTES
 * ===========================================
 * Administrative routes for user management,
 * content moderation, and analytics
 */

const express = require('express');
const router = express.Router();

// Controllers
const {
    // User management
    getAllUsers,
    getUserById,
    updateUser,
    deleteUser,
    toggleUserActive,

    // Stress logs
    getAllStressLogs,
    getStressAnalytics,

    // Meditation management
    createMeditation,
    updateMeditation,
    deleteMeditation,
    toggleMeditationFeatured,

    // Dashboard
    getDashboard
} = require('../controllers/adminController');

// Middleware
const { protect } = require('../middleware/authMiddleware');
const { requireAdmin, adminAuditLog } = require('../middleware/adminMiddleware');
const { adminLimiter } = require('../middleware/rateLimiter');
const { asyncHandler } = require('../middleware/errorHandler');

// All routes require authentication and admin role
router.use(protect);
router.use(requireAdmin);
router.use(adminLimiter);

// =============================================
// DASHBOARD
// =============================================

/**
 * @route   GET /api/admin/dashboard
 * @desc    Get admin dashboard data
 * @access  Admin
 */
router.get('/dashboard', asyncHandler(getDashboard));

// =============================================
// USER MANAGEMENT
// =============================================

/**
 * @route   GET /api/admin/users
 * @desc    Get all users
 * @access  Admin
 * @query   page, limit, role, isActive, search, sort
 */
router.get('/users', asyncHandler(getAllUsers));

/**
 * @route   GET /api/admin/users/:id
 * @desc    Get user by ID
 * @access  Admin
 */
router.get('/users/:id', asyncHandler(getUserById));

/**
 * @route   PUT /api/admin/users/:id
 * @desc    Update user
 * @access  Admin
 * @body    { name?, role?, isActive? }
 */
router.put(
    '/users/:id',
    adminAuditLog('UPDATE_USER'),
    asyncHandler(updateUser)
);

/**
 * @route   DELETE /api/admin/users/:id
 * @desc    Delete user and associated data
 * @access  Admin
 */
router.delete(
    '/users/:id',
    adminAuditLog('DELETE_USER'),
    asyncHandler(deleteUser)
);

/**
 * @route   PUT /api/admin/users/:id/toggle-active
 * @desc    Block/Unblock user
 * @access  Admin
 */
router.put(
    '/users/:id/toggle-active',
    adminAuditLog('TOGGLE_USER_ACTIVE'),
    asyncHandler(toggleUserActive)
);

// =============================================
// STRESS LOG MANAGEMENT
// =============================================

/**
 * @route   GET /api/admin/stress-logs
 * @desc    Get all stress logs
 * @access  Admin
 * @query   page, limit, userId, minStress, maxStress, mood, startDate, endDate, sort
 */
router.get('/stress-logs', asyncHandler(getAllStressLogs));

/**
 * @route   GET /api/admin/analytics/stress
 * @desc    Get stress analytics
 * @access  Admin
 * @query   days (default: 30)
 */
router.get('/analytics/stress', asyncHandler(getStressAnalytics));

// =============================================
// MEDITATION MANAGEMENT
// =============================================

/**
 * @route   POST /api/admin/meditation
 * @desc    Create new meditation
 * @access  Admin
 * @body    { title, description, duration, audioUrl, category, difficulty?, tags?, instructor?, isFeatured? }
 */
router.post(
    '/meditation',
    adminAuditLog('CREATE_MEDITATION'),
    asyncHandler(createMeditation)
);

/**
 * @route   PUT /api/admin/meditation/:id
 * @desc    Update meditation
 * @access  Admin
 * @body    Meditation fields to update
 */
router.put(
    '/meditation/:id',
    adminAuditLog('UPDATE_MEDITATION'),
    asyncHandler(updateMeditation)
);

/**
 * @route   DELETE /api/admin/meditation/:id
 * @desc    Delete meditation
 * @access  Admin
 */
router.delete(
    '/meditation/:id',
    adminAuditLog('DELETE_MEDITATION'),
    asyncHandler(deleteMeditation)
);

/**
 * @route   PUT /api/admin/meditation/:id/toggle-featured
 * @desc    Toggle meditation featured status
 * @access  Admin
 */
router.put(
    '/meditation/:id/toggle-featured',
    adminAuditLog('TOGGLE_MEDITATION_FEATURED'),
    asyncHandler(toggleMeditationFeatured)
);

module.exports = router;
