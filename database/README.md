# 🗄️ Mental Health Support App - Database Setup

## Overview

This application uses **MongoDB** as its database. MongoDB stores data in flexible, JSON-like documents.

---

## 📥 Installation Options

### Option 1: MongoDB Community (Local)

1. **Download MongoDB Community Server:**
   - Visit: https://www.mongodb.com/try/download/community
   - Select your OS and download

2. **Install MongoDB:**
   - Run the installer
   - Choose "Complete" installation
   - Install MongoDB Compass (GUI tool)

3. **Start MongoDB:**
   ```bash
   # Windows (as service - automatic)
   # Or manually:
   mongod --dbpath "C:\data\db"
   
   # Mac/Linux
   sudo systemctl start mongod
   ```

### Option 2: MongoDB Atlas (Cloud - Free)

1. **Create Account:**
   - Visit: https://www.mongodb.com/cloud/atlas/register
   - Sign up for free

2. **Create Cluster:**
   - Choose "Shared" (Free tier)
   - Select a region close to you

3. **Get Connection String:**
   - Click "Connect" → "Connect your application"
   - Copy the connection string
   - Update `.env` file:
   ```
   MONGO_URI=mongodb+srv://<username>:<password>@cluster.mongodb.net/mental_health_db
   ```

---

## 📊 Database Schema

### Collections

1. **users** - User accounts
2. **stresslogs** - Stress tracking entries
3. **meditations** - Meditation content

---

## 🚀 Database Insertion Process

### Method 1: Using Seeder Script (Recommended)

```bash
cd backend
npm run seed
```

This will:
- Clear existing data
- Create admin user
- Create sample user
- Add meditation content
- Create sample stress logs

### Method 2: Manual Import with mongoimport

```bash
# Import users
mongoimport --db mental_health_db --collection users --file users.json --jsonArray

# Import meditations
mongoimport --db mental_health_db --collection meditations --file meditations.json --jsonArray

# Import stress logs
mongoimport --db mental_health_db --collection stresslogs --file stresslogs.json --jsonArray
```

### Method 3: Using MongoDB Compass

1. Open MongoDB Compass
2. Connect to `mongodb://localhost:27017`
3. Create database: `mental_health_db`
4. Create collections: `users`, `stresslogs`, `meditations`
5. Click "Add Data" → "Import JSON"
6. Select the JSON files from this folder

---

## 📁 Database Files

- `users.json` - Sample user data
- `meditations.json` - Meditation content
- `stresslogs.json` - Sample stress logs
- `init-db.js` - Database initialization script

---

## ⚠️ Important Notes

1. **Passwords are hashed** - You cannot directly insert plain text passwords
2. **ObjectIds are auto-generated** - MongoDB creates unique IDs
3. **Indexes are created automatically** by Mongoose schemas

---

## 🔄 Reset Database

To completely reset the database:

```bash
# Using mongo shell
mongosh
use mental_health_db
db.dropDatabase()

# Then run seeder again
cd backend
npm run seed
```
