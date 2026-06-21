const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const morgan = require('morgan');

// Import Middlewares
const notFoundMiddleware = require('./middlewares/notFound.middleware');
const errorMiddleware = require('./middlewares/error.middleware');

// Import Routes
const authRoutes = require('./modules/auth/auth.routes');
const studentRoutes = require('./modules/students/students.routes');
const facultyRoutes = require('./modules/faculty/faculty.routes');
const courseRoutes = require('./modules/courses/courses.routes');
const enrollmentRoutes = require('./modules/enrollments/enrollments.routes');
const attendanceRoutes = require('./modules/attendance/attendance.routes');
const marksRoutes = require('./modules/marks/marks.routes');
const noticesRoutes = require('./modules/notices/notices.routes');
const dashboardRoutes = require('./modules/dashboard/dashboard.routes');

const app = express();

// Security Middlewares
app.use(helmet());
app.use(cors());

// Body Parsers
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Request Logging
app.use(morgan('dev'));

// API Routes
const basePath = '/api/v1';
app.use(`${basePath}/auth`, authRoutes);
app.use(`${basePath}/students`, studentRoutes);
app.use(`${basePath}/faculty`, facultyRoutes);
app.use(`${basePath}/courses`, courseRoutes);
app.use(`${basePath}/enrollments`, enrollmentRoutes);
app.use(`${basePath}/attendance`, attendanceRoutes);
app.use(`${basePath}/marks`, marksRoutes);
app.use(`${basePath}/notices`, noticesRoutes);
app.use(`${basePath}/dashboard`, dashboardRoutes);

// Base route test
app.get('/', (req, res) => {
  res.json({ message: 'Welcome to the Smart Campus Student Portal REST API!' });
});

// Fallback Route (404)
app.use(notFoundMiddleware);

// Centralized Error Handler
app.use(errorMiddleware);

module.exports = app;
