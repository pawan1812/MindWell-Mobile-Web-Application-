/**
 * ===========================================
 * STRESS LOG MODEL
 * ===========================================
 * Tracks user stress levels, moods, and notes
 * Supports analytics and trend analysis
 */

const mongoose = require('mongoose');

const StressLogSchema = new mongoose.Schema({
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: [true, 'User ID is required'],
        index: true
    },
    stressLevel: {
        type: Number,
        required: [true, 'Stress level is required'],
        min: [1, 'Stress level must be at least 1'],
        max: [10, 'Stress level cannot exceed 10'],
        validate: {
            validator: Number.isInteger,
            message: 'Stress level must be a whole number'
        }
    },
    mood: {
        type: String,
        required: [true, 'Mood selection is required'],
        enum: {
            values: [
                'happy',
                'calm',
                'neutral',
                'anxious',
                'sad',
                'stressed',
                'angry',
                'hopeful',
                'tired',
                'energetic'
            ],
            message: 'Please select a valid mood'
        }
    },
    note: {
        type: String,
        maxlength: [500, 'Note cannot exceed 500 characters'],
        trim: true,
        default: ''
    },
    triggers: [{
        type: String,
        enum: [
            'work',
            'relationships',
            'health',
            'finances',
            'family',
            'social',
            'sleep',
            'exercise',
            'diet',
            'other'
        ]
    }],
    activities: [{
        type: String,
        enum: [
            'meditation',
            'exercise',
            'journaling',
            'breathing',
            'socializing',
            'rest',
            'hobby',
            'therapy',
            'other'
        ]
    }],
    sleepQuality: {
        type: Number,
        min: [1, 'Sleep quality must be at least 1'],
        max: [5, 'Sleep quality cannot exceed 5'],
        default: null
    },
    energyLevel: {
        type: Number,
        min: [1, 'Energy level must be at least 1'],
        max: [5, 'Energy level cannot exceed 5'],
        default: null
    },
    date: {
        type: Date,
        default: Date.now,
        index: true
    },
    isPrivate: {
        type: Boolean,
        default: true
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// ===========================================
// COMPOUND INDEXES
// ===========================================
// Optimal for user-specific date range queries
StressLogSchema.index({ userId: 1, date: -1 });
// For analytics: stress level distribution
StressLogSchema.index({ stressLevel: 1, date: -1 });
// For mood analysis
StressLogSchema.index({ mood: 1, date: -1 });

// ===========================================
// VIRTUAL FIELDS
// ===========================================
// Stress category based on level
StressLogSchema.virtual('stressCategory').get(function () {
    if (this.stressLevel <= 3) return 'low';
    if (this.stressLevel <= 6) return 'moderate';
    return 'high';
});

// Formatted date for display
StressLogSchema.virtual('formattedDate').get(function () {
    return this.date.toLocaleDateString('en-US', {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric'
    });
});

// ===========================================
// STATIC METHODS
// ===========================================

/**
 * Get stress logs for a specific user with pagination
 * @param {string} userId - User ID
 * @param {Object} options - Query options
 * @returns {Promise<Array>} - Array of stress logs
 */
StressLogSchema.statics.getByUser = async function (userId, options = {}) {
    const {
        limit = 30,
        skip = 0,
        startDate = null,
        endDate = null,
        sort = '-date'
    } = options;

    const query = { userId };

    // Date range filter
    if (startDate || endDate) {
        query.date = {};
        if (startDate) query.date.$gte = new Date(startDate);
        if (endDate) query.date.$lte = new Date(endDate);
    }

    return await this.find(query)
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .lean();
};

/**
 * Get stress statistics for a user
 * @param {string} userId - User ID
 * @param {number} days - Number of days to analyze
 * @returns {Promise<Object>} - Statistics object
 */
StressLogSchema.statics.getStatistics = async function (userId, days = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    const stats = await this.aggregate([
        {
            $match: {
                userId: new mongoose.Types.ObjectId(userId),
                date: { $gte: startDate }
            }
        },
        {
            $group: {
                _id: null,
                averageStress: { $avg: '$stressLevel' },
                maxStress: { $max: '$stressLevel' },
                minStress: { $min: '$stressLevel' },
                totalEntries: { $sum: 1 },
                moodDistribution: { $push: '$mood' },
                averageSleep: { $avg: '$sleepQuality' },
                averageEnergy: { $avg: '$energyLevel' }
            }
        }
    ]);

    if (stats.length === 0) {
        return {
            averageStress: 0,
            maxStress: 0,
            minStress: 0,
            totalEntries: 0,
            moodDistribution: {},
            averageSleep: 0,
            averageEnergy: 0
        };
    }

    // Calculate mood distribution
    const moodCounts = stats[0].moodDistribution.reduce((acc, mood) => {
        acc[mood] = (acc[mood] || 0) + 1;
        return acc;
    }, {});

    return {
        averageStress: Math.round(stats[0].averageStress * 10) / 10,
        maxStress: stats[0].maxStress,
        minStress: stats[0].minStress,
        totalEntries: stats[0].totalEntries,
        moodDistribution: moodCounts,
        averageSleep: stats[0].averageSleep ? Math.round(stats[0].averageSleep * 10) / 10 : null,
        averageEnergy: stats[0].averageEnergy ? Math.round(stats[0].averageEnergy * 10) / 10 : null
    };
};

/**
 * Get stress trends for a user
 * @param {string} userId - User ID
 * @returns {Promise<Array>} - Daily stress averages
 */
StressLogSchema.statics.getTrends = async function (userId, days = 30) {
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    return await this.aggregate([
        {
            $match: {
                userId: new mongoose.Types.ObjectId(userId),
                date: { $gte: startDate }
            }
        },
        {
            $group: {
                _id: {
                    $dateToString: { format: '%Y-%m-%d', date: '$date' }
                },
                averageStress: { $avg: '$stressLevel' },
                dominantMood: { $first: '$mood' },
                entriesCount: { $sum: 1 }
            }
        },
        { $sort: { _id: 1 } }
    ]);
};

module.exports = mongoose.model('StressLog', StressLogSchema);
