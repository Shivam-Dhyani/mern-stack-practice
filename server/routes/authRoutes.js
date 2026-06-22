// ============================================================
// server/routes/authRoutes.js - AUTHENTICATION ROUTES
// ============================================================
// WHY THIS FILE EXISTS:
// Defines URL endpoints for authentication operations.
// Routes act as the "wiring" - they connect URLs to controller functions
// and chain middleware (validation, auth checks) in between.
//
// WHY A routes/ FOLDER:
// Separates routing logic from business logic.
// Routes define: "POST /api/auth/login goes to the login controller"
// Controllers define: "the login function checks credentials and returns a token"
// This separation makes the API structure clear at a glance.
//
// ============================================================
// INTERVIEW QUESTIONS:
//
// Q1: What is Express Router and why use it?
// A: Router is a mini-app that handles routes for a specific path prefix.
//    Benefits:
//    - Modular route organization (auth routes, task routes, etc.)
//    - Each router file is independent and testable
//    - Can apply middleware to specific groups of routes
//    - Keeps index.js clean
//    Without Router, all routes would be in one giant file.
//
// Q2: What is the middleware chain pattern?
// A: Multiple middleware functions run in sequence for a single route.
//    router.post('/login', validateLogin, authLimiter, login)
//    Flow: validateLogin -> authLimiter -> login
//    If any middleware calls res.send() or doesn't call next(),
//    the chain stops (short-circuits).
//
// Q3: What is route grouping and why is it useful?
// A: Grouping related routes under a prefix (/api/auth/*).
//    Benefits: Clear API structure, shared middleware per group,
//    versioning (/api/v1/auth, /api/v2/auth), access control per group.
//
// Q4: How do you version an API?
// A: Common strategies:
//    - URL path: /api/v1/tasks, /api/v2/tasks (most common, clearest)
//    - Header: Accept: application/vnd.myapp.v1+json
//    - Query param: /api/tasks?version=1
//    In Express: app.use('/api/v1', v1Routes); app.use('/api/v2', v2Routes);
// ============================================================

const express = require('express');
const router = express.Router();

const {
  register,
  login,
  getMe,
  updatePassword,
} = require('../controllers/authController');
const { protect } = require('../middleware/authMiddleware');
const { validateRegister, validateLogin } = require('../middleware/validate');
const { authLimiter } = require('../middleware/rateLimiter');

// Public routes (no authentication needed)
router.post('/register', authLimiter, validateRegister, register);
router.post('/login', authLimiter, validateLogin, login);

// Protected routes (authentication required)
router.get('/me', protect, getMe);
router.put('/update-password', protect, updatePassword);

module.exports = router;
