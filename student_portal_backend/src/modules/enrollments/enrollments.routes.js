const express = require('express');
const router = express.Router();
const enrollmentsController = require('./enrollments.controller');
const authMiddleware = require('../../middlewares/auth.middleware');
const roleMiddleware = require('../../middlewares/role.middleware');
const validateMiddleware = require('../../middlewares/validate.middleware');
const {
  enrollValidator,
  dropValidator
} = require('../../validators/enrollment.validator');
const asyncHandler = require('../../utils/asyncHandler');

// All routes require auth
router.use(authMiddleware);

router.post('/enroll', roleMiddleware('ADMIN'), enrollValidator, validateMiddleware, asyncHandler(enrollmentsController.enroll));
router.post('/drop', roleMiddleware('ADMIN'), dropValidator, validateMiddleware, asyncHandler(enrollmentsController.drop));
router.get('/student/:studentId', roleMiddleware('ADMIN', 'STUDENT'), asyncHandler(enrollmentsController.getStudentCourses));
router.get('/course/:courseId', roleMiddleware('ADMIN', 'FACULTY'), asyncHandler(enrollmentsController.getCourseStudents));

module.exports = router;
