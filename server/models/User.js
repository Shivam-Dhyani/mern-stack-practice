// ============================================================
// server/models/User.js - USER DATA MODEL (Schema)
// ============================================================
// WHY THIS FILE EXISTS:
// Defines the shape/structure of User documents in MongoDB.
// Models are like blueprints - they define what fields exist,
// their types, validations, and behaviors.
//
// WHY A models/ FOLDER:
// The models/ folder contains all Mongoose schemas/models.
// This is the "M" in MVC (Model-View-Controller) pattern.
// Models handle data structure, validation, and database interaction.
//
// ============================================================
// INTERVIEW QUESTIONS:
//
// Q1: What is a Mongoose Schema vs Model?
// A: Schema defines the structure (fields, types, validators).
//    Model is a compiled version of the schema that provides
//    CRUD methods (find, create, update, delete).
//    Schema = blueprint, Model = constructor function.
//    const schema = new Schema({...});
//    const Model = mongoose.model('Name', schema);
//
// Q2: What are Mongoose schema types?
// A: String, Number, Date, Buffer, Boolean, Mixed, ObjectId,
//    Array, Decimal128, Map, UUID. Each has built-in validators.
//
// Q3: What is the difference between pre('save') and pre('validate')?
// A: pre('validate') runs before Mongoose validation.
//    pre('save') runs after validation but before saving to DB.
//    Use pre('save') for data transformation (e.g., hashing passwords).
//    Use pre('validate') for custom validation logic.
//
// Q4: Why hash passwords? Why not encrypt them?
// A: Hashing is ONE-WAY (can't reverse it). Encryption is TWO-WAY.
//    If DB is breached, encrypted passwords can be decrypted with the key.
//    Hashed passwords can't be reversed - you can only compare hashes.
//    bcrypt adds a "salt" (random data) so identical passwords have
//    different hashes, preventing rainbow table attacks.
//
// Q5: What is bcrypt's salt rounds (cost factor)?
// A: Salt rounds (default 10) determine computational cost of hashing.
//    10 rounds = 2^10 iterations. Higher = more secure but slower.
//    10 is a good balance. 12+ for high-security apps.
//    Each increment doubles the computation time.
//
// Q6: What are Mongoose instance methods vs static methods?
// A: Instance methods operate on a single document (this = document).
//    Static methods operate on the Model/collection level.
//    instance: user.matchPassword('123') - checks ONE user's password
//    static: User.findByEmail('a@b.com') - queries the collection
//
// Q7: What are Mongoose virtuals?
// A: Computed properties that are NOT stored in MongoDB.
//    Like getters in JavaScript. Useful for derived data.
//    Example: fullName virtual from firstName + lastName.
//    They don't exist in the database, only in your app's memory.
//
// Q8: What does select: false do on a field?
// A: It excludes that field from query results by default.
//    User.find() won't return password. You must explicitly ask:
//    User.findById(id).select('+password') to include it.
//    This is a security best practice for sensitive fields.
// ============================================================

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Please provide a name'],
      trim: true,
      maxlength: [50, 'Name cannot be more than 50 characters'],
    },
    email: {
      type: String,
      required: [true, 'Please provide an email'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [
        /^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email',
      ],
    },
    password: {
      type: String,
      required: [true, 'Please provide a password'],
      minlength: [6, 'Password must be at least 6 characters'],
      select: false, // Don't return password in queries by default
    },
    role: {
      type: String,
      enum: ['user', 'admin'],
      default: 'user',
    },
    avatar: {
      type: String,
      default: 'default-avatar.png',
    },
  },
  {
    // Schema options
    timestamps: true, // Adds createdAt and updatedAt fields automatically

    // Include virtuals when converting to JSON (for API responses)
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  }
);

// ============================================================
// VIRTUAL FIELD - Not stored in DB, computed on the fly
// ============================================================
// This creates a virtual "taskCount" field that doesn't exist in MongoDB
// but can be populated using Mongoose's populate() or virtual populate
userSchema.virtual('tasks', {
  ref: 'Task',
  localField: '_id',
  foreignField: 'user',
  count: true, // Only get the count, not the actual documents
});

// ============================================================
// INDEXES - Improve query performance
// ============================================================
// INTERVIEW Q: What are database indexes and why are they important?
// A: Indexes are data structures that speed up data retrieval.
//    Without an index, MongoDB scans every document (collection scan).
//    With an index, it can jump directly to matching documents.
//    Trade-off: faster reads, slower writes (index must be updated).
//    Always index fields you frequently query/sort/filter by.
userSchema.index({ email: 1 }); // 1 = ascending, -1 = descending

// ============================================================
// PRE-SAVE MIDDLEWARE (Hook) - Runs before saving to DB
// ============================================================
// Hash password before saving. Only hash if password was modified
// (so we don't re-hash on other updates like name change).
userSchema.pre('save', async function (next) {
  // 'this' refers to the document being saved
  if (!this.isModified('password')) {
    return next(); // Skip hashing if password wasn't changed
  }

  // Generate salt and hash password
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// ============================================================
// INSTANCE METHOD - Available on individual document instances
// ============================================================
// Compare entered password with hashed password in database
userSchema.methods.matchPassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Compile and export the model
// mongoose.model('User', userSchema) creates:
// - A 'users' collection in MongoDB (lowercase + pluralized)
// - A User constructor for creating/querying documents
const User = mongoose.model('User', userSchema);

module.exports = User;
