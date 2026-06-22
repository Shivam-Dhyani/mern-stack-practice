// ============================================================
// server/controllers/userController.js - USER MANAGEMENT
// ============================================================
// WHY THIS FILE EXISTS:
// Handles user profile operations (view, update, delete).
// Separate from authController because auth handles authentication
// (login/register) while this handles user resource management.
//
// ============================================================
// INTERVIEW QUESTIONS:
//
// Q1: Why separate auth and user controllers?
// A: Single Responsibility Principle (SRP). Auth controller handles
//    authentication logic (login, register, tokens).
//    User controller handles user CRUD operations (profile, settings).
//    As the app grows, each controller stays focused and manageable.
//
// Q2: What is the difference between findByIdAndUpdate and find + save?
// A: findByIdAndUpdate:
//    - Single atomic operation
//    - Doesn't trigger pre-save middleware (unless configured)
//    - Good for simple field updates
//    - Uses $set operator internally
//
//    find() + modify + save():
//    - Two operations (find then save)
//    - Triggers ALL middleware (pre-validate, pre-save)
//    - Runs all validators
//    - Better when you need middleware to run (e.g., password hashing)
//
// Q3: What does .lean() do in Mongoose queries?
// A: Returns plain JavaScript objects instead of Mongoose documents.
//    - ~5x faster for large result sets
//    - No Mongoose features (save, isModified, populate, virtuals)
//    - Use when you only need to READ data (API responses)
//    - Don't use when you need to MODIFY and save back to DB
//
// Q4: How would you implement soft delete vs hard delete?
// A: HARD DELETE: Actually removes from database (findByIdAndDelete)
//    - Data is gone forever
//    - Simpler, saves storage
//
//    SOFT DELETE: Mark as deleted (add isDeleted: true field)
//    - Data preserved for audit/recovery
//    - Need to filter deleted records in all queries
//    - Add middleware: schema.pre(/^find/, function() { this.where({isDeleted: false}) })
//    - More complex but safer for important data
// ============================================================

const User = require('../models/User');
const Task = require('../models/Task');

// @desc    Get user profile
// @route   GET /api/users/profile
// @access  Private
const getUserProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PUT /api/users/profile
// @access  Private
const updateUserProfile = async (req, res, next) => {
  try {
    // Only allow updating specific fields (whitelist approach)
    // This prevents users from modifying fields like 'role' or 'password'
    const allowedUpdates = ['name', 'email', 'avatar'];
    const updates = {};

    // Only include fields that are in the allowed list
    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        updates[field] = req.body[field];
      }
    });

    const user = await User.findByIdAndUpdate(req.user._id, updates, {
      new: true, // Return updated document
      runValidators: true, // Validate the update
    });

    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }

    res.json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete user account and all their tasks
// @route   DELETE /api/users/profile
// @access  Private
const deleteUserAccount = async (req, res, next) => {
  try {
    // Delete all tasks belonging to this user first
    await Task.deleteMany({ user: req.user._id });

    // Delete the user
    await User.findByIdAndDelete(req.user._id);

    res.json({
      success: true,
      message: 'Account and all associated tasks have been deleted',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all users (Admin only)
// @route   GET /api/users
// @access  Private/Admin
const getAllUsers = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const [users, total] = await Promise.all([
      User.find().skip(skip).limit(limit).lean(),
      User.countDocuments(),
    ]);

    res.json({
      success: true,
      data: users,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getUserProfile,
  updateUserProfile,
  deleteUserAccount,
  getAllUsers,
};
