// ============================================================
// server/middleware/rateLimiter.js - RATE LIMITING
// ============================================================
// WHY THIS FILE EXISTS:
// Prevents abuse by limiting how many requests a client can make
// in a given time window. Essential for:
// - Preventing brute force login attacks
// - Stopping DDoS attempts
// - Protecting against API abuse
// - Managing server resources
//
// ============================================================
// INTERVIEW QUESTIONS:
//
// Q1: What is rate limiting and why is it important?
// A: Rate limiting restricts the number of requests a client can make
//    in a time window. Important for:
//    - Security: prevents brute force attacks on login
//    - Stability: prevents one client from overloading the server
//    - Fair usage: ensures all users get fair API access
//    - Cost control: prevents runaway API calls to paid services
//    Common strategies: Fixed window, Sliding window, Token bucket, Leaky bucket.
//
// Q2: What is the difference between rate limiting strategies?
// A: FIXED WINDOW: Count requests in fixed time blocks (e.g., 100 per minute).
//    Simple but allows burst at window boundaries (up to 2x limit).
//
//    SLIDING WINDOW: Uses a rolling time window.
//    More accurate but slightly more complex.
//
//    TOKEN BUCKET: Tokens added at fixed rate, each request costs a token.
//    Allows controlled bursts. Good for APIs with varying request patterns.
//
//    LEAKY BUCKET: Requests processed at a constant rate, excess queued.
//    Smooths out bursts. Good when you need constant throughput.
//
// Q3: Where should rate limiting be applied in a real system?
// A: Multiple levels:
//    - API Gateway/Load Balancer (first line, e.g., Nginx, AWS API Gateway)
//    - Application level (Express middleware, like this file)
//    - Per-endpoint (stricter for /login, /register)
//    - Per-user vs per-IP (different limits for authenticated users)
//    In production, use Redis as the store for rate limiting across
//    multiple server instances (not in-memory which is per-instance).
//
// Q4: How would you implement rate limiting in a microservices architecture?
// A: Use a centralized rate limiter (API Gateway like Kong, AWS API Gateway)
//    or a shared Redis store. Each service checks the shared store.
//    This ensures limits are consistent across all instances.
// ============================================================

const rateLimit = require('express-rate-limit');

// General API rate limiter
const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // Limit each IP to 100 requests per windowMs
  message: {
    success: false,
    message: 'Too many requests from this IP, please try again after 15 minutes',
  },
  standardHeaders: true, // Return rate limit info in `RateLimit-*` headers
  legacyHeaders: false, // Disable `X-RateLimit-*` headers
});

// Stricter limiter for auth routes (login, register)
// Prevents brute force attacks on authentication endpoints
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 10, // Only 10 auth attempts per 15 minutes
  message: {
    success: false,
    message: 'Too many authentication attempts. Please try again after 15 minutes.',
  },
  standardHeaders: true,
  legacyHeaders: false,
});

module.exports = apiLimiter;
module.exports.authLimiter = authLimiter;
