/**
 * ===========================================
 * ERROR HANDLER MIDDLEWARE
 * ===========================================
 * Global error handling for consistent error responses
 */

const { ApiError } = require('../utils/errors');

/**
 * Handle async route errors
 * Wraps async functions to catch errors automatically
 */
const asyncHandler = (fn) => (req, res, next) => {
    Promise.resolve(fn(req, res, next)).catch(next);
};

/**
 * Not Found handler
 * Catches requests to undefined routes
 */
const notFound = (req, res, next) => {
    const error = new ApiError(404, `Route not found: ${req.originalUrl}`);
    next(error);
};

/**
 * Global error handler
 * Processes all errors and sends appropriate responses
 */
const errorHandler = (err, req, res, next) => {
    let error = { ...err };
    error.message = err.message;
    error.stack = err.stack;

    // Log error for debugging (only in development)
    if (process.env.NODE_ENV === 'development') {
        console.error('❌ Error:', err);
    }

    // Mongoose bad ObjectId
    if (err.name === 'CastError') {
        error = new ApiError(400, 'Invalid resource ID format');
    }

    // Mongoose duplicate key error
    if (err.code === 11000) {
        const field = Object.keys(err.keyValue)[0];
        error = new ApiError(400, `${field} already exists. Please use a different value.`);
    }

    // Mongoose validation error
    if (err.name === 'ValidationError') {
        const messages = Object.values(err.errors).map((val) => val.message);
        error = new ApiError(400, 'Validation failed', messages);
    }

    // JWT errors
    if (err.name === 'JsonWebTokenError') {
        error = new ApiError(401, 'Invalid token. Please log in again.');
    }

    if (err.name === 'TokenExpiredError') {
        error = new ApiError(401, 'Your session has expired. Please log in again.');
    }

    // Rate limit error
    if (err.status === 429) {
        error = new ApiError(429, 'Too many requests. Please try again later.');
    }

    // Send response
    const statusCode = error.statusCode || 500;
    const response = {
        success: false,
        message: error.message || 'Internal Server Error',
        ...(error.errors && { errors: error.errors }),
        ...(process.env.NODE_ENV === 'development' && {
            stack: error.stack,
            originalError: err.message
        })
    };

    res.status(statusCode).json(response);
};

module.exports = { asyncHandler, notFound, errorHandler };
