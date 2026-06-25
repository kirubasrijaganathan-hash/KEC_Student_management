# React & Express Student CRUD Portal

A full-stack Student CRUD (Create, Read, Update, Delete) portal featuring a premium glassmorphic dark-theme UI.

## Features
- **Dynamic Stats Dashboard**: Total students count, average student age, and database online/offline indicator.
- **Glassmorphic React UI**: Designed using modern styling with smooth transitions, animated modals, and floating notification toasts.
- **Auto DB Fallback**: Tries to connect to a local MongoDB server using Mongoose. If MongoDB is not active or unavailable, it automatically switches to a local file system database (`server/data/students.json`) to ensure the application starts immediately without any database setup required.
- **Full CRUD Support**: Add, view, edit, and delete student records (Name, Age, Email) with form validations.
- **Search & Sort**: Filter students dynamically by name, email, or age, and sort by name, age, or date added.

---

## Getting Started

### Prerequisites
- [Node.js](https://nodejs.org/) (v16 or higher)
- Optional: [MongoDB](https://www.mongodb.com/) running locally on `mongodb://127.0.0.1:27017/student_db`

### Installation
1. Open a terminal in the project root directory (`c:\student1`).
2. Install all dependencies (root, frontend client, and backend server) in one command:
   ```bash
   npm run install-all
   ```

### Running the Application
To launch both the React frontend and Express backend concurrently:
```bash
npm run dev
```

Once running:
- **React Frontend**: [http://localhost:5173](http://localhost:5173)
- **Express Backend**: [http://localhost:5000](http://localhost:5000)

---

## API Endpoints
- `GET /api/status` - Get backend & database connection status.
- `GET /api/students` - Get all student records.
- `POST /api/students` - Create a student (requires name, age, email).
- `PUT /api/students/:id` - Edit a student's information by ID.
- `DELETE /api/students/:id` - Delete a student record by ID.
