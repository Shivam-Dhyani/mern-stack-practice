# MERN Stack Interview Guide (4-6 Years Experience)

> This guide maps directly to the code in this project.
> Each section references the actual files where the concept is implemented.

---

## Table of Contents
1. [Node.js & Express Fundamentals](#1-nodejs--express)
2. [MongoDB & Mongoose](#2-mongodb--mongoose)
3. [Authentication & Security](#3-authentication--security)
4. [API Design & REST](#4-api-design--rest)
5. [Error Handling](#5-error-handling)
6. [Project Architecture](#6-project-architecture)
7. [React (Frontend) Quick Review](#7-react-frontend)
8. [System Design Questions](#8-system-design)
9. [Common Coding Questions](#9-coding-questions)

---

## 1. Node.js & Express

**See:** `server/index.js`

### Q: What is the Event Loop in Node.js?
**A:** Node.js is single-threaded but handles async operations via the event loop.
1. **Call Stack** - executes synchronous code
2. **Node APIs** - handles async operations (I/O, timers, etc.)
3. **Callback Queue (Task Queue)** - callbacks from completed async operations
4. **Microtask Queue** - Promises, process.nextTick (higher priority than callback queue)
5. **Event Loop** - checks if call stack is empty, then processes microtask queue first, then callback queue

```
Call Stack → Node APIs → Callback/Microtask Queues → Event Loop → Call Stack
```

### Q: What is the difference between process.nextTick() and setImmediate()?
**A:**
- `process.nextTick()` executes before any I/O and before timers (microtask queue)
- `setImmediate()` executes in the next iteration of the event loop (after I/O)
- `process.nextTick()` can starve I/O if used recursively
- In practice: use setImmediate() for yielding to event loop, nextTick for scheduling before I/O

### Q: What is middleware in Express?
**A:** Functions with `(req, res, next)` signature that sit between request and response. They can:
- Execute code
- Modify req/res objects
- End the request cycle
- Call next() to pass to the next middleware

**Our project uses:** helmet, cors, morgan, express.json(), rate limiter, auth, validation, error handler.

### Q: Explain the require() module system.
**A:** CommonJS module system:
1. **Resolution** - finds the file (node_modules, relative path, core module)
2. **Loading** - reads file contents
3. **Wrapping** - wraps in `(function(exports, require, module, __filename, __dirname) { ... })`
4. **Evaluation** - executes the wrapped code
5. **Caching** - caches the result (require() same file twice = same object)

---

## 2. MongoDB & Mongoose

**See:** `server/config/db.js`, `server/models/User.js`, `server/models/Task.js`

### Q: SQL vs NoSQL — when to use which?
**A:**
| Feature | SQL (PostgreSQL) | NoSQL (MongoDB) |
|---------|-----------------|-----------------|
| Schema | Fixed, predefined | Flexible, dynamic |
| Relationships | JOINs (strong) | Embedding/referencing |
| Transactions | ACID guaranteed | Supported since v4.0 |
| Scaling | Vertical | Horizontal (sharding) |
| Best for | Complex relations, reporting | Rapid development, flexible data |

### Q: Explain Embedding vs Referencing with examples.
**A:**

**Embedding** (denormalized):
```json
{
  "user": "John",
  "address": { "street": "123 Main", "city": "NYC" }
}
```
Use when: data is always accessed together, 1-to-few, data doesn't change often.

**Referencing** (normalized) — used in our project:
```json
// Task document
{ "title": "Learn MongoDB", "user": "ObjectId('...')" }
// Separate User document
{ "_id": "ObjectId('...')", "name": "John" }
```
Use when: 1-to-many, many-to-many, data accessed independently.

### Q: What is the Aggregation Pipeline?
**A:** A series of stages that process documents. See `server/controllers/taskController.js` → `getTaskStats`.
```js
Task.aggregate([
  { $match: { user: userId } },     // Filter
  { $group: { _id: "$status", count: { $sum: 1 } } },  // Group
  { $sort: { count: -1 } }          // Sort
])
```
Common stages: `$match`, `$group`, `$sort`, `$project`, `$lookup` (join), `$unwind`, `$limit`

### Q: How do indexes work in MongoDB?
**A:** See `server/models/Task.js` — compound indexes.
- Without index: MongoDB scans every document (collection scan)
- With index: B-tree structure for O(log n) lookups
- Trade-off: faster reads, slower writes
- Always index fields you filter/sort by frequently
- Compound index `{ user: 1, createdAt: -1 }` helps queries that filter by user AND sort by date

---

## 3. Authentication & Security

**See:** `server/middleware/authMiddleware.js`, `server/controllers/authController.js`

### Q: How does JWT authentication work?
**A:** Full flow implemented in our project:
1. User logs in → server validates credentials
2. Server creates JWT: `jwt.sign({ id: user._id }, secret, { expiresIn: '7d' })`
3. Client stores token (localStorage in our app)
4. Client sends token: `Authorization: Bearer <token>`
5. Server verifies: `jwt.verify(token, secret)` → gets user ID
6. Server fetches user from DB, attaches to `req.user`

### Q: JWT vs Session — when to use which?
**A:**
| Feature | JWT | Session |
|---------|-----|---------|
| Storage | Client-side | Server-side (Redis/DB) |
| Scalability | Stateless, any server can verify | Need shared store |
| Revocation | Hard (wait for expiry) | Easy (delete session) |
| Size | Larger (payload in token) | Small (just session ID) |
| Best for | APIs, mobile, microservices | Traditional web apps |

### Q: How does password hashing work?
**A:** See `server/models/User.js` → pre-save hook.
1. Generate random salt: `bcrypt.genSalt(10)`
2. Hash: `bcrypt.hash(password, salt)` → irreversible
3. Store hash in DB (not the password)
4. On login: `bcrypt.compare(entered, storedHash)` → true/false
5. Salt prevents rainbow table attacks (same password = different hash)

### Q: What security measures does this project implement?
**A:**
- **Helmet** (`server/index.js`) — HTTP security headers
- **CORS** (`server/index.js`) — cross-origin access control
- **Rate Limiting** (`server/middleware/rateLimiter.js`) — brute force protection
- **Input Validation** (`server/middleware/validate.js`) — XSS/injection prevention
- **Password Hashing** (`server/models/User.js`) — bcrypt with salt
- **JWT Auth** (`server/middleware/authMiddleware.js`) — token-based auth
- **RBAC** (`server/middleware/authMiddleware.js`) — role-based authorization
- **select: false** (`server/models/User.js`) — password excluded from queries
- **IDOR protection** (`server/controllers/taskController.js`) — ownership checks

---

## 4. API Design & REST

**See:** `server/routes/taskRoutes.js`

### Q: Design a RESTful API for a resource.
**A:** Our task API:
```
GET    /api/tasks          → List (with filter, sort, paginate)
POST   /api/tasks          → Create
GET    /api/tasks/:id      → Read one
PUT    /api/tasks/:id      → Update
DELETE /api/tasks/:id      → Delete
GET    /api/tasks/stats    → Aggregated statistics
```

### Q: How do you handle pagination, filtering, and sorting?
**A:** See `server/controllers/taskController.js` → `getTasks`:
```
GET /api/tasks?page=2&limit=10&status=done&priority=high&search=meeting&sortBy=createdAt&order=desc
```
- Build query object from req.query
- Skip/limit for pagination
- Return total count for frontend page calculation
- Run count + find in parallel with `Promise.all()`

### Q: What status codes should you use?
**A:**
- `200` — Success (GET, PUT)
- `201` — Created (POST)
- `400` — Bad request (validation failed)
- `401` — Unauthorized (not logged in)
- `403` — Forbidden (logged in but no permission)
- `404` — Not found
- `409` — Conflict (duplicate email)
- `429` — Too many requests (rate limited)
- `500` — Server error

---

## 5. Error Handling

**See:** `server/middleware/errorMiddleware.js`

### Q: How do you handle errors in Express?
**A:** Centralized error handling:
1. Controllers catch errors and pass to `next(error)`
2. Express routes to error handler middleware (4 params: `err, req, res, next`)
3. Error handler formats response based on error type
4. Different handling for Mongoose errors (CastError, ValidationError, DuplicateKey)
5. Stack traces only in development, never in production

---

## 6. Project Architecture

### Q: Explain the folder structure.
**A:**
```
server/
├── index.js          → Entry point, middleware setup, server start
├── config/
│   └── db.js         → Database connection (SRP)
├── models/
│   ├── User.js       → User schema, password hashing, instance methods
│   └── Task.js       → Task schema, indexes, virtuals
├── controllers/
│   ├── authController.js  → Login/register business logic
│   ├── taskController.js  → CRUD + stats with aggregation
│   └── userController.js  → Profile management
├── middleware/
│   ├── authMiddleware.js  → JWT verification, RBAC
│   ├── errorMiddleware.js → Centralized error handling
│   ├── rateLimiter.js     → Rate limiting
│   └── validate.js        → Input validation rules
├── routes/
│   ├── authRoutes.js      → Auth endpoint definitions
│   ├── taskRoutes.js      → Task endpoint definitions
│   └── userRoutes.js      → User endpoint definitions
├── utils/
│   └── apiFeatures.js     → Reusable query builder (Builder pattern)
└── seeds/
    └── seedData.js        → Development data seeder
```

### Q: Why this architecture instead of putting everything in one file?
**A:** Separation of Concerns:
- **Routes** → WHAT URL triggers WHAT function
- **Controllers** → WHAT HAPPENS (business logic)
- **Models** → DATA structure and database interaction
- **Middleware** → CROSS-CUTTING concerns (auth, validation, errors)
- **Utils** → REUSABLE helpers
- Each file has ONE responsibility, making it testable, maintainable, and debuggable.

---

## 7. React (Frontend)

**See:** `client/src/`

### Q: Context API vs Redux for this project?
**A:** Context is sufficient here. Auth state changes rarely (login/logout).
Redux adds value when: many components update state frequently,
you need middleware (thunks/sagas), time-travel debugging, or complex state machines.

### Q: How does the auth flow work on the frontend?
**A:**
1. `AuthContext` checks localStorage for token on mount
2. Login/Register → API call → store token + user in localStorage + state
3. `ProtectedRoute` checks if user exists in context → redirects if not
4. Axios interceptor attaches token to every request header
5. Axios response interceptor handles 401 → clears token → redirects to login

### Q: What is a custom hook and why use one?
**A:** See `client/src/hooks/useTasks.js`. Extracts stateful logic into reusable functions.
Benefits: DRY code, testable in isolation, keeps components clean.

---

## 8. System Design Questions

### Q: How would you scale this application for 100K users?
**A:**
1. **Load Balancer** (Nginx/ALB) → distribute traffic across multiple Node.js instances
2. **MongoDB Atlas** → replica sets for availability, sharding for scale
3. **Redis** → cache frequently accessed data, session/rate-limit store
4. **CDN** → serve React build files from CloudFront/Cloudflare
5. **PM2/Docker** → process management, horizontal scaling
6. **Message Queue** (RabbitMQ/SQS) → async operations (emails, notifications)

### Q: How would you add real-time features (task updates)?
**A:** Socket.io or WebSockets:
1. Client connects to WebSocket server on login
2. When a task is created/updated/deleted, emit event to relevant rooms
3. Clients in the room receive the event and update UI
4. Use Redis adapter for Socket.io across multiple server instances

### Q: How would you add caching to this API?
**A:**
- **Redis** for API response caching
- Cache task list with TTL (e.g., 5 min)
- Invalidate cache on create/update/delete
- Cache user profile (changes rarely)
- Use `Cache-Control` headers for browser caching

---

## 9. Coding Questions They Might Ask

### Q: Implement a middleware that logs request time.
```js
const requestTimer = (req, res, next) => {
  const start = Date.now();
  res.on('finish', () => {
    console.log(`${req.method} ${req.url} - ${Date.now() - start}ms`);
  });
  next();
};
```

### Q: Write a function to deeply merge two objects.
```js
function deepMerge(target, source) {
  const result = { ...target };
  for (const key of Object.keys(source)) {
    if (source[key] && typeof source[key] === 'object' && !Array.isArray(source[key])) {
      result[key] = deepMerge(result[key] || {}, source[key]);
    } else {
      result[key] = source[key];
    }
  }
  return result;
}
```

### Q: Implement a simple Promise.all.
```js
function promiseAll(promises) {
  return new Promise((resolve, reject) => {
    const results = [];
    let completed = 0;
    promises.forEach((promise, index) => {
      Promise.resolve(promise).then((value) => {
        results[index] = value;
        completed++;
        if (completed === promises.length) resolve(results);
      }).catch(reject);
    });
  });
}
```

### Q: Explain closures with a practical example.
```js
// The authorize middleware uses closures!
const authorize = (...roles) => {
  // 'roles' is captured in the closure
  return (req, res, next) => {
    // This inner function still has access to 'roles'
    // even after authorize() has returned
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Forbidden' });
    }
    next();
  };
};
// authorize('admin') returns a NEW function that remembers roles = ['admin']
```

---

## Quick Review Checklist Before Interview

- [ ] Understand every file in `server/` and WHY it exists
- [ ] Can explain the request lifecycle: Client → CORS → Helmet → Morgan → JSON parser → Rate limiter → Route → Validation → Auth → Controller → Response
- [ ] Can draw the JWT auth flow on a whiteboard
- [ ] Know when to use embedding vs referencing in MongoDB
- [ ] Can explain the Event Loop
- [ ] Can write a middleware from scratch
- [ ] Understand HTTP status codes
- [ ] Can discuss scaling strategies
- [ ] Know the difference between authentication and authorization
