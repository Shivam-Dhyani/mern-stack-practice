// ============================================================
// server/controllers/taskController.js - TASK CRUD OPERATIONS
// ============================================================
// WHY THIS FILE EXISTS:
// Contains all the business logic for Task operations (CRUD).
// This is the most important controller - it demonstrates
// all common database operations, filtering, pagination, and sorting.
//
// ============================================================
// INTERVIEW QUESTIONS:
//
// Q1: What is CRUD and how does it map to HTTP methods?
// A: CRUD = Create, Read, Update, Delete
//    Create -> POST   (201 Created)
//    Read   -> GET    (200 OK)
//    Update -> PUT    (replace entire resource) or PATCH (partial update)
//    Delete -> DELETE (200 OK or 204 No Content)
//
// Q2: What is the difference between PUT and PATCH?
// A: PUT replaces the entire resource. If you omit a field, it's removed.
//    PATCH updates only the provided fields. Omitted fields stay unchanged.
//    Example: Task has { title, description, status }
//    PUT { title: "New" } -> description and status are removed/reset
//    PATCH { title: "New" } -> only title changes, rest stays
//    In practice, many APIs use PUT for partial updates too (pragmatic approach).
//
// Q3: How do you implement pagination in MongoDB?
// A: Using skip() and limit():
//    skip = (page - 1) * limit
//    Task.find().skip(skip).limit(limit)
//    Always return total count so frontend can calculate total pages.
//    For large datasets, cursor-based pagination is more efficient:
//    Task.find({ _id: { $gt: lastId } }).limit(limit)
//    (skip-based gets slower as page number increases)
//
// Q4: What is query building / filtering pattern?
// A: Build a MongoDB query object dynamically from request query params:
//    const query = {};
//    if (req.query.status) query.status = req.query.status;
//    if (req.query.search) query.title = { $regex: search, $options: 'i' };
//    Task.find(query)
//    This pattern is flexible and avoids separate endpoints for each filter.
//
// Q5: What is req.params vs req.query vs req.body?
// A: req.params: URL path parameters. /api/tasks/:id -> req.params.id
//    req.query: URL query string. /api/tasks?page=2&status=done
//                -> req.query.page = "2", req.query.status = "done"
//    req.body: Request body (POST/PUT). Parsed by express.json()
//
// Q6: Why check if the task belongs to the user before update/delete?
// A: Authorization! User A shouldn't modify User B's tasks.
//    Even though they're authenticated (valid token), they should only
//    access their OWN resources. This is resource-level authorization.
//    Without this check, any logged-in user could modify any task
//    just by knowing its ID (IDOR vulnerability - Insecure Direct Object Reference).
//
// Q7: What is an IDOR vulnerability?
// A: Insecure Direct Object Reference. When an API exposes internal
//    object references (like IDs) without proper access checks.
//    Example: GET /api/tasks/123 returns task 123 regardless of who owns it.
//    Fix: Always verify the requesting user owns/has access to the resource.
// ============================================================

const Task = require('../models/Task');

// @desc    Get all tasks for logged-in user (with filtering, sorting, pagination)
// @route   GET /api/tasks
// @access  Private
const getTasks = async (req, res, next) => {
  try {
    // ========================================================
    // BUILD QUERY - Dynamic filtering from query parameters
    // ========================================================
    const queryObj = { user: req.user._id }; // Only show user's own tasks

    // Filter by status
    if (req.query.status) {
      queryObj.status = req.query.status;
    }

    // Filter by priority
    if (req.query.priority) {
      queryObj.priority = req.query.priority;
    }

    // Search by title (case-insensitive regex)
    if (req.query.search) {
      queryObj.title = { $regex: req.query.search, $options: 'i' };
    }

    // Filter by tags (find tasks that contain ANY of the provided tags)
    if (req.query.tags) {
      queryObj.tags = { $in: req.query.tags.split(',') };
    }

    // ========================================================
    // SORTING
    // ========================================================
    const sortBy = req.query.sortBy || 'createdAt';
    const order = req.query.order === 'asc' ? 1 : -1;
    const sortObj = { [sortBy]: order };

    // ========================================================
    // PAGINATION
    // ========================================================
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    // ========================================================
    // EXECUTE QUERY
    // ========================================================
    // Run count and find in parallel for better performance
    const [tasks, total] = await Promise.all([
      Task.find(queryObj).sort(sortObj).skip(skip).limit(limit).lean(),
      Task.countDocuments(queryObj),
    ]);

    // .lean() returns plain JS objects instead of Mongoose documents.
    // Much faster when you don't need Mongoose features (save, virtuals, etc.)

    res.json({
      success: true,
      data: tasks,
      pagination: {
        page,
        limit,
        total,
        pages: Math.ceil(total / limit),
        hasMore: page * limit < total,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single task by ID
// @route   GET /api/tasks/:id
// @access  Private
const getTaskById = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    // Check ownership - prevent IDOR
    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to access this task',
      });
    }

    res.json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create a new task
// @route   POST /api/tasks
// @access  Private
const createTask = async (req, res, next) => {
  try {
    // Add logged-in user's ID to the task data
    req.body.user = req.user._id;

    const task = await Task.create(req.body);

    res.status(201).json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update a task
// @route   PUT /api/tasks/:id
// @access  Private
const updateTask = async (req, res, next) => {
  try {
    let task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    // Check ownership
    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this task',
      });
    }

    // findByIdAndUpdate with options:
    // new: true -> return the UPDATED document (default returns old)
    // runValidators: true -> run schema validators on update
    task = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    res.json({
      success: true,
      data: task,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete a task
// @route   DELETE /api/tasks/:id
// @access  Private
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return res.status(404).json({
        success: false,
        message: 'Task not found',
      });
    }

    // Check ownership
    if (task.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this task',
      });
    }

    await Task.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: 'Task deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get task statistics for the logged-in user
// @route   GET /api/tasks/stats
// @access  Private
//
// INTERVIEW Q: What is MongoDB Aggregation Pipeline?
// A: A framework for data processing. Documents pass through stages
//    that transform/filter/group them. Like Unix pipes for data.
//    Stages: $match (filter), $group (aggregate), $sort, $project (reshape),
//    $lookup (join), $unwind (flatten arrays), $limit, $skip.
//    More powerful than find() for complex data analysis.
const getTaskStats = async (req, res, next) => {
  try {
    const stats = await Task.aggregate([
      // Stage 1: Filter tasks by current user
      { $match: { user: req.user._id } },

      // Stage 2: Group by status and count
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
        },
      },
    ]);

    const priorityStats = await Task.aggregate([
      { $match: { user: req.user._id } },
      {
        $group: {
          _id: '$priority',
          count: { $sum: 1 },
        },
      },
    ]);

    // Transform array into a more usable object
    const statusCounts = {
      todo: 0,
      'in-progress': 0,
      done: 0,
    };
    stats.forEach((s) => {
      statusCounts[s._id] = s.count;
    });

    const priorityCounts = {
      low: 0,
      medium: 0,
      high: 0,
    };
    priorityStats.forEach((p) => {
      priorityCounts[p._id] = p.count;
    });

    const total =
      statusCounts.todo + statusCounts['in-progress'] + statusCounts.done;

    res.json({
      success: true,
      data: {
        total,
        byStatus: statusCounts,
        byPriority: priorityCounts,
        completionRate: total > 0
          ? Math.round((statusCounts.done / total) * 100)
          : 0,
      },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getTasks,
  getTaskById,
  createTask,
  updateTask,
  deleteTask,
  getTaskStats,
};
