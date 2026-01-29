/**
 * ===========================================
 * ADMIN CONTROLLER
 * ===========================================
 * Administrative features for user management,
 * content moderation, and analytics
 */

const User = require('../models/User');
const StressLog = require('../models/StressLog');
const Meditation = require('../models/Meditation');
const { successResponse, errorResponse, paginatedResponse } = require('../utils/apiResponse');
const { isValidObjectId, isValidUrl } = require('../utils/validation');

// =============================================
// USER MANAGEMENT
// =============================================

/**
 * @desc    Get all users
 * @route   GET /api/admin/users
 * @access  Admin
 */
const getAllUsers = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 20,
            role,
            isActive,
            search,
            sort = '-createdAt'
        } = req.query;

        const pageNum = Math.max(1, parseInt(page, 10));
        const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
        const skip = (pageNum - 1) * limitNum;

        // Build query
        const query = {};
        if (role) query.role = role;
        if (isActive !== undefined) query.isActive = isActive === 'true';
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        const users = await User.find(query)
            .select('-password')
            .sort(sort)
            .skip(skip)
            .limit(limitNum)
            .lean();

        const total = await User.countDocuments(query);

        return paginatedResponse(res, 200, 'Users retrieved successfully', users, {
            currentPage: pageNum,
            totalPages: Math.ceil(total / limitNum),
            totalItems: total,
            itemsPerPage: limitNum
        });
    } catch (error) {
        console.error('Get users error:', error);
        return errorResponse(res, 500, 'Failed to retrieve users');
    }
};

/**
 * @desc    Get user by ID
 * @route   GET /api/admin/users/:id
 * @access  Admin
 */
const getUserById = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidObjectId(id)) {
            return errorResponse(res, 400, 'Invalid user ID');
        }

        const user = await User.findById(id).select('-password');

        if (!user) {
            return errorResponse(res, 404, 'User not found');
        }

        // Get user's stress log count
        const stressLogCount = await StressLog.countDocuments({ userId: id });

        return successResponse(res, 200, 'User retrieved successfully', {
            user,
            stats: {
                stressLogCount
            }
        });
    } catch (error) {
        console.error('Get user error:', error);
        return errorResponse(res, 500, 'Failed to retrieve user');
    }
};

/**
 * @desc    Update user (admin)
 * @route   PUT /api/admin/users/:id
 * @access  Admin
 */
const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, role, isActive } = req.body;

        if (!isValidObjectId(id)) {
            return errorResponse(res, 400, 'Invalid user ID');
        }

        // Prevent admin from modifying their own role
        if (req.user._id.toString() === id && role && role !== 'admin') {
            return errorResponse(res, 400, 'Cannot change your own admin role');
        }

        const updates = {};
        if (name) updates.name = name.trim();
        if (role) updates.role = role;
        if (isActive !== undefined) updates.isActive = isActive;

        const user = await User.findByIdAndUpdate(id, updates, {
            new: true,
            runValidators: true
        }).select('-password');

        if (!user) {
            return errorResponse(res, 404, 'User not found');
        }

        return successResponse(res, 200, 'User updated successfully', { user });
    } catch (error) {
        console.error('Update user error:', error);
        return errorResponse(res, 500, 'Failed to update user');
    }
};

/**
 * @desc    Delete user
 * @route   DELETE /api/admin/users/:id
 * @access  Admin
 */
const deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidObjectId(id)) {
            return errorResponse(res, 400, 'Invalid user ID');
        }

        // Prevent admin from deleting themselves
        if (req.user._id.toString() === id) {
            return errorResponse(res, 400, 'Cannot delete your own account');
        }

        const user = await User.findById(id);

        if (!user) {
            return errorResponse(res, 404, 'User not found');
        }

        // Delete user's stress logs
        await StressLog.deleteMany({ userId: id });

        // Delete user
        await User.findByIdAndDelete(id);

        return successResponse(res, 200, 'User and associated data deleted successfully');
    } catch (error) {
        console.error('Delete user error:', error);
        return errorResponse(res, 500, 'Failed to delete user');
    }
};

/**
 * @desc    Block/Unblock user
 * @route   PUT /api/admin/users/:id/toggle-active
 * @access  Admin
 */
const toggleUserActive = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidObjectId(id)) {
            return errorResponse(res, 400, 'Invalid user ID');
        }

        if (req.user._id.toString() === id) {
            return errorResponse(res, 400, 'Cannot block your own account');
        }

        const user = await User.findById(id);

        if (!user) {
            return errorResponse(res, 404, 'User not found');
        }

        user.isActive = !user.isActive;
        await user.save();

        const status = user.isActive ? 'activated' : 'blocked';
        return successResponse(res, 200, `User ${status} successfully`, {
            user: user.getPublicProfile()
        });
    } catch (error) {
        console.error('Toggle user active error:', error);
        return errorResponse(res, 500, 'Failed to update user status');
    }
};

// =============================================
// STRESS LOG MANAGEMENT
// =============================================

/**
 * @desc    Get all stress logs
 * @route   GET /api/admin/stress-logs
 * @access  Admin
 */
const getAllStressLogs = async (req, res) => {
    try {
        const {
            page = 1,
            limit = 50,
            userId,
            minStress,
            maxStress,
            mood,
            startDate,
            endDate,
            sort = '-date'
        } = req.query;

        const pageNum = Math.max(1, parseInt(page, 10));
        const limitNum = Math.min(100, Math.max(1, parseInt(limit, 10)));
        const skip = (pageNum - 1) * limitNum;

        // Build query
        const query = {};
        if (userId) query.userId = userId;
        if (mood) query.mood = mood;
        if (minStress || maxStress) {
            query.stressLevel = {};
            if (minStress) query.stressLevel.$gte = parseInt(minStress, 10);
            if (maxStress) query.stressLevel.$lte = parseInt(maxStress, 10);
        }
        if (startDate || endDate) {
            query.date = {};
            if (startDate) query.date.$gte = new Date(startDate);
            if (endDate) query.date.$lte = new Date(endDate);
        }

        const logs = await StressLog.find(query)
            .populate('userId', 'name email')
            .sort(sort)
            .skip(skip)
            .limit(limitNum)
            .lean();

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
 * @desc    Get stress analytics
 * @route   GET /api/admin/analytics/stress
 * @access  Admin
 */
const getStressAnalytics = async (req, res) => {
    try {
        const { days = 30 } = req.query;
        const daysNum = Math.min(365, Math.max(1, parseInt(days, 10)));
        const startDate = new Date();
        startDate.setDate(startDate.getDate() - daysNum);

        // Overall statistics
        const overallStats = await StressLog.aggregate([
            { $match: { date: { $gte: startDate } } },
            {
                $group: {
                    _id: null,
                    averageStress: { $avg: '$stressLevel' },
                    totalEntries: { $sum: 1 },
                    highStressCount: {
                        $sum: { $cond: [{ $gte: ['$stressLevel', 7] }, 1, 0] }
                    }
                }
            }
        ]);

        // Mood distribution
        const moodDistribution = await StressLog.aggregate([
            { $match: { date: { $gte: startDate } } },
            {
                $group: {
                    _id: '$mood',
                    count: { $sum: 1 }
                }
            },
            { $sort: { count: -1 } }
        ]);

        // Daily trend
        const dailyTrend = await StressLog.aggregate([
            { $match: { date: { $gte: startDate } } },
            {
                $group: {
                    _id: {
                        $dateToString: { format: '%Y-%m-%d', date: '$date' }
                    },
                    averageStress: { $avg: '$stressLevel' },
                    entries: { $sum: 1 }
                }
            },
            { $sort: { _id: 1 } }
        ]);

        // Users with high stress (needing attention)
        const highStressUsers = await StressLog.aggregate([
            {
                $match: {
                    date: { $gte: startDate },
                    stressLevel: { $gte: 7 }
                }
            },
            {
                $group: {
                    _id: '$userId',
                    highStressCount: { $sum: 1 },
                    averageStress: { $avg: '$stressLevel' }
                }
            },
            { $sort: { highStressCount: -1 } },
            { $limit: 10 },
            {
                $lookup: {
                    from: 'users',
                    localField: '_id',
                    foreignField: '_id',
                    as: 'user'
                }
            },
            { $unwind: '$user' },
            {
                $project: {
                    userId: '$_id',
                    userName: '$user.name',
                    email: '$user.email',
                    highStressCount: 1,
                    averageStress: { $round: ['$averageStress', 1] }
                }
            }
        ]);

        return successResponse(res, 200, 'Stress analytics retrieved successfully', {
            period: `Last ${daysNum} days`,
            overall: overallStats[0] || {
                averageStress: 0,
                totalEntries: 0,
                highStressCount: 0
            },
            moodDistribution,
            dailyTrend,
            highStressUsers
        });
    } catch (error) {
        console.error('Get stress analytics error:', error);
        return errorResponse(res, 500, 'Failed to retrieve analytics');
    }
};

// =============================================
// MEDITATION MANAGEMENT
// =============================================

/**
 * @desc    Create meditation
 * @route   POST /api/admin/meditation
 * @access  Admin
 */
const createMeditation = async (req, res) => {
    try {
        const {
            title,
            description,
            duration,
            audioUrl,
            thumbnailUrl,
            category,
            difficulty,
            tags,
            instructor,
            isFeatured
        } = req.body;

        // Validate required fields
        if (!title || !description || !duration || !audioUrl || !category) {
            return errorResponse(
                res,
                400,
                'Please provide title, description, duration, audioUrl, and category'
            );
        }

        const meditation = await Meditation.create({
            title: title.trim(),
            description: description.trim(),
            duration: parseInt(duration, 10),
            audioUrl: audioUrl.trim(),
            thumbnailUrl: thumbnailUrl || null,
            category,
            difficulty: difficulty || 'beginner',
            tags: tags || [],
            instructor: instructor || { name: 'Mental Health Support Team' },
            isFeatured: isFeatured || false,
            createdBy: req.user._id
        });

        return successResponse(res, 201, 'Meditation created successfully', {
            meditation
        });
    } catch (error) {
        console.error('Create meditation error:', error);

        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map((err) => err.message);
            return errorResponse(res, 400, messages[0]);
        }

        return errorResponse(res, 500, 'Failed to create meditation');
    }
};

/**
 * @desc    Update meditation
 * @route   PUT /api/admin/meditation/:id
 * @access  Admin
 */
const updateMeditation = async (req, res) => {
    try {
        const { id } = req.params;
        const updates = req.body;

        if (!isValidObjectId(id)) {
            return errorResponse(res, 400, 'Invalid meditation ID');
        }

        // Remove fields that shouldn't be updated
        delete updates._id;
        delete updates.createdBy;
        delete updates.viewCount;
        delete updates.completionCount;

        const meditation = await Meditation.findByIdAndUpdate(id, updates, {
            new: true,
            runValidators: true
        });

        if (!meditation) {
            return errorResponse(res, 404, 'Meditation not found');
        }

        return successResponse(res, 200, 'Meditation updated successfully', {
            meditation
        });
    } catch (error) {
        console.error('Update meditation error:', error);

        if (error.name === 'ValidationError') {
            const messages = Object.values(error.errors).map((err) => err.message);
            return errorResponse(res, 400, messages[0]);
        }

        return errorResponse(res, 500, 'Failed to update meditation');
    }
};

/**
 * @desc    Delete meditation
 * @route   DELETE /api/admin/meditation/:id
 * @access  Admin
 */
const deleteMeditation = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidObjectId(id)) {
            return errorResponse(res, 400, 'Invalid meditation ID');
        }

        const meditation = await Meditation.findByIdAndDelete(id);

        if (!meditation) {
            return errorResponse(res, 404, 'Meditation not found');
        }

        return successResponse(res, 200, 'Meditation deleted successfully');
    } catch (error) {
        console.error('Delete meditation error:', error);
        return errorResponse(res, 500, 'Failed to delete meditation');
    }
};

/**
 * @desc    Toggle meditation featured status
 * @route   PUT /api/admin/meditation/:id/toggle-featured
 * @access  Admin
 */
const toggleMeditationFeatured = async (req, res) => {
    try {
        const { id } = req.params;

        if (!isValidObjectId(id)) {
            return errorResponse(res, 400, 'Invalid meditation ID');
        }

        const meditation = await Meditation.findById(id);

        if (!meditation) {
            return errorResponse(res, 404, 'Meditation not found');
        }

        meditation.isFeatured = !meditation.isFeatured;
        await meditation.save();

        const status = meditation.isFeatured ? 'featured' : 'unfeatured';
        return successResponse(res, 200, `Meditation ${status} successfully`, {
            meditation
        });
    } catch (error) {
        console.error('Toggle featured error:', error);
        return errorResponse(res, 500, 'Failed to update meditation');
    }
};

// =============================================
// DASHBOARD & PLATFORM MONITORING
// =============================================

/**
 * @desc    Get admin dashboard data
 * @route   GET /api/admin/dashboard
 * @access  Admin
 */
const getDashboard = async (req, res) => {
    try {
        // User statistics
        const totalUsers = await User.countDocuments({ role: 'user' });
        const activeUsers = await User.countDocuments({ role: 'user', isActive: true });
        const newUsersToday = await User.countDocuments({
            role: 'user',
            createdAt: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) }
        });

        // Stress log statistics
        const totalStressLogs = await StressLog.countDocuments();
        const logsToday = await StressLog.countDocuments({
            date: { $gte: new Date(new Date().setHours(0, 0, 0, 0)) }
        });

        // Meditation statistics
        const totalMeditations = await Meditation.countDocuments();
        const activeMeditations = await Meditation.countDocuments({ isActive: true });

        // Recent activity
        const recentUsers = await User.find({ role: 'user' })
            .select('name email createdAt')
            .sort('-createdAt')
            .limit(5)
            .lean();

        const recentStressLogs = await StressLog.find()
            .populate('userId', 'name')
            .sort('-createdAt')
            .limit(5)
            .lean();

        return successResponse(res, 200, 'Dashboard data retrieved successfully', {
            users: {
                total: totalUsers,
                active: activeUsers,
                newToday: newUsersToday
            },
            stressLogs: {
                total: totalStressLogs,
                today: logsToday
            },
            meditations: {
                total: totalMeditations,
                active: activeMeditations
            },
            recentActivity: {
                users: recentUsers,
                stressLogs: recentStressLogs
            }
        });
    } catch (error) {
        console.error('Get dashboard error:', error);
        return errorResponse(res, 500, 'Failed to retrieve dashboard data');
    }
};

module.exports = {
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
};
