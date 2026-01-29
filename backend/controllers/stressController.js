/**
 * ===========================================
 * STRESS TRACKING CONTROLLER
 * ===========================================
 * Handles stress log creation, retrieval, and analytics
 */

const StressLog = require('../models/StressLog');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/apiResponse');
const { isValidStressLevel, isValidObjectId } = require('../utils/validation');

/**
 * @desc    Create a new stress log entry
 * @route   POST /api/stress
 * @access  Private
 */
const createStressLog = async (req, res) => {
    try {
        const {
            stressLevel,
            mood,
            note,
            triggers,
            activities,
            sleepQuality,
            energyLevel
        } = req.body;

        // Validate required fields
        if (stressLevel === undefined || !mood) {
            return errorResponse(res, 400, 'Please provide stress level and mood');
        }

        // Validate stress level
        if (!isValidStressLevel(stressLevel)) {
            return errorResponse(res, 400, 'Stress level must be between 1 and 10');
        }

        // Create stress log
        const stressLog = await StressLog.create({
            userId: req.user._id,
            stressLevel: parseInt(stressLevel, 10),
            mood,
            note: note || '',
            triggers: triggers || [],
            activities: activities || [],
            sleepQuality: sleepQuality || null,
            energyLevel: energyLevel || null,
            date: new Date()
        });

        return successResponse(res, 201, 'Stress log created successfully', {
            stressLog: {
                id: stressLog._id,
                stressLevel: stressLog.stressLevel,
                mood: stressLog.mood,
                note: stressLog.note,
                triggers: stressLog.triggers,
                activities: stressLog.activities,
                sleepQuality: stressLog.sleepQuality,
                energyLevel: stressLog.energyLevel,
                stressCategory: stressLog.stressCategory,
                date: stressLog.date,
                formattedDate: stressLog.formattedDate
            }
        });
    } catch (error) {
        console.error('Create stress log error:', error);

        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map((err) => err.message);
            return errorResponse(res, 400, messages[0]);
        }

        return errorResponse(res, 500, 'Failed to create stress log');
    }
};

/**
 * @desc    Get current user's stress logs
 * @route   GET /api/stress/my
 * @access  Private
 */
const getMyStressLogs = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 30,
            startDate,
            endDate,
            sort = '-date'
        } = req.query;

        const pageNum = Math.max(1, parseInt(page, 10));
        const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
        const skip = (pageNum - 1) * limitNum;

        // Get logs with pagination
        const logs = await StressLog.getByUser(req.user._id, {
            limit: limitNum,
            skip,
            startDate,
            endDate,
            sort
        });

        // Get total count for pagination
        const query = { userId: req.user._id };
        if (startDate || endDate) {
            query.date = {};
            if (startDate) query.date.$gte = new Date(startDate);
            if (endDate) query.date.$lte = new Date(endDate);
        }
        const total = await StressLog.countDocuments(query);

        return paginatedResponse(res, 200, 'Stress logs retrieved successfully', logs, {
            currentPage: pageNum,
            totalPages: Math.ceil(total / limitNum),
            totalItems: total,
            itemsPerPage: limitNum
        });
    } catch (error) {
        console.error('Get stress logs error:', error);
        return errorResponse(res, 500, 'Failed to retrieve stress logs');
    }
};

/**
 * @desc    Get a single stress log by ID
 * @route   GET /api/stress/:id
 * @access  Private (Owner only)
 */
const getStressLogById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidObjectId(id)) {
            return errorResponse(res, 400, 'Invalid stress log ID');
        }

        const stressLog = await StressLog.findOne({
            _id: id,
            userId: req.user._id
        });

        if (!stressLog) {
            return errorResponse(res, 404, 'Stress log not found');
        }

        return successResponse(res, 200, 'Stress log retrieved successfully', {
            stressLog
        });
    } catch (error) {
        console.error('Get stress log error:', error);
        return errorResponse(res, 500, 'Failed to retrieve stress log');
    }
};

/**
 * @desc    Update a stress log
 * @route   PUT /api/stress/:id
 * @access  Private (Owner only)
 */
const updateStressLog = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            stressLevel,
            mood,
            note,
            triggers,
            activities,
            sleepQuality,
            energyLevel
        } = req.body;

        if (!isValidObjectId(id)) {
            return errorResponse(res, 400, 'Invalid stress log ID');
        }

        // Find the log and verify ownership
        const stressLog = await StressLog.findOne({
            _id: id,
            userId: req.user._id
        });

        if (!stressLog) {
            return errorResponse(res, 404, 'Stress log not found');
        }

        // Update fields
        if (stressLevel !== undefined) {
            if (!isValidStressLevel(stressLevel)) {
                return errorResponse(res, 400, 'Stress level must be between 1 and 10');
            }
            stressLog.stressLevel = parseInt(stressLevel, 10);
        }
        if (mood) stressLog.mood = mood;
        if (note !== undefined) stressLog.note = note;
        if (triggers) stressLog.triggers = triggers;
        if (activities) stressLog.activities = activities;
        if (sleepQuality !== undefined) stressLog.sleepQuality = sleepQuality;
        if (energyLevel !== undefined) stressLog.energyLevel = energyLevel;

        await stressLog.save();

        return successResponse(res, 200, 'Stress log updated successfully', {
            stressLog
        });
    } catch (error) {
        console.error('Update stress log error:', error);

        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map((err) => err.message);
            return errorResponse(res, 400, messages[0]);
        }

        return errorResponse(res, 500, 'Failed to update stress log');
    }
};

/**
 * @desc    Delete a stress log
 * @route   DELETE /api/stress/:id
 * @access  Private (Owner only)
 */
const deleteStressLog = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidObjectId(id)) {
            return errorResponse(res, 400, 'Invalid stress log ID');
        }

        const stressLog = await StressLog.findOneAndDelete({
            _id: id,
            userId: req.user._id
        });

        if (!stressLog) {
            return errorResponse(res, 404, 'Stress log not found');
        }

        return successResponse(res, 200, 'Stress log deleted successfully');
    } catch (error) {
        console.error('Delete stress log error:', error);
        return errorResponse(res, 500, 'Failed to delete stress log');
    }
};

/**
 * @desc    Get stress statistics for current user
 * @route   GET /api/stress/stats
 * @access  Private
 */
const getStressStats = async (req, res) => {
    try {
        const { days = 30 } = req.query;
        const daysNum = Math.min(365, Math.max(1, parseInt(days, 10)));

        const stats = await StressLog.getStatistics(req.user._id, daysNum);

        return successResponse(res, 200, 'Stress statistics retrieved successfully', {
            period: `Last ${daysNum} days`,
            statistics: stats
        });
    } catch (error) {
        console.error('Get stress stats error:', error);
        return errorResponse(res, 500, 'Failed to retrieve statistics');
    }
};

/**
 * @desc    Get stress trends for current user
 * @route   GET /api/stress/trends
 * @access  Private
 */
const getStressTrends = async (req, res) => {
    try {
        const { days = 30 } = req.query;
        const daysNum = Math.min(365, Math.max(1, parseInt(days, 10)));

        const trends = await StressLog.getTrends(req.user._id, daysNum);

        return successResponse(res, 200, 'Stress trends retrieved successfully', {
            period: `Last ${daysNum} days`,
            trends
        });
    } catch (error) {
        console.error('Get stress trends error:', error);
        return errorResponse(res, 500, 'Failed to retrieve trends');
    }
};

module.exports = {
    createStressLog,
    getMyStressLogs,
    getStressLogById,
    updateStressLog,
    deleteStressLog,
    getStressStats,
    getStressTrends
};
