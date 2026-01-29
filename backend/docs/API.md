# 🧠 Mental Health Support App - API Reference

## Base URL
```
http://localhost:5000/api
```

## Authentication
All protected endpoints require a Bearer token in the Authorization header:
```
Authorization: Bearer <jwt_token>
```

---

## Response Format

### Success Response
```json
{
  "success": true,
  "message": "Operation successful",
  "data": { ... }
}
```

### Error Response
```json
{
  "success": false,
  "message": "Error description",
  "errors": ["Validation error 1", "Validation error 2"]
}
```

### Paginated Response
```json
{
  "success": true,
  "message": "Items retrieved successfully",
  "count": 10,
  "pagination": {
    "currentPage": 1,
    "totalPages": 5,
    "totalItems": 50,
    "itemsPerPage": 10
  },
  "data": [...]
}
```

---

## Endpoints

### 🔐 Authentication

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/auth/register` | Register new user | ❌ |
| POST | `/auth/login` | Login user | ❌ |
| GET | `/auth/me` | Get current profile | ✅ |
| PUT | `/auth/me` | Update profile | ✅ |
| PUT | `/auth/password` | Change password | ✅ |
| POST | `/auth/logout` | Logout | ✅ |

#### POST /auth/register

**Request:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**Response (201):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "tokenType": "Bearer",
  "expiresIn": "30d",
  "user": {
    "id": "65f...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  },
  "message": "Registration successful! Welcome to Mental Health Support."
}
```

#### POST /auth/login

**Request:**
```json
{
  "email": "john@example.com",
  "password": "SecurePass123"
}
```

**Response (200):**
```json
{
  "success": true,
  "token": "eyJhbGciOiJIUzI1NiIs...",
  "tokenType": "Bearer",
  "expiresIn": "30d",
  "user": {
    "id": "65f...",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "user"
  },
  "message": "Login successful!"
}
```

---

### 📊 Stress Tracking

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| POST | `/stress` | Create stress log | ✅ |
| GET | `/stress/my` | Get user's stress logs | ✅ |
| GET | `/stress/stats` | Get stress statistics | ✅ |
| GET | `/stress/trends` | Get stress trends | ✅ |
| GET | `/stress/:id` | Get stress log by ID | ✅ |
| PUT | `/stress/:id` | Update stress log | ✅ |
| DELETE | `/stress/:id` | Delete stress log | ✅ |

#### POST /stress

**Request:**
```json
{
  "stressLevel": 6,
  "mood": "anxious",
  "note": "Work deadline approaching",
  "triggers": ["work", "sleep"],
  "activities": ["breathing", "exercise"],
  "sleepQuality": 3,
  "energyLevel": 2
}
```

**Valid Mood Values:**
- `happy`, `calm`, `neutral`, `anxious`, `sad`
- `stressed`, `angry`, `hopeful`, `tired`, `energetic`

**Valid Trigger Values:**
- `work`, `relationships`, `health`, `finances`, `family`
- `social`, `sleep`, `exercise`, `diet`, `other`

**Valid Activity Values:**
- `meditation`, `exercise`, `journaling`, `breathing`
- `socializing`, `rest`, `hobby`, `therapy`, `other`

**Response (201):**
```json
{
  "success": true,
  "message": "Stress log created successfully",
  "data": {
    "stressLog": {
      "id": "65f...",
      "stressLevel": 6,
      "mood": "anxious",
      "note": "Work deadline approaching",
      "stressCategory": "moderate",
      "date": "2024-01-15T10:30:00.000Z",
      "formattedDate": "Monday, January 15, 2024"
    }
  }
}
```

#### GET /stress/stats

**Query Parameters:**
- `days` - Number of days to analyze (default: 30, max: 365)

**Response (200):**
```json
{
  "success": true,
  "message": "Stress statistics retrieved successfully",
  "data": {
    "period": "Last 30 days",
    "statistics": {
      "averageStress": 5.2,
      "maxStress": 8,
      "minStress": 2,
      "totalEntries": 28,
      "moodDistribution": {
        "anxious": 8,
        "calm": 6,
        "neutral": 10,
        "stressed": 4
      },
      "averageSleep": 3.5,
      "averageEnergy": 3.2
    }
  }
}
```

---

### 🧘 Meditation

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/meditation` | Get all meditations | ❌ |
| GET | `/meditation/categories` | Get categories | ❌ |
| GET | `/meditation/featured` | Get featured | ❌ |
| GET | `/meditation/category/:category` | Get by category | ❌ |
| GET | `/meditation/:id` | Get by ID | ❌ |
| POST | `/meditation/:id/complete` | Mark complete | ✅ |
| POST | `/meditation/:id/rate` | Rate meditation | ✅ |

#### GET /meditation

**Query Parameters:**
- `page` - Page number (default: 1)
- `limit` - Items per page (default: 20, max: 50)
- `category` - Filter by category
- `difficulty` - `beginner`, `intermediate`, `advanced`
- `minDuration` - Minimum duration in minutes
- `maxDuration` - Maximum duration in minutes
- `search` - Text search in title/description
- `featured` - `true` or `false`
- `sort` - Sort field with direction (default: `-createdAt`)

**Response (200):**
```json
{
  "success": true,
  "message": "Meditations retrieved successfully",
  "count": 12,
  "pagination": {
    "currentPage": 1,
    "totalPages": 1,
    "totalItems": 12,
    "itemsPerPage": 20
  },
  "data": [
    {
      "_id": "65f...",
      "title": "Morning Mindfulness",
      "description": "Start your day with clarity...",
      "duration": 10,
      "durationFormatted": "10 min",
      "audioUrl": "https://...",
      "category": "morning",
      "difficulty": "beginner",
      "isFeatured": true,
      "averageRating": 4.5,
      "totalRatings": 28
    }
  ]
}
```

#### GET /meditation/categories

**Response (200):**
```json
{
  "success": true,
  "message": "Categories retrieved successfully",
  "data": {
    "categories": [
      { "id": "breathing", "name": "Breathing Exercises", "icon": "💨", "count": 3 },
      { "id": "mindfulness", "name": "Mindfulness", "icon": "🧘", "count": 5 },
      { "id": "sleep", "name": "Sleep & Relaxation", "icon": "😴", "count": 2 }
    ]
  }
}
```

---

### 🆘 Resources

| Method | Endpoint | Description | Auth |
|--------|----------|-------------|------|
| GET | `/resources/emergency` | Crisis helplines | ❌ |
| GET | `/resources/professional` | Professional help | ❌ |
| GET | `/resources/self-care` | Self-care tips | ❌ |

#### GET /resources/emergency

**Response (200):**
```json
{
  "success": true,
  "message": "Emergency resources retrieved successfully",
  "data": {
    "resources": {
      "crisis": {
        "title": "If you are in immediate danger",
        "contacts": [{ "name": "Emergency Services", "number": "911" }]
      },
      "helplines": [
        {
          "name": "National Suicide Prevention Lifeline",
          "number": "988",
          "website": "https://988lifeline.org",
          "available": "24/7, Free, Confidential"
        }
      ]
    },
    "disclaimer": "This information is for reference only..."
  }
}
```

---

### 👑 Admin Endpoints

All admin endpoints require admin role authentication.

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/admin/dashboard` | Get dashboard data |
| GET | `/admin/users` | Get all users |
| GET | `/admin/users/:id` | Get user by ID |
| PUT | `/admin/users/:id` | Update user |
| DELETE | `/admin/users/:id` | Delete user |
| PUT | `/admin/users/:id/toggle-active` | Block/unblock user |
| GET | `/admin/stress-logs` | Get all stress logs |
| GET | `/admin/analytics/stress` | Get stress analytics |
| POST | `/admin/meditation` | Create meditation |
| PUT | `/admin/meditation/:id` | Update meditation |
| DELETE | `/admin/meditation/:id` | Delete meditation |
| PUT | `/admin/meditation/:id/toggle-featured` | Toggle featured |

#### GET /admin/dashboard

**Response (200):**
```json
{
  "success": true,
  "message": "Dashboard data retrieved successfully",
  "data": {
    "users": {
      "total": 150,
      "active": 142,
      "newToday": 5
    },
    "stressLogs": {
      "total": 3420,
      "today": 87
    },
    "meditations": {
      "total": 24,
      "active": 22
    },
    "recentActivity": {
      "users": [...],
      "stressLogs": [...]
    }
  }
}
```

#### POST /admin/meditation

**Request:**
```json
{
  "title": "New Meditation Session",
  "description": "A calming meditation for stress relief...",
  "duration": 10,
  "audioUrl": "https://example.com/audio/session.mp3",
  "category": "stress-relief",
  "difficulty": "beginner",
  "tags": ["calm", "stress", "beginner"],
  "instructor": {
    "name": "Dr. Smith",
    "bio": "Meditation expert..."
  },
  "isFeatured": false
}
```

---

## Error Codes

| Status | Description |
|--------|-------------|
| 200 | Success |
| 201 | Created |
| 400 | Bad Request - Invalid input |
| 401 | Unauthorized - Invalid/missing token |
| 403 | Forbidden - Insufficient permissions |
| 404 | Not Found - Resource doesn't exist |
| 422 | Validation Error |
| 429 | Too Many Requests - Rate limited |
| 500 | Internal Server Error |

---

## Rate Limits

| Endpoint Type | Limit |
|---------------|-------|
| General API | 100 requests / 15 minutes |
| Authentication | 10 requests / 15 minutes |
| Stress Logging | 20 requests / hour |
| Admin | 200 requests / 15 minutes |

---

## Examples

### cURL Example - Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","password":"SecurePass123"}'
```

### cURL Example - Create Stress Log
```bash
curl -X POST http://localhost:5000/api/stress \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"stressLevel":5,"mood":"neutral","note":"Regular day"}'
```

### JavaScript Fetch Example
```javascript
const response = await fetch('http://localhost:5000/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json'
  },
  body: JSON.stringify({
    email: 'john@example.com',
    password: 'SecurePass123'
  })
});

const data = await response.json();
console.log(data.token);
```
