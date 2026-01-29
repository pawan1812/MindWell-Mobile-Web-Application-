/**
 * ===========================================
 * DATABASE SEEDER
 * ===========================================
 * Seeds the database with initial data
 * Run with: npm run seed
 */

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const connectDB = require('../config/db');

// Models
const User = require('../models/User');
const Meditation = require('../models/Meditation');
const StressLog = require('../models/StressLog');

// Sample meditation data with reliable Internet Archive Audio URLs (MP3)
const meditationData = [
    {
        title: 'Morning Calm Awakening (MP3)',
        description: 'Start your day with peaceful ambient sounds to awaken refreshed and centered. Perfect for establishing a positive morning routine.',
        duration: 10,
        audioUrl: 'https://cdn.freesound.org/previews/789/789318_16936704-hq.mp3',
        category: 'morning',
        difficulty: 'beginner',
        tags: ['morning', 'mindfulness', 'calm'],
        instructor: { name: 'Mindful Living Team', bio: 'Certified meditation instructors' },
        isFeatured: true
    },
    {
        title: 'Deep Breathing Exercise (MP3)',
        description: 'Learn the 4-7-8 breathing technique with calming background music. This practice helps reduce anxiety and promotes relaxation.',
        duration: 5,
        audioUrl: 'https://cdn.freesound.org/previews/843/843386_1648170-hq.mp3',
        category: 'breathing',
        difficulty: 'beginner',
        tags: ['breathing', 'stress', 'quick'],
        instructor: { name: 'Dr. Sarah Chen', bio: 'Licensed psychologist' },
        isFeatured: true
    },
    {
        title: 'Peaceful Sleep Journey (MP3)',
        description: 'Drift into deep, restorative sleep with this gentle meditation featuring soft nature sounds and calming guidance.',
        duration: 20,
        audioUrl: 'https://cdn.freesound.org/previews/842/842655_1648170-hq.mp3',
        category: 'sleep',
        difficulty: 'beginner',
        tags: ['sleep', 'relaxation', 'evening'],
        instructor: { name: 'Mindful Living Team' },
        isFeatured: true
    },
    {
        title: 'Anxiety Relief Meditation (MP3)',
        description: 'Calm your anxious thoughts with this specialized meditation using grounding techniques and peaceful ambient sounds.',
        duration: 12,
        audioUrl: 'https://cdn.freesound.org/previews/789/789318_16936704-hq.mp3',
        category: 'anxiety',
        difficulty: 'beginner',
        tags: ['anxiety', 'calm', 'healing'],
        instructor: { name: 'Dr. Sarah Chen' },
        isFeatured: true
    },
    {
        title: 'Focus & Concentration',
        description: 'Enhance your mental clarity and focus with this meditation designed for work or study.',
        duration: 25,
        audioUrl: 'https://cdn.freesound.org/previews/843/843386_1648170-hq.mp3',
        category: 'focus',
        difficulty: 'intermediate',
        tags: ['focus', 'productivity', 'concentration'],
        instructor: { name: 'Michael Torres' },
        isFeatured: false
    },
    {
        title: 'Mindfulness Body Scan',
        description: 'A guided progressive relaxation through your entire body. Release tension and develop awareness.',
        duration: 15,
        audioUrl: 'https://cdn.freesound.org/previews/842/842655_1648170-hq.mp3',
        category: 'body-scan',
        difficulty: 'intermediate',
        tags: ['body-scan', 'relaxation', 'tension-release'],
        instructor: { name: 'Emma Williams' },
        isFeatured: false
    },
    {
        title: 'Stress Relief Nature Sounds',
        description: 'Immerse yourself in the healing sounds of nature - flowing water, birds, and gentle wind.',
        duration: 15,
        audioUrl: 'https://cdn.freesound.org/previews/842/842999_1648170-hq.mp3',
        category: 'stress-relief',
        difficulty: 'beginner',
        tags: ['nature', 'calm', 'stress'],
        instructor: { name: 'Nature Sounds Collection' },
        isFeatured: true
    },
    {
        title: 'Gratitude Meditation',
        description: 'Cultivate an attitude of gratitude with this heart-centered meditation. Reflect on positive aspects of life.',
        duration: 10,
        audioUrl: 'https://cdn.freesound.org/previews/789/789318_16936704-hq.mp3',
        category: 'gratitude',
        difficulty: 'beginner',
        tags: ['gratitude', 'positivity', 'well-being'],
        instructor: { name: 'Emma Williams' },
        isFeatured: false
    },
    {
        title: 'Evening Wind Down',
        description: 'Transition from a busy day to peaceful evening with this calming meditation.',
        duration: 15,
        audioUrl: 'https://cdn.freesound.org/previews/842/842655_1648170-hq.mp3',
        category: 'evening',
        difficulty: 'beginner',
        tags: ['evening', 'relaxation', 'calm'],
        instructor: { name: 'Mindful Living Team' },
        isFeatured: false
    },
    {
        title: 'Ocean Waves Relaxation',
        description: 'Let the rhythmic sound of ocean waves wash away your worries. A timeless meditation for deep relaxation.',
        duration: 20,
        audioUrl: 'https://cdn.freesound.org/previews/843/843386_1648170-hq.mp3',
        category: 'mindfulness',
        difficulty: 'beginner',
        tags: ['ocean', 'waves', 'nature'],
        instructor: { name: 'Nature Sounds Collection' },
        isFeatured: true
    },
    {
        title: 'Zen Garden Meditation',
        description: 'Transport yourself to a peaceful Japanese zen garden with gentle bells and flowing water.',
        duration: 18,
        audioUrl: 'https://cdn.freesound.org/previews/842/842999_1648170-hq.mp3',
        category: 'mindfulness',
        difficulty: 'intermediate',
        tags: ['zen', 'peaceful', 'awareness'],
        instructor: { name: 'Michael Torres' },
        isFeatured: false
    },
    {
        title: 'Self-Compassion Practice',
        description: 'Learn to be kind to yourself with this loving-kindness meditation. Develop self-compassion and inner peace.',
        duration: 12,
        audioUrl: 'https://cdn.freesound.org/previews/789/789318_16936704-hq.mp3',
        category: 'mindfulness',
        difficulty: 'intermediate',
        tags: ['self-love', 'compassion', 'kindness'],
        instructor: { name: 'Dr. Sarah Chen' },
        isFeatured: false
    }
];


// Seed function
const seedDatabase = async () => {
    try {
        // Connect to database
        await connectDB();
        console.log('📦 Connected to database');

        // Clear existing data
        console.log('🧹 Clearing existing data...');
        await User.deleteMany({});
        await Meditation.deleteMany({});
        await StressLog.deleteMany({});
        console.log('✅ Existing data cleared');

        // Create admin users
        console.log('👤 Creating admin users...');
        const adminPassword = process.env.ADMIN_PASSWORD || 'Admin@123456';

        const admin = await User.create({
            name: 'Admin User',
            email: process.env.ADMIN_EMAIL || 'admin@mentalhealthapp.com',
            password: adminPassword,
            role: 'admin',
            isActive: true,
            profileCompleted: true
        });
        console.log(`✅ Main admin created: ${admin.email}`);

        // Additional admins
        const additionalAdmins = [
            { name: 'Super Admin', email: 'superadmin@mentalhealthapp.com', password: adminPassword },
            { name: 'Content Manager', email: 'content@mentalhealthapp.com', password: adminPassword }
        ];

        for (const adminData of additionalAdmins) {
            await User.create({ ...adminData, role: 'admin', isActive: true, profileCompleted: true });
            console.log(`✅ Admin created: ${adminData.email}`);
        }

        // Create multiple users
        console.log('👤 Creating sample users...');
        const userPassword = 'User@123456';

        const usersData = [
            { name: 'John Doe', email: 'user@example.com' },
            { name: 'Sarah Johnson', email: 'sarah@example.com' },
            { name: 'Michael Chen', email: 'michael@example.com' },
            { name: 'Emily Watson', email: 'emily@example.com' },
            { name: 'David Kim', email: 'david@example.com' },
            { name: 'Amanda Rodriguez', email: 'amanda@example.com' },
            { name: 'James Wilson', email: 'james@example.com' },
            { name: 'Lisa Thompson', email: 'lisa@example.com' },
            { name: 'Robert Martinez', email: 'robert@example.com' },
            { name: 'Jennifer Lee', email: 'jennifer@example.com' },
            { name: 'Christopher Brown', email: 'chris@example.com' },
            { name: 'Maria Garcia', email: 'maria@example.com' }
        ];

        const createdUsers = [];
        for (const userData of usersData) {
            const user = await User.create({
                ...userData,
                password: userPassword,
                role: 'user',
                isActive: true
            });
            createdUsers.push(user);
            console.log(`✅ User created: ${userData.email}`);
        }

        // Create meditations
        console.log('🧘 Creating meditation content...');
        const meditationsWithAdmin = meditationData.map(m => ({
            ...m,
            createdBy: admin._id
        }));
        await Meditation.insertMany(meditationsWithAdmin);
        console.log(`✅ ${meditationData.length} meditations created`);

        // Create sample stress logs for all users
        console.log('📊 Creating sample stress logs...');
        const moods = ['happy', 'calm', 'neutral', 'anxious', 'stressed', 'tired'];
        const stressLogs = [];

        for (const user of createdUsers) {
            const numLogs = Math.floor(Math.random() * 20) + 10; // 10-30 logs per user
            for (let i = 0; i < numLogs; i++) {
                const date = new Date();
                date.setDate(date.getDate() - i);

                stressLogs.push({
                    userId: user._id,
                    stressLevel: Math.floor(Math.random() * 7) + 2, // 2-8
                    mood: moods[Math.floor(Math.random() * moods.length)],
                    note: i % 3 === 0 ? 'Feeling okay today' : (i % 5 === 0 ? 'Had a productive day!' : ''),
                    sleepQuality: Math.floor(Math.random() * 4) + 2, // 2-5
                    energyLevel: Math.floor(Math.random() * 4) + 2, // 2-5
                    date
                });
            }
        }

        await StressLog.insertMany(stressLogs);
        console.log(`✅ ${stressLogs.length} stress logs created`);

        console.log('');
        console.log('╔═══════════════════════════════════════════════════════════╗');
        console.log('║                                                           ║');
        console.log('║   ✅ DATABASE SEEDED SUCCESSFULLY!                        ║');
        console.log('║                                                           ║');
        console.log('║   Admin Login:                                            ║');
        console.log(`║   Email: ${(process.env.ADMIN_EMAIL || 'admin@mentalhealthapp.com').padEnd(47)}║`);
        console.log(`║   Password: ${adminPassword.padEnd(44)}║`);
        console.log('║                                                           ║');
        console.log('║   Sample User Login:                                      ║');
        console.log('║   Email: user@example.com                                 ║');
        console.log('║   Password: User@123456                                   ║');
        console.log('║                                                           ║');
        console.log('╚═══════════════════════════════════════════════════════════╝');
        console.log('');

        process.exit(0);
    } catch (error) {
        console.error('❌ Seeding failed:', error.message);
        process.exit(1);
    }
};

// Run seeder
seedDatabase();
