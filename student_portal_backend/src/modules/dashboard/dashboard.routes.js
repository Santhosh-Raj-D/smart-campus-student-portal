const express = require('express');
const router = express.Router();
const dashboardController = require('./dashboard.controller');
const authMiddleware = require('../../middlewares/auth.middleware');
const roleMiddleware = require('../../middlewares/role.middleware');
const asyncHandler = require('../../utils/asyncHandler');

// All routes require auth
router.use(authMiddleware);

router.get('/admin', roleMiddleware('ADMIN'), asyncHandler(dashboardController.getAdmin));
router.get('/faculty', roleMiddleware('FACULTY'), asyncHandler(dashboardController.getFaculty));
router.get('/student', roleMiddleware('STUDENT'), asyncHandler(dashboardController.getStudent));

module.exports = router;
