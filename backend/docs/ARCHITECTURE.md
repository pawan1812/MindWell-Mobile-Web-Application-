# 🏗 Mental Health Support App - System Architecture

## Overview

This document describes the technical architecture of the Mental Health Support Application, explaining design decisions, component interactions, and scalability considerations.

---

## 1. Architecture Pattern

### 3-Tier Architecture

```
┌─────────────────────────────────────────────────────────────────────┐
│                        PRESENTATION TIER                            │
│                                                                     │
│   ┌─────────────────┐    ┌─────────────────┐    ┌──────────────┐   │
│   │  Mobile App     │    │  Web Dashboard  │    │  Admin Panel │   │
│   │  (React Native) │    │  (React)        │    │  (React)     │   │
│   └─────────────────┘    └─────────────────┘    └──────────────┘   │
│                                                                     │
└───────────────────────────────┬─────────────────────────────────────┘
                                │
                                │ REST API (HTTPS)
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                        APPLICATION TIER                             │
│                                                                     │
│   ┌───────────────────────────────────────────────────────────┐    │
│   │                    Express.js Server                       │    │
│   │                                                            │    │
│   │  ┌──────────┐  ┌──────────┐  ┌──────────┐  ┌──────────┐   │    │
│   │  │  Routes  │  │Controllers│  │  Models  │  │   Utils  │   │    │
│   │  └──────────┘  └──────────┘  └──────────┘  └──────────┘   │    │
│   │                                                            │    │
│   │  ┌────────────────────────────────────────────────────┐   │    │
│   │  │                   Middleware                        │   │    │
│   │  │  Auth │ Admin │ Rate Limit │ Validation │ Errors   │   │    │
│   │  └────────────────────────────────────────────────────┘   │    │
│   └───────────────────────────────────────────────────────────┘    │
│                                                                     │
└───────────────────────────────┬─────────────────────────────────────┘
                                │
                                │ Mongoose ODM
                                ▼
┌─────────────────────────────────────────────────────────────────────┐
│                          DATA TIER                                  │
│                                                                     │
│   ┌───────────────────────────────────────────────────────────┐    │
│   │                    MongoDB Database                        │    │
│   │                                                            │    │
│   │  ┌──────────┐    ┌──────────────┐    ┌──────────────┐     │    │
│   │  │  Users   │    │  StressLogs  │    │  Meditations │     │    │
│   │  └──────────┘    └──────────────┘    └──────────────┘     │    │
│   └───────────────────────────────────────────────────────────┘    │
│                                                                     │
└─────────────────────────────────────────────────────────────────────┘
```

---

## 2. Request/Response Lifecycle

### Sequence Diagram

```
Client          API Gateway       Middleware        Controller       Database
  │                 │                 │                 │                │
  │  HTTP Request   │                 │                 │                │
  │────────────────>│                 │                 │                │
  │                 │                 │                 │                │
  │                 │  CORS Check     │                 │                │
  │                 │────────────────>│                 │                │
  │                 │                 │                 │                │
  │                 │  Rate Limit     │                 │                │
  │                 │────────────────>│                 │                │
  │                 │                 │                 │                │
  │                 │  Body Parse     │                 │                │
  │                 │────────────────>│                 │                │
  │                 │                 │                 │                │
  │                 │  Auth Check     │                 │                │
  │                 │────────────────>│                 │                │
  │                 │                 │                 │                │
  │                 │                 │  Route Handler  │                │
  │                 │                 │────────────────>│                │
  │                 │                 │                 │                │
  │                 │                 │                 │  Query/Mutate  │
  │                 │                 │                 │───────────────>│
  │                 │                 │                 │                │
  │                 │                 │                 │    Result      │
  │                 │                 │                 │<───────────────│
  │                 │                 │                 │                │
  │                 │                 │   Response      │                │
  │                 │                 │<────────────────│                │
  │                 │                 │                 │                │
  │  JSON Response  │                 │                 │                │
  │<────────────────│                 │                 │                │
  │                 │                 │                 │                │
```

---

## 3. Component Breakdown

### 3.1 Routes Layer

Routes define API endpoints and map them to controllers.

```
routes/
├── authRoutes.js       # /api/auth/*
├── stressRoutes.js     # /api/stress/*
├── meditationRoutes.js # /api/meditation/*
├── adminRoutes.js      # /api/admin/*
└── resourcesRoutes.js  # /api/resources/*
```

**Responsibilities:**
- Define HTTP methods and paths
- Apply route-specific middleware
- Forward requests to controllers

### 3.2 Controllers Layer

Controllers contain business logic and handle request/response.

```
controllers/
├── authController.js       # Authentication logic
├── stressController.js     # Stress tracking logic
├── meditationController.js # Meditation content logic
├── adminController.js      # Admin operations
└── resourcesController.js  # Static resources
```

**Responsibilities:**
- Validate input data
- Execute business logic
- Interact with models
- Format responses

### 3.3 Models Layer

Models define data schemas and database operations.

```
models/
├── User.js       # User schema + methods
├── StressLog.js  # Stress log schema + analytics
└── Meditation.js # Meditation schema + queries
```

**Responsibilities:**
- Define Mongoose schemas
- Implement data validation
- Provide static methods for queries
- Define virtual fields and indexes

### 3.4 Middleware Layer

Middleware processes requests before they reach controllers.

```
middleware/
├── authMiddleware.js    # JWT verification
├── adminMiddleware.js   # Admin role check
├── errorHandler.js      # Global error handling
└── rateLimiter.js       # Request rate limiting
```

**Middleware Chain:**
```
Request → Helmet → CORS → Rate Limit → Body Parser → Auth → Controller → Response
```

### 3.5 Utilities Layer

Utilities provide reusable helper functions.

```
utils/
├── generateToken.js # JWT operations
├── apiResponse.js   # Response formatting
├── errors.js        # Custom error classes
├── validation.js    # Input validators
└── seeder.js        # Database seeding
```

---

## 4. Authentication Flow

### JWT-Based Authentication

```
┌─────────┐          ┌─────────┐          ┌─────────┐
│  Client │          │   API   │          │   DB    │
└────┬────┘          └────┬────┘          └────┬────┘
     │                    │                    │
     │  POST /auth/login  │                    │
     │  {email, password} │                    │
     │───────────────────>│                    │
     │                    │                    │
     │                    │  Find user by email│
     │                    │───────────────────>│
     │                    │                    │
     │                    │     User data      │
     │                    │<───────────────────│
     │                    │                    │
     │                    │  Verify password   │
     │                    │  (bcrypt.compare)  │
     │                    │                    │
     │                    │  Generate JWT      │
     │                    │  (expires: 30d)    │
     │                    │                    │
     │   {token, user}    │                    │
     │<───────────────────│                    │
     │                    │                    │
     │  GET /stress/my    │                    │
     │  Bearer <token>    │                    │
     │───────────────────>│                    │
     │                    │                    │
     │                    │  Verify JWT        │
     │                    │  Extract userId    │
     │                    │                    │
     │                    │   Query user data  │
     │                    │───────────────────>│
     │                    │                    │
     │    {stressLogs}    │                    │
     │<───────────────────│                    │
     │                    │                    │
```

### Token Structure

```json
{
  "id": "user_object_id",
  "email": "user@example.com",
  "role": "user",
  "iat": 1705329600,
  "exp": 1707921600,
  "iss": "mental-health-support-app",
  "aud": "mental-health-users"
}
```

---

## 5. Authorization Model

### Role-Based Access Control (RBAC)

```
┌─────────────────────────────────────────────────────────────┐
│                         ROLES                               │
├──────────────────────┬──────────────────────────────────────┤
│        USER          │              ADMIN                   │
├──────────────────────┼──────────────────────────────────────┤
│ ✓ Register/Login     │ ✓ All User permissions               │
│ ✓ Manage profile     │ ✓ View all users                     │
│ ✓ Create stress logs │ ✓ Block/delete users                 │
│ ✓ View own logs      │ ✓ View all stress logs               │
│ ✓ View meditations   │ ✓ View platform analytics            │
│ ✓ Rate meditations   │ ✓ Create/edit meditations            │
│ ✓ View resources     │ ✓ Delete meditations                 │
│ ✗ View other users   │ ✓ Access admin dashboard             │
│ ✗ Admin functions    │                                      │
└──────────────────────┴──────────────────────────────────────┘
```

### Data Isolation

```javascript
// User can only access their own stress logs
const logs = await StressLog.find({ userId: req.user._id });

// Admin can access all logs with user details
const logs = await StressLog.find({}).populate('userId', 'name email');
```

---

## 6. Database Design

### Entity Relationship Diagram

```
┌────────────────────┐       ┌────────────────────┐
│       USER         │       │    STRESS_LOG      │
├────────────────────┤       ├────────────────────┤
│ _id: ObjectId (PK) │       │ _id: ObjectId (PK) │
│ name: String       │       │ userId: ObjectId ──┼──┐
│ email: String (U)  │◄──────┤ stressLevel: Number│  │
│ password: String   │   1:N │ mood: String       │  │
│ role: String       │       │ note: String       │  │
│ isActive: Boolean  │       │ triggers: [String] │  │
│ preferences: Object│       │ activities:[String]│  │
│ createdAt: Date    │       │ date: Date         │  │
│ updatedAt: Date    │       │ createdAt: Date    │  │
└────────────────────┘       └────────────────────┘  │
                                                     │
┌────────────────────┐                               │
│    MEDITATION      │                               │
├────────────────────┤                               │
│ _id: ObjectId (PK) │                               │
│ title: String      │                               │
│ description: String│                               │
│ duration: Number   │                               │
│ audioUrl: String   │                               │
│ category: String   │                               │
│ difficulty: String │                               │
│ tags: [String]     │                               │
│ instructor: Object │                               │
│ isActive: Boolean  │                               │
│ isFeatured: Boolean│                               │
│ viewCount: Number  │                               │
│ averageRating: Num │                               │
│ createdBy: ObjectId┼───────────────────────────────┘
│ createdAt: Date    │
└────────────────────┘
```

### Indexing Strategy

| Collection | Index | Type | Purpose |
|------------|-------|------|---------|
| Users | email | Unique | Fast login lookup |
| Users | role | Single | Role-based queries |
| StressLogs | userId, date | Compound | User's logs by date |
| StressLogs | stressLevel | Single | Analytics queries |
| Meditations | category, isActive | Compound | Category filtering |
| Meditations | title, description, tags | Text | Full-text search |

---

## 7. Security Architecture

### Security Layers

```
┌─────────────────────────────────────────────────────────────┐
│                    SECURITY LAYERS                          │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ 1. TRANSPORT SECURITY (HTTPS/TLS)                     │ │
│  │    - Encrypted communication                          │ │
│  │    - Certificate validation                           │ │
│  └───────────────────────────────────────────────────────┘ │
│                            │                                │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ 2. APPLICATION SECURITY                               │ │
│  │    - Helmet (Security headers)                        │ │
│  │    - CORS (Cross-origin policy)                       │ │
│  │    - Rate limiting (DDoS protection)                  │ │
│  │    - Input validation                                 │ │
│  └───────────────────────────────────────────────────────┘ │
│                            │                                │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ 3. AUTHENTICATION & AUTHORIZATION                     │ │
│  │    - JWT tokens (signed, expiring)                    │ │
│  │    - Password hashing (bcrypt, 12 rounds)             │ │
│  │    - Role-based access control                        │ │
│  └───────────────────────────────────────────────────────┘ │
│                            │                                │
│  ┌───────────────────────────────────────────────────────┐ │
│  │ 4. DATA SECURITY                                      │ │
│  │    - MongoDB injection prevention                     │ │
│  │    - Data isolation (user-specific queries)           │ │
│  │    - Sensitive data exclusion (passwords)             │ │
│  └───────────────────────────────────────────────────────┘ │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Security Headers (Helmet)

```javascript
helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:", "https:"],
      connectSrc: ["'self'"],
      objectSrc: ["'none'"],
      frameSrc: ["'none'"]
    }
  }
})
```

---

## 8. Scalability Considerations

### Horizontal Scaling

```
                    ┌─────────────┐
                    │   Load      │
                    │  Balancer   │
                    └──────┬──────┘
           ┌───────────────┼───────────────┐
           │               │               │
    ┌──────▼──────┐ ┌──────▼──────┐ ┌──────▼──────┐
    │  Instance 1 │ │  Instance 2 │ │  Instance 3 │
    │  (Node.js)  │ │  (Node.js)  │ │  (Node.js)  │
    └──────┬──────┘ └──────┬──────┘ └──────┬──────┘
           │               │               │
           └───────────────┼───────────────┘
                           │
                    ┌──────▼──────┐
                    │  MongoDB    │
                    │  Replica Set│
                    └─────────────┘
```

### Performance Optimizations

1. **Database**
   - Connection pooling (max 10 connections)
   - Indexed queries
   - Lean queries for read operations
   - Aggregation pipelines for analytics

2. **Application**
   - Async/await for non-blocking I/O
   - Response compression
   - Efficient error handling
   - Pagination for large datasets

3. **Caching** (Future)
   - Redis for session storage
   - Cache meditation content
   - Rate limiting with Redis

---

## 9. Monitoring & Logging

### Logging Strategy

```
┌─────────────────────────────────────────────────────────────┐
│                      LOG LEVELS                             │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ERROR   ─────────────────────────  Critical failures       │
│                                                             │
│  WARN    ─────────────────────────  Potential issues        │
│                                                             │
│  INFO    ─────────────────────────  Important events        │
│                                                             │
│  DEBUG   ─────────────────────────  Development details     │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Health Check Endpoint

```javascript
GET /health
{
  "success": true,
  "message": "API is running",
  "timestamp": "2024-01-15T10:30:00.000Z",
  "environment": "production"
}
```

### Metrics to Monitor

- Request latency (p50, p95, p99)
- Error rates by endpoint
- Database connection pool usage
- Rate limit triggers
- Authentication failures

---

## 10. Deployment Architecture

### Docker Deployment

```yaml
# docker-compose.yml
version: '3.8'
services:
  api:
    build: .
    ports:
      - "5000:5000"
    environment:
      - NODE_ENV=production
      - MONGO_URI=mongodb://mongo:27017/mental_health_db
    depends_on:
      - mongo
    
  mongo:
    image: mongo:6
    volumes:
      - mongo_data:/data/db
    
volumes:
  mongo_data:
```

### Production Stack

```
┌─────────────────────────────────────────────────────────────┐
│                     PRODUCTION STACK                        │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│  ┌─────────────────────────────────────────────────────┐   │
│  │              CDN (CloudFlare / AWS CloudFront)      │   │
│  └─────────────────────────────────────────────────────┘   │
│                            │                                │
│  ┌─────────────────────────────────────────────────────┐   │
│  │         Reverse Proxy (Nginx / ALB)                 │   │
│  │         - SSL termination                            │   │
│  │         - Load balancing                             │   │
│  │         - Static file serving                        │   │
│  └─────────────────────────────────────────────────────┘   │
│                            │                                │
│  ┌─────────────────────────────────────────────────────┐   │
│  │         Application Servers (Node.js)               │   │
│  │         - Docker containers                          │   │
│  │         - Auto-scaling                               │   │
│  └─────────────────────────────────────────────────────┘   │
│                            │                                │
│  ┌─────────────────────────────────────────────────────┐   │
│  │         Database (MongoDB Atlas)                    │   │
│  │         - Replica set                                │   │
│  │         - Automated backups                          │   │
│  └─────────────────────────────────────────────────────┘   │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

---

## 11. Future Architecture Considerations

### Microservices Evolution

```
┌─────────────────────────────────────────────────────────────┐
│                 MICROSERVICES ARCHITECTURE                  │
├─────────────────────────────────────────────────────────────┤
│                                                             │
│           ┌──────────────┐    ┌──────────────┐              │
│           │ API Gateway  │────│   Auth       │              │
│           │              │    │   Service    │              │
│           └──────┬───────┘    └──────────────┘              │
│                  │                                          │
│     ┌────────────┼────────────┬──────────────┐              │
│     │            │            │              │              │
│  ┌──▼──┐    ┌───▼───┐   ┌────▼────┐   ┌────▼────┐          │
│  │Stress│    │Medita-│   │Analytics│   │Notifi- │          │
│  │Service│   │tion   │   │Service  │   │cation  │          │
│  │      │    │Service│   │         │   │Service │          │
│  └──────┘    └───────┘   └─────────┘   └────────┘          │
│                                                             │
└─────────────────────────────────────────────────────────────┘
```

### Message Queue Integration

```
API → RabbitMQ/Redis Pub-Sub → Workers
    │
    ├── Email notifications
    ├── Push notifications
    ├── Analytics processing
    └── AI/ML predictions
```

---

## Conclusion

This architecture provides a solid foundation for a mental health support application that is:

- **Secure:** Multiple layers of protection for sensitive health data
- **Scalable:** Can grow from single instance to distributed system
- **Maintainable:** Clean separation of concerns and modular design
- **Extensible:** Easy to add new features and integrations

The modular design allows for future evolution toward microservices architecture as the application scales.
