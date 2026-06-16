# Hostel Grievance Portal

A full-stack web application for managing hostel facility complaints. Students submit maintenance complaints with image evidence, track their status, and communicate with administrators through a threaded comment system.

## Tech Stack

**Backend**
- Node.js + Express 5
- MongoDB + Mongoose 9
- JWT authentication (jsonwebtoken)
- Multer (image uploads)
- Nodemailer (email notifications)
- Helmet + express-rate-limit (security)

**Frontend**
- React 18 + Vite
- React Router v6
- Tailwind CSS
- Axios
- Recharts (analytics)

## Features

- Role-based authentication (Student / Admin) with JWT
- Student dashboard: submit complaints, track status, search and filter
- Admin dashboard: manage all complaints with three-way filter, update status, analytics charts
- Image evidence upload (JPEG/PNG/GIF, max 5 MB)
- Threaded comment system on each complaint
- Token-based password reset with email notification
- Dual-layer input validation (frontend + backend)
- Analytics: complaints by status, by category, and monthly trend charts
- Security: JWT auth, bcrypt (salt 12), Helmet headers, rate limiting on auth routes

## Project Structure

```
grievance-portal/
  backend/               Express REST API
    app.js               Entry point
    models/              Mongoose schemas
    routes/              API route handlers
    middleware/          JWT auth middleware
    uploads/             Multer image storage
    seed.js              Seed default users
  frontend/              React SPA
    src/
      context/           AuthContext (JWT storage)
      services/          Axios instance
      pages/             Route-level page components
      components/        Reusable UI components
```

## Getting Started

### Prerequisites
- Node.js 18+
- MongoDB running locally on port 27017

### 1. Backend Setup

```bash
cd backend
npm install
cp .env.example .env
# Edit .env with your values
node seed.js          # Create default users
npm run dev           # Runs on http://localhost:5000
```

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev           # Runs on http://localhost:5173
```

### Default Accounts

| Role    | Username | Password   |
|---------|----------|------------|
| Admin   | admin    | admin123   |
| Student | student  | student123 |

### API Endpoints

| Method | Endpoint                        | Auth     | Description                  |
|--------|---------------------------------|----------|------------------------------|
| POST   | /api/auth/register              | Public   | Student registration         |
| POST   | /api/auth/login                 | Public   | Login, returns JWT           |
| GET    | /api/auth/me                    | JWT      | Get current user             |
| POST   | /api/auth/forgot-password       | Public   | Request password reset       |
| POST   | /api/auth/reset-password/:token | Public   | Reset password with token    |
| GET    | /api/complaints                 | JWT      | List complaints (filtered by role) |
| POST   | /api/complaints                 | Student  | Submit new complaint         |
| GET    | /api/complaints/:id             | JWT      | Get complaint + comments     |
| PATCH  | /api/complaints/:id/status      | Admin    | Update complaint status      |
| DELETE | /api/complaints/:id             | JWT      | Delete complaint (ownership check) |
| POST   | /api/complaints/:id/comments    | JWT      | Post comment on complaint    |
| GET    | /api/analytics                  | Admin    | Analytics data               |

## Environment Variables

See `backend/.env.example` for all required variables including MongoDB URI, JWT secret, and optional Nodemailer config for email notifications.

## License

MIT
