/**
 * ===========================================
 * JWT TOKEN GENERATOR UTILITY
 * ===========================================
 * Generates and verifies JWT tokens for authentication
 */

const jwt = require('jsonwebtoken');

/**
 * Generate JWT token for a user
 * @param {Object} user - User object with id, email, and role
 * @returns {string} - Signed JWT token
 */
const generateToken = (user) => {
    return jwt.sign(
        {
            id: user._id || user.id,
            email: user.email,
            role: user.role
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
 * Verify JWT token
 * @param {string} token - JWT token to verify
 * @returns {Object|null} - Decoded token payload or null if invalid
 */
const verifyToken = (token) => {
    try {
        return jwt.verify(token, process.env.JWT_SECRET, {
            issuer: 'mental-health-support-app',
            audience: 'mental-health-users'
        });
    } catch (error) {
        return null;
    }
};

/**
 * Decode token without verification (for debugging)
 * @param {string} token - JWT token
 * @returns {Object|null} - Decoded payload
 */
const decodeToken = (token) => {
    try {
        return jwt.decode(token);
    } catch (error) {
        return null;
    }
};

/**
 * Generate token response object
 * @param {Object} user - User object
 * @returns {Object} - Response object with token and user info
 */
const createTokenResponse = (user) => {
    const token = generateToken(user);

    return {
        success: true,
        token,
        tokenType: 'Bearer',
        expiresIn: process.env.JWT_EXPIRE || '30d',
        user: {
            id: user._id || user.id,
            name: user.name,
            email: user.email,
            role: user.role
        }
    };
};

module.exports = {
    generateToken,
    verifyToken,
    decodeToken,
    createTokenResponse
};
