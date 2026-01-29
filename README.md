# MindWell 🧠

MindWell is a comprehensive Mental Health Support application designed to help users track their wellness journey, manage stress, and practice mindfulness. Built with a robust Node.js backend and a modern React Native (Expo) mobile frontend.

## 🚀 Features

### For Users
- **Wellness Journey Dashboard**: Real-time stats on average stress, check-ins, and meditation progress.
- **Stress Tracker**: Log daily stress levels and moods with interactive trend analysis.
- **Meditation Excellence**: A full-featured audio player for guided meditation sessions.
- **Resource Center**: Access to professional support, self-care guides, and emergency contacts.
- **Enhanced Profiles**: Secure profile management with date of birth pickers and password protection.

### For Administrators
- **Administrative Dashboard**: Overview of system-wide metrics and user activity.
- **User Management**: Ability to view, block, or delete users.
- **Content Management**: Create, edit, and feature meditation sessions directly from the app.
- **System Analytics**: Deep insights into platform stress trends and mood distributions.

## 🛠 Tech Stack

- **Frontend**: React Native, Expo, Lucide Icons, Expo Router, Linear Gradient.
- **Backend**: Node.js, Express, Mongoose (MongoDB).
- **Security**: JWT Authentication, Bcrypt password hashing, Admin Audit Logging.

## 📦 Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB installed and running locally on port 27017
- Expo Go app installed on your mobile device (for testing)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd "Mental Health Support Mobile App"
   ```

2. **Setup Backend**
   ```bash
   cd backend
   npm install
   # Create a .env file based on .env.example
   npm start
   ```

3. **Setup Database (Optional - Seeding)**
   ```bash
   cd ../database
   # Ensure mongod is running
   mongoimport --db mental-health-app --collection meditations --file meditations.json --jsonArray
   ```

4. **Setup Mobile Frontend**
   ```bash
   # From root directory
   npm install
   npx expo start
   ```

## 📱 Mobile Preview
Scan the QR code in your terminal using the Expo Go app (Android) or Camera app (iOS) to start the application.

## 🔑 Admin Access
To access the Admin Panel, navigate to your Profile screen. If your account has the `admin` role, an "Admin Panel" link will be visible under Account Settings.

## 📄 License
This project is licensed under the MIT License.
