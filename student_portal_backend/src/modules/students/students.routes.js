const express = require('express');
const router = express.Router();
const studentsController = require('./students.controller');
const authMiddleware = require('../../middlewares/auth.middleware');
const roleMiddleware = require('../../middlewares/role.middleware');
const validateMiddleware = require('../../middlewares/validate.middleware');
const {
  createStudentValidator,
  updateStudentValidator
} = require('../../validators/student.validator');
const asyncHandler = require('../../utils/asyncHandler');

// All routes require auth
router.use(authMiddleware);

router.get('/', roleMiddleware('ADMIN'), asyncHandler(studentsController.getAll));
router.post('/', roleMiddleware('ADMIN'), createStudentValidator, validateMiddleware, asyncHandler(studentsController.create));

router.get('/:id', roleMiddleware('ADMIN', 'STUDENT'), asyncHandler(studentsController.getById));
router.put('/:id', roleMiddleware('ADMIN'), updateStudentValidator, validateMiddleware, asyncHandler(studentsController.update));
router.delete('/:id', roleMiddleware('ADMIN'), asyncHandler(studentsController.delete));

router.get('/:id/courses', roleMiddleware('ADMIN', 'STUDENT'), asyncHandler(studentsController.getCourses));
router.get('/:id/attendance', roleMiddleware('ADMIN', 'STUDENT'), asyncHandler(studentsController.getAttendance));
router.get('/:id/marks', roleMiddleware('ADMIN', 'STUDENT'), asyncHandler(studentsController.getMarks));

module.exports = router;
