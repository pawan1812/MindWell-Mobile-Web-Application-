# Mental Health App - Frontend

The user interface for the Mental Health Support App, built with React and Vite.

## 🚀 Setup & Installation

1.  **Install Dependencies**
    ```bash
    npm install
    ```

2.  **Environment Setup**
    The app connects to the backend at `http://localhost:5000` by default. 
    To customize, create a `.env` file:
    ```env
    VITE_API_URL=http://localhost:5000/api
    ```

3.  **Run Development Server**
    ```bash
    npm run dev
    ```
    The app will be available at `http://localhost:5173`.

## 📦 Build for Production

1.  **Build the App**
    ```bash
    npm run build
    ```
    This creates an optimized production build in the `dist` folder.

2.  **Preview Production Build**
    ```bash
    npm run preview
    ```

## 🧩 Key Components

- **Pages**:
  - `Login.jsx` / `Register.jsx`: Authentication
  - `Dashboard.jsx`: User overview and charts
  - `Meditation.jsx`: Audio player and library
  - `StressLog.jsx`: Form for daily logging

- **Context**:
  - `AuthContext`: Manages user session
  - `ThemeContext`: Handles Dark/Light mode

## 🎨 Styling

The project uses standard CSS with CSS variables for theming. Main styles are located in `src/index.css`.
