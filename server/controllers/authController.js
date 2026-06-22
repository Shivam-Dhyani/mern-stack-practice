// ============================================================
// server/controllers/authController.js - AUTHENTICATION LOGIC
// ============================================================
// WHY THIS FILE EXISTS:
// Controllers contain the business logic for handling requests.
// They receive the request, interact with models/database,
// and send back the response. This is the "C" in MVC.
//
// WHY A controllers/ FOLDER:
// Separating route definitions from business logic keeps code clean.
// Routes define WHAT URL triggers WHAT function.
// Controllers define WHAT HAPPENS when that function runs.
// This makes both routes and logic easier to test and maintain.
//
// ============================================================
// INTERVIEW QUESTIONS:
//
// Q1: Explain the complete authentication flow in this application.
// A: REGISTRATION FLOW:
//    1. Client sends POST /api/auth/register with { name, email, password }
//    2. Server validates input (express-validator middleware)
//    3. Check if email already exists in DB
//    4. Create new user (password hashed by pre-save hook in model)
//    5. Generate JWT token with user's ID
//    6. Return token + user data to client
//
//    LOGIN FLOW:
//    1. Client sends POST /api/auth/login with { email, password }
//    2. Server validates input
//    3. Find user by email (explicitly select password field)
//    4. Compare entered password with hashed password (bcrypt.compare)
//    5. If match, generate new JWT token
//    6. Return token + user data
//
//    PROTECTED ROUTE FLOW:
//    1. Client sends request with header: Authorization: Bearer <token>
//    2. protect middleware extracts and verifies token
//    3. Finds user from token's ID, attaches to req.user
//    4. Request proceeds to controller with req.user available
//
// Q2: What is the principle of least privilege in API responses?
// A: Only return the minimum data needed. Don't send password hash,
//    internal IDs, or sensitive fields in responses.
//    Use select('-password') or pick specific fields to return.
//
// Q3: How would you implement "forgot password" functionality?
// A: 1. User enters email
//    2. Generate a random reset token (crypto.randomBytes)
//    3. Hash the token, store in DB with expiry (10 min)
//    4. Send unhashed token to user's email as a link
//    5. User clicks link, enters new password
//    6. Server hashes the URL token, finds matching DB record
//    7. If valid and not expired, update password
//
// Q4: What is token refresh and why is it needed?
// A: Short-lived access tokens (15 min) + long-lived refresh tokens (7 days).
//    When access token expires, client uses refresh token to get a new one
//    WITHOUT re-entering credentials. This limits damage if access token
//    is stolen (only valid 15 min) while keeping good UX.
//
// Q5: How do you handle concurrent requests during token refresh?
// A: Use a request queue. When token expires:
//    1. First request triggers refresh
//    2. Queue subsequent requests
//    3. Once new token arrives, replay queued requests
//    Libraries like axios-auth-refresh handle this automatically.
// ============================================================

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// Helper: Generate JWT Token
const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRE || '7d',
  });
};

// @desc    Register a new user
// @route   POST /api/auth/register
// @access  Public
const register = async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({
        success: false,
        message: 'A user with this email already exists',
      });
    }

    // Create user (password hashed automatically by pre-save hook)
    const user = await User.create({ name, email, password });

    // Generate token
    const token = generateToken(user._id);

    // Send response (note: password not included due to select: false)
    res.status(201).json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token,
      },
    });
  } catch (error) {
    next(error); // Pass to error handler middleware
  }
};

// @desc    Login user
// @route   POST /api/auth/login
// @access  Public
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Find user and explicitly include password field
    // (select: false in schema excludes it by default)
    const user = await User.findOne({ email }).select('+password');

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    // Check password using instance method defined in model
    const isMatch = await user.matchPassword(password);

    if (!isMatch) {
      // Use same message as "user not found" to prevent email enumeration
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password',
      });
    }

    const token = generateToken(user._id);

    res.json({
      success: true,
      data: {
        _id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        token,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current logged-in user
// @route   GET /api/auth/me
// @access  Private (requires token)
const getMe = async (req, res, next) => {
  try {
    // req.user was set by the protect middleware
    const user = await User.findById(req.user._id);

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update password
// @route   PUT /api/auth/update-password
// @access  Private
const updatePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;

    // Get user with password
    const user = await User.findById(req.user._id).select('+password');

    // Verify current password
    const isMatch = await user.matchPassword(currentPassword);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Current password is incorrect',
      });
    }

    // Update password (pre-save hook will hash it)
    user.password = newPassword;
    await user.save();

    // Generate new token (old one still works but good practice to refresh)
    const token = generateToken(user._id);

    res.json({
      success: true,
      message: 'Password updated successfully',
      data: { token },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  register,
  login,
  getMe,
  updatePassword,
};
