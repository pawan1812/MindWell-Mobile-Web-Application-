/**
 * ===========================================
 * MEDITATION CONTROLLER
 * ===========================================
 * Handles meditation content retrieval for users
 */

const Meditation = require('../models/Meditation');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/apiResponse');
const { isValidObjectId } = require('../utils/validation');

/**
 * @desc    Get all active meditations
 * @route   GET /api/meditation
 * @access  Public (with optional auth for personalization)
 */
const getMeditations = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 20,
            category,
            difficulty,
            minDuration,
            maxDuration,
            search,
            featured,
            sort = '-createdAt'
        } = req.query;

        const pageNum = Math.max(1, parseInt(page, 10));
        const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10)));
        const skip = (pageNum - 1) * limitNum;

        // Build filters
        const filters = {
            category: category || null,
            difficulty: difficulty || null,
            minDuration: minDuration ? parseInt(minDuration, 10) : null,
            maxDuration: maxDuration ? parseInt(maxDuration, 10) : null,
            search: search || null,
            featured: featured === 'true' ? true : (featured === 'false' ? false : null),
            limit: limitNum,
            skip,
            sort
        };

        const meditations = await Meditation.getActive(filters);

        // Get total count for pagination
        const query = { isActive: true };
        if (category) query.category = category;
        if (difficulty) query.difficulty = difficulty;
        const total = await Meditation.countDocuments(query);

        return paginatedResponse(res, 200, 'Meditations retrieved successfully', meditations, {
            currentPage: pageNum,
            totalPages: Math.ceil(total / limitNum),
            totalItems: total,
            itemsPerPage: limitNum
        });
    } catch (error) {
        console.error('Get meditations error:', error);
        return errorResponse(res, 500, 'Failed to retrieve meditations');
    }
};

/**
 * @desc    Get featured meditations
 * @route   GET /api/meditation/featured
 * @access  Public
 */
const getFeaturedMeditations = async (req, res) => {
    try {
        const { limit = 5 } = req.query;
        const limitNum = Math.min(10, Math.max(1, parseInt(limit, 10)));

        const meditations = await Meditation.getFeatured(limitNum);

        return successResponse(res, 200, 'Featured meditations retrieved successfully', {
            meditations
        });
    } catch (error) {
        console.error('Get featured meditations error:', error);
        return errorResponse(res, 500, 'Failed to retrieve featured meditations');
    }
};

/**
 * @desc    Get meditations by category
 * @route   GET /api/meditation/category/:category
 * @access  Public
 */
const getMeditationsByCategory = async (req, res) => {
    try {
        const { category } = req.params;

        const validCategories = [
            'breathing',
            'mindfulness',
            'sleep',
            'focus',
            'stress-relief',
            'anxiety',
            'morning',
            'evening',
            'quick-break',
            'body-scan',
            'gratitude',
            'self-compassion'
        ];

        if (!validCategories.includes(category)) {
            return errorResponse(res, 400, 'Invalid category');
        }

        const meditations = await Meditation.getByCategory(category);

        return successResponse(res, 200, `${category} meditations retrieved successfully`, {
            category,
            meditations
        });
    } catch (error) {
        console.error('Get meditations by category error:', error);
        return errorResponse(res, 500, 'Failed to retrieve meditations');
    }
};

/**
 * @desc    Get single meditation by ID
 * @route   GET /api/meditation/:id
 * @access  Public
 */
const getMeditationById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidObjectId(id)) {
            return errorResponse(res, 400, 'Invalid meditation ID');
        }

        const meditation = await Meditation.findOne({
            _id: id,
            isActive: true
        }).populate('createdBy', 'name');

        if (!meditation) {
            return errorResponse(res, 404, 'Meditation not found');
        }

        // Increment view count
        await Meditation.incrementViews(id);

        return successResponse(res, 200, 'Meditation retrieved successfully', {
            meditation
        });
    } catch (error) {
        console.error('Get meditation error:', error);
        return errorResponse(res, 500, 'Failed to retrieve meditation');
    }
};

/**
 * @desc    Mark meditation as completed
 * @route   POST /api/meditation/:id/complete
 * @access  Private
 */
const completeMeditation = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidObjectId(id)) {
            return errorResponse(res, 400, 'Invalid meditation ID');
        }

        const meditation = await Meditation.findById(id);

        if (!meditation) {
            return errorResponse(res, 404, 'Meditation not found');
        }

        // Increment completion count
        await Meditation.incrementCompletions(id);

        return successResponse(res, 200, 'Meditation completed! Great job on your mindfulness practice.', {
            meditationId: id,
            title: meditation.title
        });
    } catch (error) {
        console.error('Complete meditation error:', error);
        return errorResponse(res, 500, 'Failed to mark meditation as complete');
    }
};

/**
 * @desc    Rate a meditation
 * @route   POST /api/meditation/:id/rate
 * @access  Private
 */
const rateMeditation = async (req, res) => {
    try {
        const { id } = req.params;
        const { rating } = req.body;

        if (!isValidObjectId(id)) {
            return errorResponse(res, 400, 'Invalid meditation ID');
        }

        if (!rating || rating < 1 || rating > 5) {
            return errorResponse(res, 400, 'Rating must be between 1 and 5');
        }

        const meditation = await Meditation.updateRating(id, parseInt(rating, 10));

        if (!meditation) {
            return errorResponse(res, 404, 'Meditation not found');
        }

        return successResponse(res, 200, 'Thank you for your rating!', {
            meditationId: id,
            newAverageRating: meditation.averageRating,
            totalRatings: meditation.totalRatings
        });
    } catch (error) {
        console.error('Rate meditation error:', error);
        return errorResponse(res, 500, 'Failed to submit rating');
    }
};

/**
 * @desc    Get all available categories
 * @route   GET /api/meditation/categories
 * @access  Public
 */
const getCategories = async (req, res) => {
    try {
        const categories = [
            { id: 'breathing', name: 'Breathing Exercises', icon: '💨' },
            { id: 'mindfulness', name: 'Mindfulness', icon: '🧘' },
            { id: 'sleep', name: 'Sleep & Relaxation', icon: '😴' },
            { id: 'focus', name: 'Focus & Concentration', icon: '🎯' },
            { id: 'stress-relief', name: 'Stress Relief', icon: '🌊' },
            { id: 'anxiety', name: 'Anxiety Relief', icon: '🌿' },
            { id: 'morning', name: 'Morning Routines', icon: '🌅' },
            { id: 'evening', name: 'Evening Wind Down', icon: '🌙' },
            { id: 'quick-break', name: 'Quick Breaks', icon: '⚡' },
            { id: 'body-scan', name: 'Body Scan', icon: '👁️' },
            { id: 'gratitude', name: 'Gratitude', icon: '🙏' },
            { id: 'self-compassion', name: 'Self-Compassion', icon: '❤️' }
        ];

        // Get count of meditations per category
        const categoryCounts = await Meditation.aggregate([
            { $match: { isActive: true } },
            { $group: { _id: '$category', count: { $sum: 1 } } }
        ]);

        const countMap = categoryCounts.reduce((acc, item) => {
            acc[item._id] = item.count;
            return acc;
        }, {});

        const categoriesWithCounts = categories.map((cat) => ({
            ...cat,
            count: countMap[cat.id] || 0
        }));

        return successResponse(res, 200, 'Categories retrieved successfully', {
            categories: categoriesWithCounts
        });
    } catch (error) {
        console.error('Get categories error:', error);
        return errorResponse(res, 500, 'Failed to retrieve categories');
    }
};

module.exports = {
    getMeditations,
    getFeaturedMeditations,
    getMeditationsByCategory,
    getMeditationById,
    completeMeditation,
    rateMeditation,
    getCategories
};
