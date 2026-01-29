/**
 * Module Loading Test Script
 * Run: node tests/test-modules.js
 */

console.log('🧪 Testing module imports...\n');

try {
    // Test utility modules
    console.log('📦 Loading utilities...');
    const { generateToken, verifyToken } = require('../utils/generateToken');
    const { successResponse, errorResponse } = require('../utils/apiResponse');
    const { ApiError, ErrorFactory } = require('../utils/errors');
    const validation = require('../utils/validation');
    console.log('   ✅ All utilities loaded successfully\n');

    // Test middleware modules
    console.log('📦 Loading middleware...');
    const { protect, optionalAuth, restrictTo } = require('../middleware/authMiddleware');
    const { requireAdmin } = require('../middleware/adminMiddleware');
    const { asyncHandler, notFound, errorHandler } = require('../middleware/errorHandler');
    const rateLimiters = require('../middleware/rateLimiter');
    console.log('   ✅ All middleware loaded successfully\n');

    // Test model schemas (requires mongoose but won't connect)
    console.log('📦 Loading models (schema definitions)...');
    const User = require('../models/User');
    const StressLog = require('../models/StressLog');
    const Meditation = require('../models/Meditation');
    console.log('   ✅ All models loaded successfully\n');

    // Test controller modules
    console.log('📦 Loading controllers...');
    const authController = require('../controllers/authController');
    const stressController = require('../controllers/stressController');
    const meditationController = require('../controllers/meditationController');
    const adminController = require('../controllers/adminController');
    const resourcesController = require('../controllers/resourcesController');
    console.log('   ✅ All controllers loaded successfully\n');

    // Test route modules
    console.log('📦 Loading routes...');
    const authRoutes = require('../routes/authRoutes');
    const stressRoutes = require('../routes/stressRoutes');
    const meditationRoutes = require('../routes/meditationRoutes');
    const adminRoutes = require('../routes/adminRoutes');
    const resourcesRoutes = require('../routes/resourcesRoutes');
    console.log('   ✅ All routes loaded successfully\n');

    // Summary
    console.log('╔═══════════════════════════════════════════════════════════╗');
    console.log('║                                                           ║');
    console.log('║   🎉 ALL MODULES LOADED SUCCESSFULLY!                     ║');
    console.log('║                                                           ║');
    console.log('║   The backend is ready for use.                           ║');
    console.log('║   Start the server with: npm run dev                      ║');
    console.log('║                                                           ║');
    console.log('╚═══════════════════════════════════════════════════════════╝');

    process.exit(0);
} catch (error) {
    console.error('\n❌ Module loading failed!');
    console.error('Error:', error.message);
    console.error('\nStack trace:', error.stack);
    process.exit(1);
}
