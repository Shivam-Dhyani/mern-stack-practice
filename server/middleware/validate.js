// ============================================================
// server/middleware/validate.js - REQUEST VALIDATION MIDDLEWARE
// ============================================================
// WHY THIS FILE EXISTS:
// Validates incoming request data BEFORE it reaches controllers.
// Uses express-validator library for declarative validation rules.
// This prevents invalid data from reaching your database and
// provides clear error messages to the client.
//
// ============================================================
// INTERVIEW QUESTIONS:
//
// Q1: Why validate on the server even if you validate on the client?
// A: Client-side validation can be bypassed (Postman, curl, browser devtools).
//    NEVER trust client input. Server validation is the real security boundary.
//    Client validation = better UX (instant feedback).
//    Server validation = security (data integrity).
//    Always do BOTH, but server-side is mandatory.
//
// Q2: What is input sanitization vs validation?
// A: VALIDATION: Check if input meets rules (is it an email? is it > 6 chars?)
//    SANITIZATION: Clean/transform input (trim spaces, escape HTML, lowercase email)
//    Both are important:
//    - Validate to reject bad data
//    - Sanitize to prevent XSS and normalize data
//    Example: trim() removes spaces, escape() converts <script> to &lt;script&gt;
//
// Q3: What are common security vulnerabilities from unvalidated input?
// A: - SQL/NoSQL Injection: Malicious queries through input
//    - XSS (Cross-Site Scripting): Injecting scripts through input
//    - Buffer Overflow: Sending extremely large payloads
//    - Path Traversal: Using ../../ to access system files
//    - Command Injection: Executing system commands through input
//    Validation is the first line of defense against all of these.
//
// Q4: What is the express-validator library?
// A: A set of express middleware functions wrapping validator.js.
//    It provides: body(), param(), query() for different input sources.
//    Validation chain: body('email').isEmail().normalizeEmail()
//    Results collected with validationResult(req).
// ============================================================

const { body, param, query, validationResult } = require('express-validator');

// ============================================================
// VALIDATION RESULT HANDLER
// ============================================================
// Checks for validation errors and returns them as a response.
// Used as the last middleware in a validation chain.
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((err) => ({
        field: err.path,
        message: err.msg,
      })),
    });
  }

  next();
};

// ============================================================
// VALIDATION RULES - Reusable validation chains
// ============================================================

// Registration validation
const validateRegister = [
  body('name')
    .trim()
    .notEmpty()
    .withMessage('Name is required')
    .isLength({ min: 2, max: 50 })
    .withMessage('Name must be between 2 and 50 characters'),

  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(), // Sanitize: lowercase + remove dots in gmail

  body('password')
    .notEmpty()
    .withMessage('Password is required')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters')
    .matches(/\d/)
    .withMessage('Password must contain at least one number'),

  handleValidationErrors,
];

// Login validation
const validateLogin = [
  body('email')
    .trim()
    .notEmpty()
    .withMessage('Email is required')
    .isEmail()
    .withMessage('Please provide a valid email')
    .normalizeEmail(),

  body('password').notEmpty().withMessage('Password is required'),

  handleValidationErrors,
];

// Task creation validation
const validateCreateTask = [
  body('title')
    .trim()
    .notEmpty()
    .withMessage('Task title is required')
    .isLength({ max: 100 })
    .withMessage('Title cannot exceed 100 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),

  body('status')
    .optional()
    .isIn(['todo', 'in-progress', 'done'])
    .withMessage('Status must be todo, in-progress, or done'),

  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium, or high'),

  body('dueDate')
    .optional({ nullable: true })
    .isISO8601()
    .withMessage('Due date must be a valid date'),

  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),

  handleValidationErrors,
];

// Task update validation (all fields optional)
const validateUpdateTask = [
  body('title')
    .optional()
    .trim()
    .notEmpty()
    .withMessage('Title cannot be empty')
    .isLength({ max: 100 })
    .withMessage('Title cannot exceed 100 characters'),

  body('description')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Description cannot exceed 500 characters'),

  body('status')
    .optional()
    .isIn(['todo', 'in-progress', 'done'])
    .withMessage('Status must be todo, in-progress, or done'),

  body('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Priority must be low, medium, or high'),

  body('dueDate')
    .optional({ nullable: true })
    .isISO8601()
    .withMessage('Due date must be a valid date'),

  body('tags')
    .optional()
    .isArray()
    .withMessage('Tags must be an array'),

  handleValidationErrors,
];

// Validate MongoDB ObjectId in URL params
const validateObjectId = [
  param('id').isMongoId().withMessage('Invalid ID format'),
  handleValidationErrors,
];

// Validate query parameters for task listing
const validateTaskQuery = [
  query('page')
    .optional()
    .isInt({ min: 1 })
    .withMessage('Page must be a positive integer'),

  query('limit')
    .optional()
    .isInt({ min: 1, max: 100 })
    .withMessage('Limit must be between 1 and 100'),

  query('status')
    .optional()
    .isIn(['todo', 'in-progress', 'done'])
    .withMessage('Invalid status filter'),

  query('priority')
    .optional()
    .isIn(['low', 'medium', 'high'])
    .withMessage('Invalid priority filter'),

  query('sortBy')
    .optional()
    .isIn(['createdAt', 'dueDate', 'priority', 'title'])
    .withMessage('Invalid sort field'),

  query('order')
    .optional()
    .isIn(['asc', 'desc'])
    .withMessage('Order must be asc or desc'),

  handleValidationErrors,
];

module.exports = {
  validateRegister,
  validateLogin,
  validateCreateTask,
  validateUpdateTask,
  validateObjectId,
  validateTaskQuery,
};
