const express = require('express');
const router = express.Router();
const attendanceController = require('./attendance.controller');
const authMiddleware = require('../../middlewares/auth.middleware');
const roleMiddleware = require('../../middlewares/role.middleware');
const validateMiddleware = require('../../middlewares/validate.middleware');
const { markAttendanceValidator } = require('../../validators/attendance.validator');
const asyncHandler = require('../../utils/asyncHandler');

// All routes require auth
router.use(authMiddleware);

router.post('/', roleMiddleware('FACULTY'), markAttendanceValidator, validateMiddleware, asyncHandler(attendanceController.mark));
router.get('/student/:studentId', roleMiddleware('ADMIN', 'STUDENT'), asyncHandler(attendanceController.getStudentStats));
router.get('/report/course/:courseId', roleMiddleware('ADMIN'), asyncHandler(attendanceController.getCourseReport));

module.exports = router;
