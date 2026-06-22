# MERN Stack Interview Prep - Task Manager

A full-stack Task Management application built to learn and practice MERN stack concepts for interviews. Every backend file contains detailed comments explaining:
- **Why** the file exists
- **What** patterns it demonstrates  
- **Interview Q&A** related to that topic

## Tech Stack
- **MongoDB** + Mongoose (Database + ODM)
- **Express.js** (Backend framework)
- **React** (Frontend)
- **Node.js** (Runtime)

## Features
- JWT Authentication (register, login, protected routes)
- Role-Based Access Control (user, admin)
- Full CRUD for tasks with filtering, sorting, pagination
- Task statistics with MongoDB Aggregation Pipeline
- Input validation (express-validator)
- Rate limiting, Helmet security headers, CORS
- Centralized error handling

## Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB (local or [MongoDB Atlas](https://www.mongodb.com/cloud/atlas) free tier)

### Setup
```bash
# 1. Install dependencies
npm run install-all

# 2. Create .env file (copy from .env.example)
cp .env.example .env
# Edit .env with your MongoDB URI and JWT secret

# 3. Seed the database (optional)
npm run seed

# 4. Run development servers
npm run dev
```

### Test Accounts (after seeding)
- **User:** john@example.com / password123
- **Admin:** admin@example.com / admin123

## Project Structure
```
server/
├── index.js              # Entry point
├── config/db.js          # MongoDB connection
├── models/               # Mongoose schemas
├── controllers/          # Business logic
├── middleware/            # Auth, validation, errors, rate limiting
├── routes/               # API endpoint definitions
├── utils/                # Reusable helpers
└── seeds/                # Database seeders

client/
├── src/
│   ├── components/       # Reusable UI components
│   ├── pages/            # Page components
│   ├── context/          # React Context (auth state)
│   ├── hooks/            # Custom hooks
│   └── services/         # API service layer
```

## API Endpoints

### Auth
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| POST | /api/auth/register | Register new user | Public |
| POST | /api/auth/login | Login | Public |
| GET | /api/auth/me | Get current user | Private |
| PUT | /api/auth/update-password | Change password | Private |

### Tasks
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | /api/tasks | List tasks (filter/sort/paginate) | Private |
| POST | /api/tasks | Create task | Private |
| GET | /api/tasks/stats | Get task statistics | Private |
| GET | /api/tasks/:id | Get single task | Private |
| PUT | /api/tasks/:id | Update task | Private |
| DELETE | /api/tasks/:id | Delete task | Private |

### Users
| Method | Endpoint | Description | Access |
|--------|----------|-------------|--------|
| GET | /api/users/profile | Get profile | Private |
| PUT | /api/users/profile | Update profile | Private |
| DELETE | /api/users/profile | Delete account | Private |
| GET | /api/users | List all users | Admin |

## Study Order
1. `server/index.js` — understand the entry point and middleware chain
2. `server/config/db.js` — MongoDB connection
3. `server/models/User.js` — schemas, hooks, methods
4. `server/models/Task.js` — references, indexes, virtuals
5. `server/middleware/authMiddleware.js` — JWT auth and RBAC
6. `server/middleware/validate.js` — input validation
7. `server/middleware/errorMiddleware.js` — error handling patterns
8. `server/controllers/authController.js` — auth flow
9. `server/controllers/taskController.js` — CRUD + aggregation
10. `server/routes/taskRoutes.js` — RESTful routing
11. `INTERVIEW_GUIDE.md` — comprehensive Q&A review
