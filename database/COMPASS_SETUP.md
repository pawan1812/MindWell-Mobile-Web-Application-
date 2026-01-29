# 🧭 MongoDB Compass Setup Guide

## Step-by-Step Database Setup

### 📋 Prerequisites

1. **MongoDB Community Edition** installed on your computer
2. **MongoDB Compass** installed (comes with MongoDB installation)

---

## 🚀 Step 1: Start MongoDB Service

### Windows (Run as Administrator in PowerShell):

```powershell
# Option 1: Start as service
net start MongoDB

# Option 2: If MongoDB is not installed as service, create data directory first
mkdir C:\data\db

# Then start MongoDB manually
mongod --dbpath "C:\data\db"
```

**Keep the terminal open if using Option 2!**

---

## 🔗 Step 2: Connect with MongoDB Compass

1. **Open MongoDB Compass**
2. **Connection String:** `mongodb://localhost:27017`
3. Click **"Connect"**

![Connect to MongoDB](https://docs.mongodb.com/compass/current/images/compass-connect.png)

---

## 🗄️ Step 3: Create Database

1. Click the **"+"** button or **"Create database"**
2. Enter:
   - **Database Name:** `mental_health_db`
   - **Collection Name:** `users`
3. Click **"Create Database"**

---

## 📁 Step 4: Create All Collections

You need **3 collections**. Create them one by one:

| Collection Name | Description |
|----------------|-------------|
| `users` | User accounts and credentials |
| `meditations` | Meditation content (music/audio) |
| `stresslogs` | User stress tracking entries |

**To create each collection:**
1. Click on `mental_health_db` database
2. Click **"Create Collection"**
3. Enter the collection name
4. Click **"Create Collection"**

---

## 📥 Step 5: Import Data Files

### For each collection:

1. Click on the collection name (e.g., `users`)
2. Click **"Add Data"** → **"Import JSON or CSV file"**
3. Navigate to your database folder:
   ```
   d:\all projects\Mental Health Support App\database\
   ```
4. Select the corresponding file:

| Collection | File to Import |
|------------|----------------|
| `users` | `users.json` |
| `meditations` | `meditations.json` |
| `stresslogs` | `stresslogs.json` |

5. Keep settings as:
   - Input file type: **JSON**
   - ✅ Import file as JSON array
6. Click **"Import"**

---

## ✅ Step 6: Verify Data

After import, you should see:

| Collection | Expected Documents |
|------------|-------------------|
| `users` | 2 documents |
| `meditations` | 12 documents |
| `stresslogs` | 15 documents |

---

## 🔐 Default Login Credentials

| Role | Email | Password |
|------|-------|----------|
| **Admin** | admin@mentalhealthapp.com | Admin@123456 |
| **User** | user@example.com | User@123456 |

---

## 👨‍💼 Admin Capabilities

The admin has **FULL RIGHTS** to manage all content:

### User Management
- ✅ View all users
- ✅ Edit user details
- ✅ Block/unblock users
- ✅ Delete users
- ✅ Change user roles

### Meditation/Music Content
- ✅ **Add new meditation/music**
- ✅ **Edit existing content**
- ✅ **Delete content**
- ✅ **Set featured content**
- ✅ **Update audio URLs**

### Analytics
- ✅ View stress analytics
- ✅ View user activity
- ✅ Platform monitoring

---

## 🎵 Adding New Music/Meditation (Admin Panel)

1. Login as admin: `admin@mentalhealthapp.com`
2. Go to **Admin Panel** → **Meditations**
3. Click **"Add Meditation"**
4. Fill in the form:
   - **Title:** Name of the meditation
   - **Description:** What it helps with
   - **Duration:** Length in minutes
   - **Audio URL:** Link to the audio file (MP3, etc.)
   - **Category:** breathing, mindfulness, sleep, etc.
   - **Difficulty:** beginner, intermediate, advanced
5. Click **"Create"**

---

## 📊 Adding Meditation via MongoDB Compass

You can also add directly in Compass:

1. Click on `meditations` collection
2. Click **"Add Data"** → **"Insert Document"**
3. Paste this template:

```json
{
  "title": "Your Meditation Title",
  "description": "Description of the meditation",
  "duration": 10,
  "audioUrl": "https://example.com/audio.mp3",
  "thumbnailUrl": "https://example.com/thumbnail.jpg",
  "category": "mindfulness",
  "difficulty": "beginner",
  "instructor": {
    "name": "Your Instructor Name",
    "bio": "Brief instructor bio"
  },
  "tags": ["stress-relief", "relaxation"],
  "isFeatured": true,
  "isActive": true,
  "viewCount": 0,
  "completionCount": 0,
  "averageRating": 0,
  "totalRatings": 0,
  "createdAt": { "$date": "2024-01-01T00:00:00.000Z" }
}
```

4. Click **"Insert"**

---

## 🔧 Troubleshooting

### "Connection Refused" Error
- Make sure MongoDB service is running
- Run `net start MongoDB` in Admin PowerShell

### MongoDB won't start
```powershell
# Create data directory
mkdir C:\data\db
mkdir C:\data\log

# Start with explicit path
mongod --dbpath "C:\data\db" --logpath "C:\data\log\mongod.log"
```

### Can't see database after creating
- Click the **Refresh** button in Compass
- Or disconnect and reconnect

---

## 📱 Full Workflow

1. **Start MongoDB Service** (keep running)
2. **Start Backend:**
   ```bash
   cd backend
   npm run dev
   ```
3. **Start Frontend:**
   ```bash
   cd frontend
   npm run dev
   ```
4. **Open in Browser:** http://localhost:3000

---

## 🎯 Quick Reference

| Component | Port/URL |
|-----------|----------|
| MongoDB | mongodb://localhost:27017 |
| Backend API | http://localhost:5000 |
| Frontend | http://localhost:3000 |
| Admin Panel | http://localhost:3000/admin |

---

Created for Mental Health Support App 💚
