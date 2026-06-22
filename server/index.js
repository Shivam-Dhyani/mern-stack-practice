// ============================================================
// server/index.js - APPLICATION ENTRY POINT
// ============================================================
// WHY THIS FILE EXISTS:
// This is the main entry point of our Node.js application.
// It's responsible for:
// 1. Loading environment variables
// 2. Connecting to the database
// 3. Setting up Express app with middleware
// 4. Mounting routes
// 5. Starting the server
//
// Think of this as the "main()" function of your backend.
// Everything starts here.
//
// ============================================================
// INTERVIEW QUESTIONS:
//
// Q1: What is the difference between require() and import?
// A: require() is CommonJS (Node.js default), synchronous, loads at runtime.
//    import is ES Modules, can be async, analyzed at compile time (tree-shaking).
//    To use import in Node.js, set "type": "module" in package.json or use .mjs.
//
// Q2: Why do we load dotenv at the very top?
// A: Because process.env needs to be populated BEFORE any other module
//    reads from it. If you load dotenv after importing db.js, the db
//    module won't have access to MONGO_URI.
//
// Q3: What is middleware in Express?
// A: Functions that have access to req, res, and next(). They execute
//    in order and can modify request/response, end the cycle, or call next().
//    Types: Application-level, Router-level, Error-handling, Built-in, Third-party.
//
// Q4: Explain the Express middleware execution order.
// A: Middleware runs top-to-bottom in the order they are app.use()'d.
//    Request flows: Client -> cors -> helmet -> morgan -> express.json()
//    -> rateLimiter -> routes -> errorHandler
//
// Q5: What is the difference between app.use() and app.get()/app.post()?
// A: app.use() matches ALL HTTP methods and partial paths.
//    app.get() only matches GET requests to the exact path.
//    app.use('/api') matches /api, /api/users, /api/anything.
//    app.get('/api') only matches GET /api exactly.
// ============================================================

require('dotenv').config();

const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

const connectDB = require('./config/db');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');
const rateLimiter = require('./middleware/rateLimiter');

// Import route files
const authRoutes = require('./routes/authRoutes');
const taskRoutes = require('./routes/taskRoutes');
const userRoutes = require('./routes/userRoutes');

// Connect to MongoDB
connectDB();

// Initialize Express app
const app = express();

// ============================================================
// MIDDLEWARE SETUP (order matters!)
// ============================================================

// HELMET - Sets various HTTP security headers
// WHY: Protects against well-known web vulnerabilities like XSS,
// clickjacking, MIME sniffing, etc. Always use in production.
//
// INTERVIEW Q: What HTTP security headers does Helmet set?
// A: X-Content-Type-Options: nosniff, X-Frame-Options: DENY,
//    Strict-Transport-Security, X-XSS-Protection, and more.
app.use(helmet());

// CORS - Cross-Origin Resource Sharing
// WHY: Browsers block requests from different origins by default (Same-Origin Policy).
// CORS headers tell the browser which origins are allowed to access our API.
//
// INTERVIEW Q: What is CORS and why does it exist?
// A: CORS is a browser security feature. When your React app (localhost:3000)
//    calls your API (localhost:5000), the browser blocks it because they're
//    different origins. CORS headers whitelist allowed origins.
//
// INTERVIEW Q: What is a preflight request?
// A: For non-simple requests (PUT, DELETE, custom headers), the browser first
//    sends an OPTIONS request to check if the actual request is allowed.
//    The server must respond with appropriate Access-Control-* headers.
app.use(cors({
  origin: process.env.NODE_ENV === 'production'
    ? 'https://yourdomain.com'
    : 'http://localhost:3000',
  credentials: true,
}));

// MORGAN - HTTP request logger
// WHY: Logs every incoming request (method, URL, status, response time).
// Invaluable for debugging. Use 'dev' format in development, 'combined' in production.
//
// INTERVIEW Q: Why is logging important in backend development?
// A: For debugging, monitoring, auditing, performance tracking,
//    and security incident investigation. In production, logs go to
//    services like ELK Stack, CloudWatch, or Datadog.
if (process.env.NODE_ENV !== 'production') {
  app.use(morgan('dev'));
}

// BODY PARSER - Parse JSON request bodies
// WHY: Express doesn't parse request bodies by default.
// This middleware parses JSON payloads and makes them available on req.body.
// limit: '10kb' prevents large payload attacks (DoS protection).
//
// INTERVIEW Q: What happens if you forget express.json()?
// A: req.body will be undefined. You won't be able to read
//    any data sent in POST/PUT request bodies.
app.use(express.json({ limit: '10kb' }));

// URL-encoded parser - for form submissions
app.use(express.urlencoded({ extended: true }));

// Rate Limiter - Prevent brute force / DDoS
app.use('/api', rateLimiter);

// ============================================================
// ROUTES
// ============================================================
// Each route file handles a specific resource (auth, tasks, users).
// The first argument is the base path prefix.
//
// INTERVIEW Q: What is REST? What are RESTful API conventions?
// A: REST (Representational State Transfer) is an architectural style:
//    - Use nouns for URLs (/api/tasks, not /api/getTasks)
//    - Use HTTP methods for actions (GET=read, POST=create, PUT/PATCH=update, DELETE=delete)
//    - Stateless - each request contains all info needed
//    - Use proper status codes (200, 201, 400, 401, 404, 500)
//    - Support filtering, pagination, sorting via query params

app.use('/api/auth', authRoutes);
app.use('/api/tasks', taskRoutes);
app.use('/api/users', userRoutes);

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date().toISOString() });
});

// ============================================================
// ERROR HANDLING (must be after routes)
// ============================================================
app.use(notFound);
app.use(errorHandler);

// ============================================================
// START SERVER
// ============================================================
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running in ${process.env.NODE_ENV || 'development'} mode on port ${PORT}`);
});

module.exports = app;
