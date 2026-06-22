// ============================================================
// server/routes/taskRoutes.js - TASK ROUTES (CRUD)
// ============================================================
// WHY THIS FILE EXISTS:
// Defines all endpoints for task operations.
// All routes here require authentication (protect middleware).
//
// ============================================================
// INTERVIEW QUESTIONS:
//
// Q1: Explain RESTful route naming conventions.
// A: Use nouns (resources), not verbs:
//    GET    /api/tasks        -> List all tasks
//    POST   /api/tasks        -> Create a task
//    GET    /api/tasks/:id    -> Get one task
//    PUT    /api/tasks/:id    -> Update a task
//    DELETE /api/tasks/:id    -> Delete a task
//    GET    /api/tasks/stats  -> Get task statistics
//
//    BAD examples (don't use verbs):
//    POST /api/createTask ❌
//    GET  /api/getAllTasks ❌
//    POST /api/deleteTask ❌
//
// Q2: What is router.route() chaining?
// A: Groups multiple HTTP methods for the same path:
//    router.route('/').get(getAll).post(create)
//    router.route('/:id').get(getOne).put(update).delete(remove)
//    Cleaner than separate router.get(), router.post() calls.
//    Makes it clear which methods a path supports.
//
// Q3: Why put /stats BEFORE /:id route?
// A: Express matches routes top-to-bottom. If /:id comes first,
//    "stats" would be treated as an ID parameter.
//    GET /api/tasks/stats -> req.params.id = "stats" (wrong!)
//    Always put specific/static routes BEFORE dynamic parameter routes.
//
// Q4: What is the difference between app-level and router-level middleware?
// A: App-level: app.use(helmet()) - applies to ALL routes in the app.
//    Router-level: router.use(protect) - applies to all routes in THIS router only.
//    You can also apply middleware to individual routes:
//    router.get('/', protect, authorize('admin'), controller)
// ============================================================

const express = require('express');
const router = express.Router();

const {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getTaskStats,
} = require('../controllers/taskController');
const { protect } = require('../middleware/authMiddleware');
const {
  validateCreateTask,
  validateUpdateTask,
  validateObjectId,
  validateTaskQuery,
} = require('../middleware/validate');

// All task routes require authentication
// This applies protect middleware to EVERY route in this router
router.use(protect);

// IMPORTANT: Static routes before dynamic parameter routes
// /stats must come before /:id, otherwise Express treats "stats" as an id
router.get('/stats', getTaskStats);

// Route chaining - group methods by path
router
  .route('/')
  .get(validateTaskQuery, getTasks)
  .post(validateCreateTask, createTask);

router
  .route('/:id')
  .get(validateObjectId, getTaskById)
  .put(validateObjectId, validateUpdateTask, updateTask)
  .delete(validateObjectId, deleteTask);

module.exports = router;
