// ============================================================
// server/middleware/authMiddleware.js - AUTHENTICATION MIDDLEWARE
// ============================================================
// WHY THIS FILE EXISTS:
// Protects routes from unauthorized access. This middleware
// verifies the JWT token sent in the request header.
// Without valid authentication, the request is rejected.
//
// WHY A middleware/ FOLDER:
// Middleware functions sit between the request and response.
// They process, validate, transform, or reject requests before
// they reach your route handlers. Keeping them in a dedicated folder
// makes them reusable across different routes.
//
// ============================================================
// INTERVIEW QUESTIONS:
//
// Q1: What is JWT (JSON Web Token) and how does it work?
// A: JWT is a self-contained token for securely transmitting info.
//    Structure: Header.Payload.Signature (3 parts, base64 encoded)
//    - Header: algorithm (HS256) and token type (JWT)
//    - Payload: claims (user data like id, email, role, exp)
//    - Signature: HMACSHA256(header + payload, secret)
//    Server creates token on login, client sends it in subsequent requests.
//    Server verifies signature to ensure token wasn't tampered with.
//
// Q2: JWT vs Session-based Authentication?
// A: SESSION-BASED:
//    - Server stores session in memory/DB/Redis
//    - Client gets a session ID cookie
//    - Stateful (server must remember sessions)
//    - Harder to scale (need shared session store)
//    - Easy to invalidate (delete session)
//
//    JWT-BASED:
//    - Server doesn't store anything (stateless)
//    - Client stores token (localStorage/cookie)
//    - Easy to scale (any server can verify)
//    - Hard to invalidate (can't "log out" a token)
//    - Bigger payload than session ID
//    Use JWT for: APIs, microservices, mobile apps.
//    Use sessions for: traditional web apps, when you need instant revocation.
//
// Q3: Where should JWT be stored on the client?
// A: Option 1: httpOnly cookie (RECOMMENDED)
//    - Can't be accessed by JavaScript (XSS-safe)
//    - Automatically sent with requests
//    - Vulnerable to CSRF (mitigate with SameSite, CSRF tokens)
//
//    Option 2: localStorage
//    - Easy to use
//    - Vulnerable to XSS attacks (JS can read it)
//    - Must manually attach to requests
//
//    Option 3: In-memory (variable)
//    - Most secure against XSS
//    - Lost on page refresh
//    - Good with refresh token rotation
//
// Q4: What is the Bearer token scheme?
// A: An HTTP authentication scheme defined in RFC 6750.
//    Format: Authorization: Bearer <token>
//    "Bearer" means "the bearer of this token is authorized."
//    It's the standard way to send JWTs in HTTP headers.
//
// Q5: What is Role-Based Access Control (RBAC)?
// A: A method of restricting access based on user roles.
//    Users are assigned roles (admin, user, editor).
//    Each role has specific permissions.
//    Middleware checks if user's role has required permission.
//    More scalable than per-user permissions.
//
// Q6: What is the difference between Authentication and Authorization?
// A: Authentication: "Who are you?" (login, verify identity)
//    Authorization: "What can you do?" (permissions, roles)
//    First authenticate, then authorize.
//    401 = Not authenticated, 403 = Not authorized (authenticated but no permission).
// ============================================================

const jwt = require('jsonwebtoken');
const User = require('../models/User');

// ============================================================
// PROTECT MIDDLEWARE - Verify JWT Token
// ============================================================
// Usage: router.get('/protected-route', protect, controller)
// This checks if the request has a valid JWT token.
const protect = async (req, res, next) => {
  let token;

  // Check for token in Authorization header
  // Format: "Bearer eyJhbGciOiJIUzI1NiIs..."
  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized - no token provided',
    });
  }

  try {
    // Verify token - throws error if invalid or expired
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    // Attach user to request object (excluding password)
    // This makes req.user available in all subsequent middleware/controllers
    req.user = await User.findById(decoded.id);

    if (!req.user) {
      return res.status(401).json({
        success: false,
        message: 'Not authorized - user no longer exists',
      });
    }

    next(); // Proceed to next middleware/controller
  } catch (error) {
    // jwt.verify throws different errors:
    // - JsonWebTokenError: invalid token
    // - TokenExpiredError: token expired
    // - NotBeforeError: token not yet active
    const message =
      error.name === 'TokenExpiredError'
        ? 'Token expired - please login again'
        : 'Not authorized - invalid token';

    return res.status(401).json({
      success: false,
      message,
    });
  }
};

// ============================================================
// AUTHORIZE MIDDLEWARE - Role-Based Access Control (RBAC)
// ============================================================
// Usage: router.delete('/admin-route', protect, authorize('admin'), controller)
// This checks if the authenticated user has the required role.
// It must come AFTER the protect middleware (needs req.user).
const authorize = (...roles) => {
  // Returns a middleware function (closure pattern)
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Role '${req.user.role}' is not authorized to access this route`,
      });
    }
    next();
  };
};

module.exports = { protect, authorize };
