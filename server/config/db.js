// ============================================================
// server/config/db.js - DATABASE CONNECTION
// ============================================================
// WHY THIS FILE EXISTS:
// Separates database connection logic from the main server file.
// This follows the Single Responsibility Principle (SRP).
// If we ever switch databases or change connection logic,
// we only modify this file.
//
// WHY A config/ FOLDER:
// The config/ folder holds all configuration-related code:
// database connections, third-party service configs, etc.
// It keeps configuration centralized and easy to find.
//
// ============================================================
// INTERVIEW QUESTIONS:
//
// Q1: What is MongoDB and how is it different from SQL databases?
// A: MongoDB is a NoSQL document database. Key differences:
//    - Stores data as JSON-like documents (BSON), not rows/columns
//    - Schema-flexible (fields can vary between documents)
//    - No JOINs (uses embedding or referencing instead)
//    - Scales horizontally (sharding) vs SQL's vertical scaling
//    - No transactions by default (though supported since v4.0)
//    Use MongoDB when: flexible schema, rapid development, horizontal scaling.
//    Use SQL when: complex relationships, ACID transactions, structured data.
//
// Q2: What is Mongoose and why use it over the native MongoDB driver?
// A: Mongoose is an ODM (Object Data Modeling) library. Benefits:
//    - Schema definition with validation (enforces structure on schemaless DB)
//    - Built-in type casting (String, Number, Date, etc.)
//    - Middleware (pre/post hooks for save, validate, remove)
//    - Query helpers and virtuals
//    - Population (like SQL JOIN for referenced documents)
//    - Connection management
//    The native driver gives more control but Mongoose reduces boilerplate.
//
// Q3: What is connection pooling?
// A: Instead of opening a new DB connection for every request (expensive),
//    a pool of connections is maintained and reused. Mongoose default pool
//    size is 100. This improves performance significantly under load.
//
// Q4: What happens if the database goes down after initial connection?
// A: Mongoose has built-in reconnection logic. It will attempt to reconnect.
//    You can listen to connection events (disconnected, reconnected, error)
//    to handle these scenarios gracefully with logging/alerts.
//
// Q5: What is MongoDB Atlas?
// A: MongoDB's managed cloud database service. Handles replication,
//    backups, scaling, monitoring. Free tier available (M0 - 512MB).
//    In production, Atlas or a managed service is preferred over self-hosting.
// ============================================================

const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    const conn = await mongoose.connect(process.env.MONGO_URI, {
      // These options are mostly defaults in Mongoose 6+ but good to know:
      // useNewUrlParser: true,    // Use new URL string parser (default in v6+)
      // useUnifiedTopology: true, // Use new Server Discovery engine (default in v6+)
    });

    console.log(`MongoDB Connected: ${conn.connection.host}`);

    // Connection event listeners for production monitoring
    mongoose.connection.on('error', (err) => {
      console.error(`MongoDB connection error: ${err}`);
    });

    mongoose.connection.on('disconnected', () => {
      console.warn('MongoDB disconnected. Attempting to reconnect...');
    });

    mongoose.connection.on('reconnected', () => {
      console.log('MongoDB reconnected');
    });

  } catch (error) {
    console.error(`Error connecting to MongoDB: ${error.message}`);
    // Exit process with failure code
    // In production, you might want to retry instead of exiting
    process.exit(1);
  }
};

module.exports = connectDB;
