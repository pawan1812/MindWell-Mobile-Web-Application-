# Mental Health App - Backend API

The RESTful API server for the Mental Health Support App, built with Node.js and Express.

## 🚀 Setup & Installation

1.  **Install Dependencies**
    ```bash
    npm install
    ```

2.  **Environment Variables**
    Create a `.env` file in this directory with the following content:
    ```env
    PORT=5000
    MONGO_URI=mongodb://localhost:27017/mental_health_db
    JWT_SECRET=your_jwt_secret_key_here
    NODE_ENV=development
    
    # Optional: Admin Setup
    ADMIN_EMAIL=admin@mentalhealthapp.com
    ADMIN_PASSWORD=Admin@123456
    ```

3.  **Database Seeding**
    Populate your MongoDB database with initial users and meditation tracks:
    ```bash
    npm run seed
    ```
    *This creates default admin/user accounts and imports meditation content with valid audio URLs.*

4.  **Run Server**
    ```bash
    # Development mode (with nodemon)
    npm run dev

    # Production mode
    npm start
    ```

## 📂 Folder Structure

- `config/`: Database connection configuration
- `controllers/`: Logic for handling API requests
- `middleware/`: Auth and error handling middleware
- `models/`: Mongoose schemas (User, Meditation, StressLog)
- `routes/`: API route definitions
- `utils/`: Helper scripts (including `seeder.js`)

## 🔑 API Endpoints

### Auth
- `POST /api/auth/register` - Register a new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user profile

### Meditations
- `GET /api/meditations` - Get all meditations
- `POST /api/meditations` - Create a meditation (Admin)

### Stress Logs
- `GET /api/stress-logs` - Get user's stress logs
- `POST /api/stress-logs` - Create a new log

## 🧪 Testing

Run the test suite (if configured):
```bash
npm test
```
