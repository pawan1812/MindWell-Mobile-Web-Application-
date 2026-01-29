/**
 * ===========================================
 * DATABASE INITIALIZATION SCRIPT
 * ===========================================
 * Run this script to initialize the database with sample data
 * Usage: node init-db.js
 */

const fs = require('fs');
const path = require('path');

// MongoDB Shell commands for manual insertion
const generateMongoCommands = () => {
    console.log(`
╔═══════════════════════════════════════════════════════════════════════════════╗
║                DATABASE INITIALIZATION COMMANDS                               ║
╚═══════════════════════════════════════════════════════════════════════════════╝

Follow these steps to set up your database:

────────────────────────────────────────────────────────────────────────────────
STEP 1: Start MongoDB
────────────────────────────────────────────────────────────────────────────────

Windows:
  mongod --dbpath "C:\\data\\db"

Mac/Linux:
  sudo systemctl start mongod

────────────────────────────────────────────────────────────────────────────────
STEP 2: Connect to MongoDB Shell
────────────────────────────────────────────────────────────────────────────────

  mongosh

────────────────────────────────────────────────────────────────────────────────
STEP 3: Create Database
────────────────────────────────────────────────────────────────────────────────

  use mental_health_db

────────────────────────────────────────────────────────────────────────────────
STEP 4: Import Data Using mongoimport (Recommended)
────────────────────────────────────────────────────────────────────────────────

Open a new terminal and run:

  cd "${path.resolve(__dirname)}"
  
  mongoimport --db mental_health_db --collection meditations --file meditations.json --jsonArray
  
────────────────────────────────────────────────────────────────────────────────
STEP 5: Use the Node.js Seeder (Best Option)
────────────────────────────────────────────────────────────────────────────────

  cd ../backend
  npm run seed

This will:
  ✓ Create admin user (admin@mentalhealthapp.com / Admin@123456)
  ✓ Create sample user (user@example.com / User@123456)
  ✓ Add 12 meditation sessions
  ✓ Create 30 sample stress logs

────────────────────────────────────────────────────────────────────────────────
STEP 6: Verify Data
────────────────────────────────────────────────────────────────────────────────

In mongosh:

  use mental_health_db
  
  // Check users
  db.users.find().count()
  
  // Check meditations
  db.meditations.find().count()
  
  // Check stress logs
  db.stresslogs.find().count()

────────────────────────────────────────────────────────────────────────────────
CREATING INDEXES (Optional - Auto-created by Mongoose)
────────────────────────────────────────────────────────────────────────────────

  // User indexes
  db.users.createIndex({ email: 1 }, { unique: true })
  db.users.createIndex({ role: 1 })
  
  // StressLog indexes
  db.stresslogs.createIndex({ userId: 1, date: -1 })
  db.stresslogs.createIndex({ stressLevel: 1 })
  
  // Meditation indexes
  db.meditations.createIndex({ category: 1, isActive: 1 })
  db.meditations.createIndex({ title: "text", description: "text" })

────────────────────────────────────────────────────────────────────────────────
`);
};

// Run the script
generateMongoCommands();
