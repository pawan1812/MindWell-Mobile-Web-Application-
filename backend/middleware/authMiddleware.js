/**
 * ===========================================
 * AUTHENTICATION MIDDLEWARE
 * ===========================================
 * Protects routes that require authentication
 * Validates JWT tokens and attaches user to request
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { errorResponse } = require('../utils/apiResponse');

/**
 * Protect routes - Require authentication
 * Validates JWT token from Authorization header
 */
const protect = async (req, res, next) => {
    let token;

    try {
        // Check for Authorization header with Bearer token
        if (
            req.headers.authorization &&
            req.headers.authorization.startsWith('Bearer')
        ) {
            // Extract token from "Bearer <token>"
            token = req.headers.authorization.split(' ')[1];
        }
        // Also check for token in cookies (for web clients)
        else if (req.cookies && req.cookies.token) {
            token = req.cookies.token;
        }

        // No token found
        if (!token) {
            return errorResponse(
                res,
                401,
                'Not authorized to access this route. Please log in.'
            );
        }

        // Verify token
        const decoded = jwt.verify(token, process.env.JWT_SECRET, {
            issuer: 'mental-health-support-app',
            audience: 'mental-health-users'
        });

        // Find user by decoded id
        const user = await User.findById(decoded.id).select('-password');

        // User no longer exists
        if (!user) {
            return errorResponse(
                res,
                401,
                'The user belonging to this token no longer exists.'
            );
        }

        // Check if user is active
        if (!user.isActive) {
            return errorResponse(
                res,
                401,
                'Your account has been deactivated. Please contact support.'
            );
        }

        // Attach user to request object
        req.user = user;
        req.token = token;

        next();
    } catch (error) {
        // Handle specific JWT errors
        if (error.name === 'JsonWebTokenError') {
            return errorResponse(res, 401, 'Invalid token. Please log in again.');
        }
        if (error.name === 'TokenExpiredError') {
            return errorResponse(res, 401, 'Your session has expired. Please log in again.');
        }

        console.error('Auth middleware error:', error);
        return errorResponse(res, 500, 'Authentication error. Please try again.');
    }
};

/**
 * Optional auth middleware
 * Attaches user if token is present but doesn't require it
 */
const optionalAuth = async (req, res, next) => {
    let token;

    try {
        if (
            req.headers.authorization &&
            req.headers.authorization.startsWith('Bearer')
        ) {
            token = req.headers.authorization.split(' ')[1];
        } else if (req.cookies && req.cookies.token) {
            token = req.cookies.token;
        }

        if (token) {
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            const user = await User.findById(decoded.id).select('-password');
            if (user && user.isActive) {
                req.user = user;
                req.token = token;
            }
        }
    } catch (error) {
        // Silently fail for optional auth
        console.log('Optional auth: No valid token');
    }

    next();
};

/**
 * Restrict to specific roles
 * @param  {...string} roles - Allowed roles
 */
const restrictTo = (...roles) => {
    return (req, res, next) => {
        if (!req.user) {
            return errorResponse(res, 401, 'Please log in to access this resource.');
        }

        if (!roles.includes(req.user.role)) {
            return errorResponse(
                res,
                403,
                'You do not have permission to perform this action.'
            );
        }

        next();
    };
};

module.exports = { protect, optionalAuth, restrictTo };
