/**
 * ===========================================
 * STRESS TRACKING ROUTES
 * ===========================================
 * Routes for stress log management and analytics
 */

const express = require('express');
const router = express.Router();

// Controllers
const {
    createStressLog,
    getMyStressLogs,
    getStressLogById,
    updateStressLog,
    deleteStressLog,
    getStressStats,
    getStressTrends
} = require('../controllers/stressController');

// Middleware
const { protect } = require('../middleware/authMiddleware');
const { stressLogLimiter } = require('../middleware/rateLimiter');
const { asyncHandler } = require('../middleware/errorHandler');

// All routes require authentication
router.use(protect);

/**
 * @route   POST /api/stress
 * @desc    Create a new stress log entry
 * @access  Private
 * @body    { stressLevel (1-10), mood, note?, triggers?, activities?, sleepQuality?, energyLevel? }
 */
router.post('/', stressLogLimiter, asyncHandler(createStressLog));

/**
 * @route   GET /api/stress/my
 * @desc    Get current user's stress logs
 * @access  Private
 * @query   page, limit, startDate, endDate, sort
 */
router.get('/my', asyncHandler(getMyStressLogs));

/**
 * @route   GET /api/stress/stats
 * @desc    Get stress statistics for current user
 * @access  Private
 * @query   days (default: 30)
 */
router.get('/stats', asyncHandler(getStressStats));

/**
 * @route   GET /api/stress/trends
 * @desc    Get stress trends for current user
 * @access  Private
 * @query   days (default: 30)
 */
router.get('/trends', asyncHandler(getStressTrends));

/**
 * @route   GET /api/stress/:id
 * @desc    Get a specific stress log by ID
 * @access  Private (Owner only)
 */
router.get('/:id', asyncHandler(getStressLogById));

/**
 * @route   PUT /api/stress/:id
 * @desc    Update a stress log
 * @access  Private (Owner only)
 * @body    { stressLevel?, mood?, note?, triggers?, activities?, sleepQuality?, energyLevel? }
 */
router.put('/:id', asyncHandler(updateStressLog));

/**
 * @route   DELETE /api/stress/:id
 * @desc    Delete a stress log
 * @access  Private (Owner only)
 */
router.delete('/:id', asyncHandler(deleteStressLog));

module.exports = router;
