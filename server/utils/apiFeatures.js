// ============================================================
// server/utils/apiFeatures.js - REUSABLE API QUERY HELPER
// ============================================================
// WHY THIS FILE EXISTS:
// Encapsulates common query patterns (filter, sort, paginate, select)
// into a reusable class. Instead of repeating this logic in every
// controller, you chain methods like: new APIFeatures(query, queryString).filter().sort().paginate()
//
// WHY A utils/ FOLDER:
// Utility functions are helpers used across the application.
// They don't fit into models, controllers, or middleware.
// Examples: email sender, token generator, file uploader, query builder.
//
// ============================================================
// INTERVIEW QUESTIONS:
//
// Q1: What is the Builder Pattern?
// A: A design pattern where you construct complex objects step by step.
//    Each method returns 'this' (the instance), enabling method chaining:
//    new APIFeatures(query).filter().sort().paginate()
//    This is more readable than passing all options as a single config object.
//    jQuery uses this pattern extensively: $('div').addClass('foo').hide().fadeIn()
//
// Q2: What are MongoDB query operators?
// A: Comparison: $gt, $gte, $lt, $lte, $eq, $ne, $in, $nin
//    Logical: $and, $or, $not, $nor
//    Element: $exists, $type
//    Array: $all, $elemMatch, $size
//    Regex: $regex, $options
//    Example: { price: { $gte: 10, $lte: 50 } } = price between 10-50
//
// Q3: What is the difference between offset-based and cursor-based pagination?
// A: OFFSET-BASED (skip/limit):
//    Page 1: skip(0).limit(10)
//    Page 2: skip(10).limit(10)
//    Pros: Simple, random page access
//    Cons: Slow for large offsets (DB scans skipped docs), inconsistent with real-time data
//
//    CURSOR-BASED (keyset):
//    First: find().limit(10).sort({_id: 1})
//    Next: find({_id: {$gt: lastDocId}}).limit(10).sort({_id: 1})
//    Pros: Consistent performance regardless of position, stable with real-time data
//    Cons: No random page access (can't jump to page 50)
//
//    Use offset for: admin panels, small datasets
//    Use cursor for: infinite scroll, feeds, large datasets
// ============================================================

class APIFeatures {
  constructor(query, queryString) {
    this.query = query; // Mongoose query (e.g., Task.find())
    this.queryString = queryString; // req.query object
  }

  // Filter by query parameters
  // Example: GET /api/tasks?status=done&priority=high
  filter() {
    const queryObj = { ...this.queryString };

    // Remove fields that aren't for filtering
    const excludedFields = ['page', 'sort', 'limit', 'fields', 'search'];
    excludedFields.forEach((field) => delete queryObj[field]);

    // Handle advanced filtering with MongoDB operators
    // Convert: { price: { gte: '50' } } -> { price: { $gte: '50' } }
    let queryStr = JSON.stringify(queryObj);
    queryStr = queryStr.replace(
      /\b(gte|gt|lte|lt|in|ne)\b/g,
      (match) => `$${match}`
    );

    this.query = this.query.find(JSON.parse(queryStr));
    return this; // Return this for chaining
  }

  // Sort results
  // Example: GET /api/tasks?sort=-createdAt,title (- prefix = descending)
  sort() {
    if (this.queryString.sort) {
      const sortBy = this.queryString.sort.split(',').join(' ');
      this.query = this.query.sort(sortBy);
    } else {
      this.query = this.query.sort('-createdAt'); // Default: newest first
    }
    return this;
  }

  // Select specific fields
  // Example: GET /api/tasks?fields=title,status (only return these fields)
  selectFields() {
    if (this.queryString.fields) {
      const fields = this.queryString.fields.split(',').join(' ');
      this.query = this.query.select(fields);
    } else {
      this.query = this.query.select('-__v'); // Exclude version key by default
    }
    return this;
  }

  // Paginate results
  // Example: GET /api/tasks?page=2&limit=10
  paginate() {
    const page = parseInt(this.queryString.page, 10) || 1;
    const limit = parseInt(this.queryString.limit, 10) || 10;
    const skip = (page - 1) * limit;

    this.query = this.query.skip(skip).limit(limit);
    this.page = page;
    this.limit = limit;
    return this;
  }

  // Text search
  // Example: GET /api/tasks?search=meeting
  search(fields = ['title']) {
    if (this.queryString.search) {
      const searchRegex = new RegExp(this.queryString.search, 'i');
      const searchQuery = fields.map((field) => ({
        [field]: { $regex: searchRegex },
      }));
      this.query = this.query.find({ $or: searchQuery });
    }
    return this;
  }
}

module.exports = APIFeatures;
