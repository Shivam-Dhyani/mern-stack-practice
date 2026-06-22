// ============================================================
// server/routes/userRoutes.js - USER MANAGEMENT ROUTES
// ============================================================
// WHY THIS FILE EXISTS:
// Handles user profile operations. Demonstrates role-based
// access control (admin-only routes).
//
// ============================================================
// INTERVIEW QUESTIONS:
//
// Q1: What is the principle behind "protect then authorize"?
// A: Two-step security check:
//    Step 1 (protect): Is the user authenticated? (valid JWT)
//    Step 2 (authorize): Does the user have the right role/permission?
//    You MUST authenticate first - you can't check permissions
//    of an unknown user. That's why protect always comes first.
//
// Q2: How would you add more granular permissions?
// A: Instead of just roles, use a permissions array:
//    user.permissions = ['read:tasks', 'write:tasks', 'delete:own-tasks']
//    admin.permissions = ['read:tasks', 'write:tasks', 'delete:any-tasks', 'manage:users']
//    Then check: if (!user.permissions.includes('delete:any-tasks')) return 403;
//    Or use libraries like CASL or accesscontrol for complex permission logic.
//
// Q3: What is middleware composition?
// A: Combining multiple middleware to create complex behavior:
//    [protect, authorize('admin')] means:
//    1. Check if logged in (protect)
//    2. Check if role is admin (authorize)
//    If either fails, the request is rejected.
//    This is cleaner than putting all logic in one big middleware.
// ============================================================

const express = require('express');
const router = express.Router();

const {
  getUserProfile,
  updateUserProfile,
  deleteUserAccount,
  getAllUsers,
} = require('../controllers/userController');
const { protect, authorize } = require('../middleware/authMiddleware');

// All user routes require authentication
router.use(protect);

// Current user's profile operations
router
  .route('/profile')
  .get(getUserProfile)
  .put(updateUserProfile)
  .delete(deleteUserAccount);

// Admin-only routes
router.get('/', authorize('admin'), getAllUsers);

module.exports = router;
