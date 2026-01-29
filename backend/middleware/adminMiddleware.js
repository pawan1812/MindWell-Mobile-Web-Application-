/**
 * ===========================================
 * ADMIN AUTHORIZATION MIDDLEWARE
 * ===========================================
 * Additional security layer for admin-only routes
 */

const { errorResponse } = require('../utils/apiResponse');

/**
 * Require admin role
 * Must be used after protect middleware
 */
const requireAdmin = (req, res, next) => {
    // Ensure user is authenticated
    if (!req.user) {
        return errorResponse(
            res,
            401,
            'Authentication required. Please log in.'
        );
    }

    // Check for admin role
    if (req.user.role !== 'admin') {
        // Log unauthorized admin access attempt
        console.warn(`⚠️ Unauthorized admin access attempt by user: ${req.user.email}`);

        return errorResponse(
            res,
            403,
            'Access denied. Administrator privileges required.'
        );
    }

    // Log admin action for audit trail
    console.log(`📋 Admin action by ${req.user.email}: ${req.method} ${req.originalUrl}`);

    next();
};

/**
 * Require either admin or resource owner
 * Used for endpoints where users can access their own data
 * and admins can access all data
 * @param {string} userIdField - Field name containing the user ID (default: 'userId')
 */
const requireAdminOrOwner = (userIdField = 'userId') => {
    return async (req, res, next) => {
        // Ensure user is authenticated
        if (!req.user) {
            return errorResponse(
                res,
                401,
                'Authentication required. Please log in.'
            );
        }

        // Admins can access everything
        if (req.user.role === 'admin') {
            return next();
        }

        // Get the resource owner ID from params or body
        const resourceOwnerId = req.params[userIdField] ||
            req.body[userIdField] ||
            req.params.id;

        // Check if current user is the resource owner
        if (resourceOwnerId && req.user._id.toString() === resourceOwnerId.toString()) {
            return next();
        }

        return errorResponse(
            res,
            403,
            'Access denied. You can only access your own resources.'
        );
    };
};

/**
 * Log all admin actions for audit trail
 */
const adminAuditLog = (action) => {
    return (req, res, next) => {
        if (req.user && req.user.role === 'admin') {
            const auditEntry = {
                action,
                adminId: req.user._id,
                adminEmail: req.user.email,
                method: req.method,
                path: req.originalUrl,
                body: req.method !== 'GET' ? req.body : undefined,
                timestamp: new Date().toISOString(),
                ip: req.ip
            };

            // In production, this should be saved to a database or logging service
            console.log('📝 ADMIN AUDIT LOG:', JSON.stringify(auditEntry, null, 2));
        }
        next();
    };
};

module.exports = { requireAdmin, requireAdminOrOwner, adminAuditLog };
