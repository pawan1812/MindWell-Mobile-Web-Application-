/**
 * ===========================================
 * RESOURCES ROUTES
 * ===========================================
 * Routes for emergency and professional help resources
 */

const express = require('express');
const router = express.Router();

// Controllers
const {
    getEmergencyResources,
    getProfessionalResources,
    getSelfCareTips
} = require('../controllers/resourcesController');

// Middleware
const { asyncHandler } = require('../middleware/errorHandler');

/**
 * @route   GET /api/resources/emergency
 * @desc    Get emergency and crisis resources
 * @access  Public
 */
router.get('/emergency', asyncHandler(getEmergencyResources));

/**
 * @route   GET /api/resources/professional
 * @desc    Get professional help resources
 * @access  Public
 */
router.get('/professional', asyncHandler(getProfessionalResources));

/**
 * @route   GET /api/resources/self-care
 * @desc    Get self-care tips
 * @access  Public
 */
router.get('/self-care', asyncHandler(getSelfCareTips));

module.exports = router;
