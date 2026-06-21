const express = require('express');
const router = express.Router();
const facultyController = require('./faculty.controller');
const authMiddleware = require('../../middlewares/auth.middleware');
const roleMiddleware = require('../../middlewares/role.middleware');
const validateMiddleware = require('../../middlewares/validate.middleware');
const {
  createFacultyValidator,
  updateFacultyValidator
} = require('../../validators/faculty.validator');
const asyncHandler = require('../../utils/asyncHandler');

// All routes require auth
router.use(authMiddleware);

router.get('/', roleMiddleware('ADMIN'), asyncHandler(facultyController.getAll));
router.post('/', roleMiddleware('ADMIN'), createFacultyValidator, validateMiddleware, asyncHandler(facultyController.create));

router.get('/:id', roleMiddleware('ADMIN', 'FACULTY'), asyncHandler(facultyController.getById));
router.put('/:id', roleMiddleware('ADMIN'), updateFacultyValidator, validateMiddleware, asyncHandler(facultyController.update));
router.delete('/:id', roleMiddleware('ADMIN'), asyncHandler(facultyController.delete));

router.get('/:id/courses', roleMiddleware('ADMIN', 'FACULTY'), asyncHandler(facultyController.getCourses));

module.exports = router;
