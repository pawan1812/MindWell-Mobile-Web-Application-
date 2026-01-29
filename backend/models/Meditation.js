/**
 * ===========================================
 * MEDITATION MODEL
 * ===========================================
 * Stores meditation sessions and mindfulness content
 * Managed by admins, accessed by all users
 */

const mongoose = require('mongoose');

const MeditationSchema = new mongoose.Schema({
    title: {
        type: String,
        required: [true, 'Meditation title is required'],
        trim: true,
        minlength: [3, 'Title must be at least 3 characters'],
        maxlength: [100, 'Title cannot exceed 100 characters']
    },
    description: {
        type: String,
        required: [true, 'Description is required'],
        trim: true,
        minlength: [10, 'Description must be at least 10 characters'],
        maxlength: [1000, 'Description cannot exceed 1000 characters']
    },
    duration: {
        type: Number,
        required: [true, 'Duration is required'],
        min: [1, 'Duration must be at least 1 minute'],
        max: [120, 'Duration cannot exceed 120 minutes']
    },
    audioUrl: {
        type: String,
        required: [true, 'Audio URL is required'],
        trim: true,
        validate: {
            validator: function (v) {
                // Basic URL validation
                return /^(https?:\/\/)?([\da-z\.-]+)\.([a-z\.]{2,6})([\/\w \.-]*)*\/?$/.test(v) ||
                    /^\/api\/audio\//.test(v); // Allow relative API paths
            },
            message: 'Please provide a valid audio URL'
        }
    },
    thumbnailUrl: {
        type: String,
        trim: true,
        default: null
    },
    category: {
        type: String,
        required: [true, 'Category is required'],
        enum: {
            values: [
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
            ],
            message: 'Please select a valid category'
        }
    },
    difficulty: {
        type: String,
        enum: {
            values: ['beginner', 'intermediate', 'advanced'],
            message: 'Difficulty must be beginner, intermediate, or advanced'
        },
        default: 'beginner'
    },
    tags: [{
        type: String,
        trim: true,
        lowercase: true
    }],
    instructor: {
        name: {
            type: String,
            trim: true,
            default: 'Mental Health Support Team'
        },
        bio: {
            type: String,
            trim: true,
            maxlength: [500, 'Instructor bio cannot exceed 500 characters']
        }
    },
    isActive: {
        type: Boolean,
        default: true
    },
    isFeatured: {
        type: Boolean,
        default: false
    },
    viewCount: {
        type: Number,
        default: 0
    },
    completionCount: {
        type: Number,
        default: 0
    },
    averageRating: {
        type: Number,
        min: 0,
        max: 5,
        default: 0
    },
    totalRatings: {
        type: Number,
        default: 0
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true
    }
}, {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// ===========================================
// INDEXES
// ===========================================
// Text search index for title and description
MeditationSchema.index({ title: 'text', description: 'text', tags: 'text' });
// Category index for filtering
MeditationSchema.index({ category: 1, isActive: 1 });
// Featured content index
MeditationSchema.index({ isFeatured: 1, isActive: 1 });
// Duration index for filtering
MeditationSchema.index({ duration: 1 });
// Created date for sorting
MeditationSchema.index({ createdAt: -1 });

// ===========================================
// VIRTUAL FIELDS
// ===========================================
// Duration formatted as string
MeditationSchema.virtual('durationFormatted').get(function () {
    if (this.duration < 60) {
        return `${this.duration} min`;
    }
    const hours = Math.floor(this.duration / 60);
    const mins = this.duration % 60;
    return mins > 0 ? `${hours}h ${mins}m` : `${hours}h`;
});

// ===========================================
// STATIC METHODS
// ===========================================

/**
 * Get all active meditations with filters
 * @param {Object} filters - Query filters
 * @returns {Promise<Array>} - Array of meditations
 */
MeditationSchema.statics.getActive = async function (filters = {}) {
    const {
        category = null,
        difficulty = null,
        minDuration = null,
        maxDuration = null,
        search = null,
        featured = null,
        limit = 20,
        skip = 0,
        sort = '-createdAt'
    } = filters;

    const query = { isActive: true };

    if (category) query.category = category;
    if (difficulty) query.difficulty = difficulty;
    if (featured !== null) query.isFeatured = featured;

    if (minDuration || maxDuration) {
        query.duration = {};
        if (minDuration) query.duration.$gte = minDuration;
        if (maxDuration) query.duration.$lte = maxDuration;
    }

    let result = this.find(query);

    if (search) {
        result = this.find({
            ...query,
            $text: { $search: search }
        });
    }

    return result
        .sort(sort)
        .skip(skip)
        .limit(limit)
        .populate('createdBy', 'name')
        .lean();
};

/**
 * Get meditations by category
 * @param {string} category - Category name
 * @returns {Promise<Array>} - Array of meditations
 */
MeditationSchema.statics.getByCategory = async function (category) {
    return await this.find({ category, isActive: true })
        .sort('-createdAt')
        .lean();
};

/**
 * Get featured meditations
 * @param {number} limit - Maximum number of results
 * @returns {Promise<Array>} - Array of featured meditations
 */
MeditationSchema.statics.getFeatured = async function (limit = 5) {
    return await this.find({ isFeatured: true, isActive: true })
        .sort('-createdAt')
        .limit(limit)
        .lean();
};

/**
 * Increment view count
 * @param {string} id - Meditation ID
 */
MeditationSchema.statics.incrementViews = async function (id) {
    await this.findByIdAndUpdate(id, { $inc: { viewCount: 1 } });
};

/**
 * Increment completion count
 * @param {string} id - Meditation ID
 */
MeditationSchema.statics.incrementCompletions = async function (id) {
    await this.findByIdAndUpdate(id, { $inc: { completionCount: 1 } });
};

/**
 * Update rating
 * @param {string} id - Meditation ID
 * @param {number} rating - New rating (1-5)
 */
MeditationSchema.statics.updateRating = async function (id, rating) {
    const meditation = await this.findById(id);
    if (!meditation) return null;

    const newTotalRatings = meditation.totalRatings + 1;
    const newAverageRating =
        ((meditation.averageRating * meditation.totalRatings) + rating) / newTotalRatings;

    meditation.totalRatings = newTotalRatings;
    meditation.averageRating = Math.round(newAverageRating * 10) / 10;
    await meditation.save();

    return meditation;
};

module.exports = mongoose.model('Meditation', MeditationSchema);
