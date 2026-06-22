// ============================================================
// server/middleware/errorMiddleware.js - CENTRALIZED ERROR HANDLING
// ============================================================
// WHY THIS FILE EXISTS:
// Instead of handling errors in every route/controller with try-catch,
// we use a centralized error handler. Any error thrown or passed to
// next(error) ends up here. This ensures consistent error responses
// and reduces code duplication.
//
// ============================================================
// INTERVIEW QUESTIONS:
//
// Q1: How does Express error handling work?
// A: Express has a special middleware signature with 4 parameters:
//    (err, req, res, next). When any middleware calls next(error) or
//    throws an error, Express skips all normal middleware and jumps
//    to the first error-handling middleware.
//    IMPORTANT: Error middleware must have exactly 4 parameters,
//    otherwise Express treats it as normal middleware.
//
// Q2: What is the difference between operational and programming errors?
// A: OPERATIONAL errors: Expected, recoverable issues.
//    - User sends invalid input
//    - Database connection timeout
//    - Third-party API failure
//    - File not found
//    Handle these gracefully with proper error messages.
//
//    PROGRAMMING errors: Bugs in code.
//    - TypeError, ReferenceError
//    - Accessing property of undefined
//    - Using wrong variable name
//    These should be fixed in code, not handled at runtime.
//
// Q3: Why not just use try-catch in every controller?
// A: You can, but it leads to:
//    - Code duplication (same error handling logic everywhere)
//    - Inconsistent error response formats
//    - Easy to forget in some controllers
//    A centralized handler solves all these. We still use try-catch
//    but pass errors to next() which routes them here.
//
// Q4: What HTTP status codes should a backend developer know?
// A: 200 OK - Success
//    201 Created - Resource created (POST success)
//    204 No Content - Success with no body (DELETE)
//    400 Bad Request - Invalid input/validation failure
//    401 Unauthorized - Not authenticated
//    403 Forbidden - Authenticated but not authorized
//    404 Not Found - Resource doesn't exist
//    409 Conflict - Duplicate resource (e.g., email already exists)
//    422 Unprocessable Entity - Valid syntax but semantic errors
//    429 Too Many Requests - Rate limit exceeded
//    500 Internal Server Error - Server bug
//    502 Bad Gateway - Upstream server error
//    503 Service Unavailable - Server overloaded/maintenance
//
// Q5: Should you send stack traces in production?
// A: NEVER. Stack traces reveal:
//    - File paths and directory structure
//    - Library versions (attackers look for known vulnerabilities)
//    - Internal logic and variable names
//    Only send stack traces in development for debugging.
// ============================================================

// 404 handler - No route matched the request
const notFound = (req, res, next) => {
  const error = new Error(`Not Found - ${req.originalUrl}`);
  res.status(404);
  next(error); // Pass to error handler below
};

// Centralized error handler
// MUST have 4 parameters (err, req, res, next) - Express uses
// the parameter count to identify this as an error handler
const errorHandler = (err, req, res, next) => {
  // Sometimes errors come with status 200 (default), fix that
  let statusCode = res.statusCode === 200 ? 500 : res.statusCode;
  let message = err.message;

  // ============================================================
  // HANDLE SPECIFIC MONGOOSE/MONGODB ERRORS
  // ============================================================

  // Mongoose CastError - Invalid ObjectId format
  // Example: GET /api/tasks/invalid-id-here
  if (err.name === 'CastError' && err.kind === 'ObjectId') {
    statusCode = 400;
    message = 'Invalid ID format';
  }

  // Mongoose ValidationError - Schema validation failed
  // Example: POST /api/tasks with missing required fields
  if (err.name === 'ValidationError') {
    statusCode = 400;
    // Extract all validation error messages
    message = Object.values(err.errors)
      .map((val) => val.message)
      .join(', ');
  }

  // MongoDB Duplicate Key Error (code 11000)
  // Example: Registering with an email that already exists
  if (err.code === 11000) {
    statusCode = 409;
    const field = Object.keys(err.keyValue)[0];
    message = `Duplicate value for '${field}' - this ${field} already exists`;
  }

  // JWT Errors (backup - also handled in auth middleware)
  if (err.name === 'JsonWebTokenError') {
    statusCode = 401;
    message = 'Invalid token';
  }

  if (err.name === 'TokenExpiredError') {
    statusCode = 401;
    message = 'Token expired';
  }

  // Send error response
  res.status(statusCode).json({
    success: false,
    message,
    // Only include stack trace in development
    stack: process.env.NODE_ENV === 'production' ? undefined : err.stack,
  });
};

module.exports = { notFound, errorHandler };
