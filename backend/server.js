/**
 * ===========================================
 * MENTAL HEALTH SUPPORT APP - SERVER
 * ===========================================
 * Main entry point for the application
 * Configures Express server with security middleware
 */

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');
const mongoSanitize = require('express-mongo-sanitize');
const hpp = require('hpp');
require('dotenv').config();

// Database connection
const connectDB = require('./config/db');

// Route imports
const authRoutes = require('./routes/authRoutes');
const stressRoutes = require('./routes/stressRoutes');
const meditationRoutes = require('./routes/meditationRoutes');
const adminRoutes = require('./routes/adminRoutes');
const resourcesRoutes = require('./routes/resourcesRoutes');

// Middleware imports
const { notFound, errorHandler } = require('./middleware/errorHandler');
const { generalLimiter } = require('./middleware/rateLimiter');

// Initialize Express app
const app = express();

// =============================================
// SECURITY MIDDLEWARE
// =============================================

// Set security headers
app.use(helmet({
    contentSecurityPolicy: {
        directives: {
            defaultSrc: ["'self'"],
            styleSrc: ["'self'", "'unsafe-inline'"],
            scriptSrc: ["'self'"],
            imgSrc: ["'self'", "data:", "https:"],
            connectSrc: ["'self'"],
            fontSrc: ["'self'"],
            objectSrc: ["'none'"],
            mediaSrc: ["'self'", "https:"],
            frameSrc: ["'none'"]
        }
    },
    crossOriginEmbedderPolicy: false
}));

// CORS configuration
const corsOptions = {
    origin: function (origin, callback) {
        // Allow requests with no origin (mobile apps, curl, etc.)
        if (!origin) return callback(null, true);

        const allowedOrigins = [
            process.env.CORS_ORIGIN || 'http://localhost:3000',
            'http://localhost:3000',
            'http://localhost:5000',
            'http://localhost:8081', // Expo
            'exp://localhost:8081'
        ];

        if (allowedOrigins.includes(origin) || process.env.NODE_ENV === 'development') {
            callback(null, true);
        } else {
            callback(new Error('Not allowed by CORS'));
        }
    },
    credentials: true,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With']
};
app.use(cors(corsOptions));

// Rate limiting
app.use('/api/', generalLimiter);

// Disable caching for API responses
app.use((req, res, next) => {
    res.set('Cache-Control', 'no-store, no-cache, must-revalidate, private');
    res.set('Pragma', 'no-cache');
    res.set('Expires', '0');
    next();
});

// Sanitize data - prevent NoSQL injection
app.use(mongoSanitize());

// Prevent HTTP Parameter Pollution
app.use(hpp());

// =============================================
// BODY PARSING MIDDLEWARE
// =============================================

// Parse JSON bodies
app.use(express.json({ limit: '10kb' }));

// Parse URL-encoded bodies
app.use(express.urlencoded({ extended: true, limit: '10kb' }));

// =============================================
// LOGGING MIDDLEWARE
// =============================================

// Development logging
if (process.env.NODE_ENV === 'development') {
    app.use(morgan('dev'));
} else {
    // Production logging
    app.use(morgan('combined'));
}

// =============================================
// HEALTH CHECK ENDPOINT
// =============================================

app.get('/health', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Mental Health Support API is running',
        timestamp: new Date().toISOString(),
        environment: process.env.NODE_ENV || 'development'
    });
});

// =============================================
// API ROUTES
// =============================================

// Mount routes
app.use('/api/auth', authRoutes);
app.use('/api/stress', stressRoutes);
app.use('/api/meditation', meditationRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/resources', resourcesRoutes);

// API documentation endpoint
app.get('/api', (req, res) => {
    res.status(200).json({
        success: true,
        message: 'Mental Health Support API v1.0',
        documentation: {
            auth: {
                'POST /api/auth/register': 'Register a new user',
                'POST /api/auth/login': 'Login and get token',
                'GET /api/auth/me': 'Get current user profile',
                'PUT /api/auth/me': 'Update profile',
                'PUT /api/auth/password': 'Change password',
                'POST /api/auth/logout': 'Logout'
            },
            stress: {
                'POST /api/stress': 'Create stress log',
                'GET /api/stress/my': 'Get my stress logs',
                'GET /api/stress/stats': 'Get stress statistics',
                'GET /api/stress/trends': 'Get stress trends',
                'GET /api/stress/:id': 'Get stress log by ID',
                'PUT /api/stress/:id': 'Update stress log',
                'DELETE /api/stress/:id': 'Delete stress log'
            },
            meditation: {
                'GET /api/meditation': 'Get all meditations',
                'GET /api/meditation/categories': 'Get categories',
                'GET /api/meditation/featured': 'Get featured meditations',
                'GET /api/meditation/category/:category': 'Get by category',
                'GET /api/meditation/:id': 'Get meditation by ID',
                'POST /api/meditation/:id/complete': 'Mark as complete',
                'POST /api/meditation/:id/rate': 'Rate meditation'
            },
            admin: {
                'GET /api/admin/dashboard': 'Get dashboard data',
                'GET /api/admin/users': 'Get all users',
                'GET /api/admin/users/:id': 'Get user by ID',
                'PUT /api/admin/users/:id': 'Update user',
                'DELETE /api/admin/users/:id': 'Delete user',
                'PUT /api/admin/users/:id/toggle-active': 'Block/Unblock user',
                'GET /api/admin/stress-logs': 'Get all stress logs',
                'GET /api/admin/analytics/stress': 'Get stress analytics',
                'POST /api/admin/meditation': 'Create meditation',
                'PUT /api/admin/meditation/:id': 'Update meditation',
                'DELETE /api/admin/meditation/:id': 'Delete meditation'
            },
            resources: {
                'GET /api/resources/emergency': 'Get emergency resources',
                'GET /api/resources/professional': 'Get professional help',
                'GET /api/resources/self-care': 'Get self-care tips'
            }
        }
    });
});

// =============================================
// ERROR HANDLING
// =============================================

// Handle 404 - Not Found
app.use(notFound);

// Global error handler
app.use(errorHandler);

// =============================================
// SERVER STARTUP
// =============================================

const PORT = process.env.PORT || 5000;

const startServer = async () => {
    try {
        // Connect to database
        await connectDB();

        // Start server
        app.listen(PORT, () => {
            console.log('');
            console.log('╔═══════════════════════════════════════════════════════════╗');
            console.log('║                                                           ║');
            console.log('║   🧠 MENTAL HEALTH SUPPORT API                            ║');
            console.log('║                                                           ║');
            console.log(`║   🚀 Server running on port ${PORT}                          ║`);
            console.log(`║   🌍 Environment: ${(process.env.NODE_ENV || 'development').padEnd(38)}║`);
            console.log('║                                                           ║');
            console.log('║   📚 API Documentation: http://localhost:' + PORT + '/api        ║');
            console.log('║   ❤️  Health Check: http://localhost:' + PORT + '/health         ║');
            console.log('║                                                           ║');
            console.log('╚═══════════════════════════════════════════════════════════╝');
            console.log('');
        });
    } catch (error) {
        console.error('❌ Failed to start server:', error.message);
        process.exit(1);
    }
};

// Handle unhandled promise rejections
process.on('unhandledRejection', (err) => {
    console.error('❌ Unhandled Rejection:', err.message);
    // Close server and exit
    process.exit(1);
});

// Handle uncaught exceptions
process.on('uncaughtException', (err) => {
    console.error('❌ Uncaught Exception:', err.message);
    process.exit(1);
});

// Start the server
startServer();

module.exports = app;
