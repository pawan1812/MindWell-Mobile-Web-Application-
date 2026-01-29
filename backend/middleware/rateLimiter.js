/**
 * ===========================================
 * RATE LIMITER MIDDLEWARE
 * ===========================================
 * Protects API from abuse and DDoS attacks
 */

const rateLimit = require('express-rate-limit');
const { errorResponse } = require('../utils/apiResponse');

/**
 * General API rate limiter
 * 100 requests per 15 minutes per IP
 */
const generalLimiter = rateLimit({
    windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS) || 15 * 60 * 1000, // 15 minutes
    max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS) || 100,
    message: {
        success: false,
        message: 'Too many requests from this IP. Please try again later.'
    },
    standardHeaders: true,
    legacyHeaders: false,
    handler: (req, res, next, options) => {
        console.warn(`⚠️ Rate limit exceeded for IP: ${req.ip}`);
        return errorResponse(res, 429, options.message.message);
    }
});

/**
 * Strict rate limiter for auth routes
 * 5 requests per 15 minutes per IP (login/register)
 */
const authLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 10, // 10 attempts
    message: {
        success: false,
        message: 'Too many authentication attempts. Please try again after 15 minutes.'
    },
    standardHeaders: true,
    legacyHeaders: false,
    skipSuccessfulRequests: true, // Don't count successful logins
    handler: (req, res, next, options) => {
        console.warn(`⚠️ Auth rate limit exceeded for IP: ${req.ip}`);
        return errorResponse(res, 429, options.message.message);
    }
});

/**
 * Stress log submission limiter
 * 20 submissions per hour per user
 */
const stressLogLimiter = rateLimit({
    windowMs: 60 * 60 * 1000, // 1 hour
    max: 20,
    message: {
        success: false,
        message: 'Too many stress log submissions. Please try again later.'
    },
    keyGenerator: (req) => {
        // Use user ID if authenticated, otherwise IP
        return req.user ? req.user._id.toString() : req.ip;
    },
    standardHeaders: true,
    legacyHeaders: false
});

/**
 * Admin action limiter
 * More generous but still protected
 */
const adminLimiter = rateLimit({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 200,
    message: {
        success: false,
        message: 'Too many admin requests. Please slow down.'
    },
    standardHeaders: true,
    legacyHeaders: false
});

module.exports = {
    generalLimiter,
    authLimiter,
    stressLogLimiter,
    adminLimiter
};
