const express = require('express');
const router = express.Router();
const coursesController = require('./courses.controller');
const authMiddleware = require('../../middlewares/auth.middleware');
const roleMiddleware = require('../../middlewares/role.middleware');
const validateMiddleware = require('../../middlewares/validate.middleware');
const {
  createCourseValidator,
  updateCourseValidator,
  assignFacultyValidator
} = require('../../validators/course.validator');
const asyncHandler = require('../../utils/asyncHandler');

// All routes require auth
router.use(authMiddleware);

router.get('/', roleMiddleware('ADMIN', 'FACULTY', 'STUDENT'), asyncHandler(coursesController.getAll));
router.post('/', roleMiddleware('ADMIN'), createCourseValidator, validateMiddleware, asyncHandler(coursesController.create));
router.post('/assign-faculty', roleMiddleware('ADMIN'), assignFacultyValidator, validateMiddleware, asyncHandler(coursesController.assignFaculty));

router.get('/:id', roleMiddleware('ADMIN', 'FACULTY', 'STUDENT'), asyncHandler(coursesController.getById));
router.put('/:id', roleMiddleware('ADMIN'), updateCourseValidator, validateMiddleware, asyncHandler(coursesController.update));
router.delete('/:id', roleMiddleware('ADMIN'), asyncHandler(coursesController.delete));

module.exports = router;
