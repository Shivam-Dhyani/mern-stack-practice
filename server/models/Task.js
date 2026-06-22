// ============================================================
// server/models/Task.js - TASK DATA MODEL
// ============================================================
// WHY THIS FILE EXISTS:
// Defines the Task document structure. This is the main resource
// of our API. Each task belongs to a user (referenced via ObjectId).
//
// ============================================================
// INTERVIEW QUESTIONS:
//
// Q1: What is the difference between Embedding and Referencing in MongoDB?
// A: EMBEDDING (denormalization): Store related data inside the document.
//    { user: "John", tasks: [{ title: "Buy milk" }, { title: "Code" }] }
//    Pros: One query gets all data, better read performance.
//    Cons: Document size limit (16MB), data duplication, hard to query embedded data.
//    Use when: Data is always accessed together, one-to-few relationship.
//
//    REFERENCING (normalization): Store reference (ID) to another collection.
//    { user: ObjectId("..."), title: "Buy milk" }
//    Pros: No duplication, smaller documents, flexible queries.
//    Cons: Requires multiple queries or populate() (like JOIN).
//    Use when: One-to-many/many-to-many, data accessed independently.
//
//    In this project, we use REFERENCING - each Task has a 'user' field
//    that references the User who created it.
//
// Q2: What is populate() in Mongoose?
// A: populate() replaces a reference (ObjectId) with the actual document.
//    Task.find().populate('user') replaces user ObjectId with the full
//    user document. It's like a LEFT JOIN in SQL.
//    Under the hood, Mongoose runs a separate query to fetch referenced docs.
//
// Q3: What are Mongoose middleware/hooks?
// A: Functions that run at specific stages of the document lifecycle:
//    - Document middleware: init, validate, save, remove
//    - Query middleware: find, findOne, updateOne, deleteOne
//    - Aggregate middleware: aggregate
//    - Model middleware: insertMany
//    Types: pre (before) and post (after).
//
// Q4: What is the difference between findByIdAndUpdate and save()?
// A: findByIdAndUpdate directly updates in DB (skips validation, middleware by default).
//    save() runs validation and middleware (like pre-save hooks).
//    Use save() when you need middleware/validation to run.
//    Use findByIdAndUpdate for simple updates where middleware isn't needed
//    (or pass { runValidators: true } to enable validation).
//
// Q5: How does MongoDB handle schema changes (migrations)?
// A: MongoDB is schema-flexible, so old documents don't break when you add fields.
//    New fields simply don't exist on old documents (they return undefined).
//    Strategies: Lazy migration (update on access), batch migration scripts,
//    default values in schema, or versioned schemas.
// ============================================================

const mongoose = require('mongoose');

const taskSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Please provide a task title'],
      trim: true,
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    status: {
      type: String,
      enum: {
        values: ['todo', 'in-progress', 'done'],
        message: '{VALUE} is not a valid status',
      },
      default: 'todo',
    },
    priority: {
      type: String,
      enum: {
        values: ['low', 'medium', 'high'],
        message: '{VALUE} is not a valid priority',
      },
      default: 'medium',
    },
    dueDate: {
      type: Date,
      default: null,
    },
    tags: {
      type: [String],
      default: [],
    },
    // REFERENCE to User model - This creates a relationship
    // ObjectId is a 12-byte identifier that MongoDB uses as primary key
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User', // References the 'User' model - enables populate()
      required: true,
    },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ============================================================
// COMPOUND INDEX - Index on multiple fields
// ============================================================
// INTERVIEW Q: What is a compound index?
// A: An index on multiple fields. Order matters!
//    { user: 1, createdAt: -1 } optimizes queries that:
//    1. Filter by user AND sort by createdAt
//    2. Filter by user only
//    But NOT queries that only sort by createdAt (leftmost prefix rule).
//
// INTERVIEW Q: What is the ESR rule for indexes?
// A: Equality, Sort, Range - the optimal order for compound index fields.
//    Put equality matches first, then sort fields, then range queries.
taskSchema.index({ user: 1, createdAt: -1 });
taskSchema.index({ user: 1, status: 1 });
taskSchema.index({ user: 1, priority: 1 });

// ============================================================
// QUERY MIDDLEWARE - Runs before find queries
// ============================================================
// This middleware runs on any find query and can be used for
// default filtering, logging, or query modification.
// Here we demonstrate its use with a simple log (remove in production).
taskSchema.pre(/^find/, function (next) {
  // 'this' refers to the query object, not the document
  this._startTime = Date.now();
  next();
});

taskSchema.post(/^find/, function (docs, next) {
  if (this._startTime) {
    const duration = Date.now() - this._startTime;
    if (duration > 100) {
      console.warn(`Slow query detected: ${duration}ms`);
    }
  }
  next();
});

// Virtual for checking if task is overdue
taskSchema.virtual('isOverdue').get(function () {
  if (!this.dueDate) return false;
  return this.dueDate < new Date() && this.status !== 'done';
});

const Task = mongoose.model('Task', taskSchema);

module.exports = Task;
