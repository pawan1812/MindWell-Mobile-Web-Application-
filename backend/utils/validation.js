/**
 * ===========================================
 * VALIDATION HELPER
 * ===========================================
 * Input validation utilities
 */

const validator = require('validator');

/**
 * Validate email format
 * @param {string} email - Email to validate
 * @returns {boolean} - True if valid
 */
const isValidEmail = (email) => {
    return email && validator.isEmail(email);
};

/**
 * Validate password strength
 * @param {string} password - Password to validate
 * @returns {Object} - Validation result with isValid and message
 */
const validatePassword = (password) => {
    if (!password) {
        return { isValid: false, message: 'Password is required' };
    }
    if (password.length < 8) {
        return { isValid: false, message: 'Password must be at least 8 characters' };
    }
    if (!/[a-z]/.test(password)) {
        return { isValid: false, message: 'Password must contain at least one lowercase letter' };
    }
    if (!/[A-Z]/.test(password)) {
        return { isValid: false, message: 'Password must contain at least one uppercase letter' };
    }
    if (!/[0-9]/.test(password)) {
        return { isValid: false, message: 'Password must contain at least one number' };
    }
    return { isValid: true, message: 'Password is valid' };
};

/**
 * Validate MongoDB ObjectId
 * @param {string} id - ID to validate
 * @returns {boolean} - True if valid ObjectId
 */
const isValidObjectId = (id) => {
    return id && validator.isMongoId(id);
};

/**
 * Sanitize text input
 * @param {string} text - Text to sanitize
 * @returns {string} - Sanitized text
 */
const sanitizeText = (text) => {
    if (!text) return '';
    return validator.trim(validator.escape(text));
};

/**
 * Validate stress level
 * @param {number} level - Stress level (1-10)
 * @returns {boolean} - True if valid
 */
const isValidStressLevel = (level) => {
    const num = parseInt(level, 10);
    return !isNaN(num) && num >= 1 && num <= 10;
};

/**
 * Validate URL format
 * @param {string} url - URL to validate
 * @returns {boolean} - True if valid URL
 */
const isValidUrl = (url) => {
    return url && validator.isURL(url, {
        protocols: ['http', 'https'],
        require_protocol: true
    });
};

module.exports = {
    isValidEmail,
    validatePassword,
    isValidObjectId,
    sanitizeText,
    isValidStressLevel,
    isValidUrl
};
