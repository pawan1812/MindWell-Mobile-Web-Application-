/**
 * ===========================================
 * CUSTOM ERROR CLASS
 * ===========================================
 * Extended Error class for API error handling
 */

class ApiError extends Error {
    constructor(statusCode, message, errors = null, isOperational = true) {
        super(message);
        this.statusCode = statusCode;
        this.status = `${statusCode}`.startsWith('4') ? 'fail' : 'error';
        this.isOperational = isOperational;
        this.errors = errors;

        Error.captureStackTrace(this, this.constructor);
    }
}

// Common error factory methods
class ErrorFactory {
    static badRequest(message = 'Bad Request', errors = null) {
        return new ApiError(400, message, errors);
    }

    static unauthorized(message = 'Unauthorized') {
        return new ApiError(401, message);
    }

    static forbidden(message = 'Forbidden') {
        return new ApiError(403, message);
    }

    static notFound(message = 'Resource not found') {
        return new ApiError(404, message);
    }

    static conflict(message = 'Resource already exists') {
        return new ApiError(409, message);
    }

    static validationError(errors) {
        return new ApiError(422, 'Validation failed', errors);
    }

    static tooManyRequests(message = 'Too many requests, please try again later') {
        return new ApiError(429, message);
    }

    static internal(message = 'Internal server error') {
        return new ApiError(500, message, null, false);
    }
}

module.exports = { ApiError, ErrorFactory };
