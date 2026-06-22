// ============================================================
// server/seeds/seedData.js - DATABASE SEEDER
// ============================================================
// WHY THIS FILE EXISTS:
// Seeds the database with sample data for development and testing.
// Run with: npm run seed
// This is NOT a production file - it's a development utility.
//
// WHY A seeds/ FOLDER:
// Contains scripts that populate your database with initial/test data.
// Useful for: development setup, demo environments, testing.
// Keeps seed data separate from application code.
//
// ============================================================
// INTERVIEW QUESTIONS:
//
// Q1: What is database seeding and when would you use it?
// A: Inserting predefined data into a database.
//    Use cases:
//    - Development: pre-populate DB so devs don't start with empty data
//    - Testing: consistent test data for automated tests
//    - Demo: sample data for client demos
//    - Initial setup: default admin user, categories, config
//    Important: Never run seed scripts in production accidentally!
//
// Q2: What is the difference between insertMany and create?
// A: Model.create([docs]): Runs validation and middleware for EACH document.
//    Model.insertMany([docs]): Bulk insert, faster, runs validation but
//    skips individual document middleware (pre-save hooks).
//    Use create() when middleware is important (e.g., password hashing).
//    Use insertMany() for raw data that doesn't need middleware.
// ============================================================

require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Task = require('../models/Task');

const connectDB = require('../config/db');

const seedDatabase = async () => {
  try {
    await connectDB();

    // Clear existing data
    await User.deleteMany({});
    await Task.deleteMany({});
    console.log('Cleared existing data');

    // Create users (use create() so pre-save hook hashes passwords)
    const users = await User.create([
      {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'password123',
        role: 'user',
      },
      {
        name: 'Admin User',
        email: 'admin@example.com',
        password: 'admin123',
        role: 'admin',
      },
    ]);

    console.log('Created users');

    // Create tasks for John
    const tasks = await Task.create([
      {
        title: 'Learn Express.js Routing',
        description: 'Understand route parameters, query strings, and middleware chains',
        status: 'done',
        priority: 'high',
        tags: ['backend', 'express'],
        user: users[0]._id,
      },
      {
        title: 'Master MongoDB Aggregation',
        description: 'Practice $match, $group, $lookup, $unwind pipeline stages',
        status: 'in-progress',
        priority: 'high',
        tags: ['database', 'mongodb'],
        user: users[0]._id,
      },
      {
        title: 'Implement JWT Authentication',
        description: 'Build login/register with JWT tokens and refresh token rotation',
        status: 'in-progress',
        priority: 'high',
        tags: ['security', 'auth'],
        user: users[0]._id,
      },
      {
        title: 'Write API Tests',
        description: 'Use Jest and Supertest for integration testing of all endpoints',
        status: 'todo',
        priority: 'medium',
        tags: ['testing'],
        user: users[0]._id,
      },
      {
        title: 'Deploy to AWS',
        description: 'Deploy backend to EC2/ECS with MongoDB Atlas and set up CI/CD',
        status: 'todo',
        priority: 'low',
        tags: ['devops', 'deployment'],
        user: users[0]._id,
      },
      {
        title: 'Learn Docker Basics',
        description: 'Containerize the MERN application with Docker and docker-compose',
        status: 'todo',
        priority: 'medium',
        tags: ['devops', 'docker'],
        user: users[0]._id,
        dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000), // 7 days from now
      },
      {
        title: 'Study System Design',
        description: 'Load balancing, caching, database sharding, message queues',
        status: 'todo',
        priority: 'high',
        tags: ['interview', 'system-design'],
        user: users[0]._id,
      },
    ]);

    console.log(`Created ${tasks.length} tasks`);
    console.log('\n--- Seed Complete ---');
    console.log('Test User: john@example.com / password123');
    console.log('Admin User: admin@example.com / admin123');

    process.exit(0);
  } catch (error) {
    console.error('Seed Error:', error);
    process.exit(1);
  }
};

seedDatabase();
