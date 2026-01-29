/**
 * ===========================================
 * MEDITATION ROUTES
 * ===========================================
 * Routes for meditation content retrieval
 */

const express = require('express');
const router = express.Router();

// Controllers
const {
    getMeditations,
    getFeaturedMeditations,
    getMeditationsByCategory,
    getMeditationById,
    completeMeditation,
    rateMeditation,
    getCategories
} = require('../controllers/meditationController');

// Middleware
const { protect, optionalAuth } = require('../middleware/authMiddleware');
const { asyncHandler } = require('../middleware/errorHandler');

/**
 * @route   GET /api/meditation
 * @desc    Get all active meditations with filters
 * @access  Public
 * @query   page, limit, category, difficulty, minDuration, maxDuration, search, featured, sort
 */
router.get('/', optionalAuth, asyncHandler(getMeditations));

/**
 * @route   GET /api/meditation/categories
 * @desc    Get all available meditation categories
 * @access  Public
 */
router.get('/categories', asyncHandler(getCategories));

/**
 * @route   GET /api/meditation/featured
 * @desc    Get featured meditations
 * @access  Public
 * @query   limit (default: 5)
 */
router.get('/featured', asyncHandler(getFeaturedMeditations));

/**
 * @route   GET /api/meditation/category/:category
 * @desc    Get meditations by category
 * @access  Public
 */
router.get('/category/:category', asyncHandler(getMeditationsByCategory));

/**
 * @route   GET /api/meditation/:id
 * @desc    Get a specific meditation by ID
 * @access  Public
 */
router.get('/:id', asyncHandler(getMeditationById));

/**
 * @route   POST /api/meditation/:id/complete
 * @desc    Mark meditation as completed
 * @access  Private
 */
router.post('/:id/complete', protect, asyncHandler(completeMeditation));

/**
 * @route   POST /api/meditation/:id/rate
 * @desc    Rate a meditation (1-5)
 * @access  Private
 * @body    { rating: 1-5 }
 */
router.post('/:id/rate', protect, asyncHandler(rateMeditation));

module.exports = router;
