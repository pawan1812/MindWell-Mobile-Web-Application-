/**
 * ===========================================
 * USER MODEL
 * ===========================================
 * Defines the User schema for authentication and authorization
 * Implements password hashing and JWT token generation
 */

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const validator = require('validator');

const UserSchema = new mongoose.Schema({
    name: {
        type: String,
        required: [true, 'Please provide your name'],
        trim: true,
        minlength: [2, 'Name must be at least 2 characters'],
        maxlength: [50, 'Name cannot exceed 50 characters']
    },
    email: {
        type: String,
        required: [true, 'Please provide your email'],
        unique: true,
        lowercase: true,
        trim: true,
        validate: {
            validator: validator.isEmail,
            message: 'Please provide a valid email address'
        }
    },
    password: {
        type: String,
        required: [true, 'Please provide a password'],
        minlength: [8, 'Password must be at least 8 characters'],
        select: false // Never return password by default
    },
    role: {
        type: String,
        enum: {
            values: ['user', 'admin'],
            message: 'Role must be either user or admin'
        },
        default: 'user'
    },
    isActive: {
        type: Boolean,
        default: true
    },
    lastLogin: {
        type: Date,
        default: null
    },
    profileCompleted: {
        type: Boolean,
        default: false
    },
    preferences: {
        notifications: {
            type: Boolean,
            default: true
        },
        darkMode: {
            type: Boolean,
            default: false
        },
        reminderTime: {
            type: String,
            default: '09:00'
        }
    },
    phone: {
        type: String,
        default: ''
    },
    dateOfBirth: {
        type: String,
        default: ''
    },
    location: {
        type: String,
        default: ''
    }
}, {
    timestamps: true, // Adds createdAt and updatedAt
    toJSON: { virtuals: true },
    toObject: { virtuals: true }
});

// ===========================================
// INDEXES
// ===========================================
// Role index for admin queries
UserSchema.index({ role: 1 });
// Created at index for sorting
UserSchema.index({ createdAt: -1 });

// ===========================================
// VIRTUAL FIELDS
// ===========================================
// Virtual for stress logs
UserSchema.virtual('stressLogs', {
    ref: 'StressLog',
    localField: '_id',
    foreignField: 'userId',
    justOne: false
});

// ===========================================
// PRE-SAVE MIDDLEWARE
// ===========================================
// Hash password before saving
UserSchema.pre('save', async function (next) {
    // Only hash if password is modified
    if (!this.isModified('password')) {
        return next();
    }

    try {
        // Generate salt with cost factor of 12
        const salt = await bcrypt.genSalt(12);
        // Hash password
        this.password = await bcrypt.hash(this.password, salt);
        next();
    } catch (error) {
        next(error);
    }
});

// ===========================================
// INSTANCE METHODS
// ===========================================

/**
 * Compare entered password with hashed password
 * @param {string} enteredPassword - Plain text password
 * @returns {Promise<boolean>} - True if passwords match
 */
UserSchema.methods.matchPassword = async function (enteredPassword) {
    return await bcrypt.compare(enteredPassword, this.password);
};

/**
 * Generate JWT token for authentication
 * @returns {string} - Signed JWT token
 */
UserSchema.methods.generateAuthToken = function () {
    return jwt.sign(
        {
            id: this._id,
            email: this.email,
            role: this.role
        },
        process.env.JWT_SECRET,
        {
            expiresIn: process.env.JWT_EXPIRE || '30d',
            issuer: 'mental-health-support-app',
            audience: 'mental-health-users'
        }
    );
};

/**
 * Update last login timestamp
 */
UserSchema.methods.updateLastLogin = async function () {
    this.lastLogin = new Date();
    await this.save({ validateBeforeSave: false });
};

/**
 * Get public profile (without sensitive data)
 * @returns {Object} - Sanitized user object
 */
UserSchema.methods.getPublicProfile = function () {
    return {
        id: this._id,
        name: this.name,
        email: this.email,
        role: this.role,
        isActive: this.isActive,
        profileCompleted: this.profileCompleted,
        preferences: this.preferences,
        phone: this.phone,
        dateOfBirth: this.dateOfBirth,
        location: this.location,
        createdAt: this.createdAt
    };
};

// ===========================================
// STATIC METHODS
// ===========================================

/**
 * Find user by credentials for login
 * @param {string} email - User email
 * @param {string} password - User password
 * @returns {Promise<Object|null>} - User object or null
 */
UserSchema.statics.findByCredentials = async function (email, password) {
    const user = await this.findOne({ email, isActive: true }).select('+password');

    if (!user) {
        return null;
    }

    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
        return null;
    }

    return user;
};

module.exports = mongoose.model('User', UserSchema);
