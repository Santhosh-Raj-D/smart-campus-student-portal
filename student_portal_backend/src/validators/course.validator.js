const { body } = require('express-validator');

const createCourseValidator = [
  body('course_code')
    .notEmpty().withMessage('Course code is required')
    .trim(),
  body('course_name')
    .notEmpty().withMessage('Course name is required')
    .trim(),
  body('description')
    .optional()
    .trim(),
  body('department')
    .notEmpty().withMessage('Department is required')
    .trim(),
  body('semester')
    .isInt({ min: 1, max: 8 }).withMessage('Semester must be between 1 and 8'),
  body('credits')
    .isInt({ min: 1, max: 6 }).withMessage('Credits must be between 1 and 6'),
  body('total_classes')
    .isInt({ min: 1 }).withMessage('Total classes must be a positive integer')
];

const updateCourseValidator = [
  body('course_code')
    .optional()
    .notEmpty().withMessage('Course code cannot be empty')
    .trim(),
  body('course_name')
    .optional()
    .notEmpty().withMessage('Course name cannot be empty')
    .trim(),
  body('description')
    .optional()
    .trim(),
  body('department')
    .optional()
    .notEmpty().withMessage('Department cannot be empty')
    .trim(),
  body('semester')
    .optional()
    .isInt({ min: 1, max: 8 }).withMessage('Semester must be between 1 and 8'),
  body('credits')
    .optional()
    .isInt({ min: 1, max: 6 }).withMessage('Credits must be between 1 and 6'),
  body('total_classes')
    .optional()
    .isInt({ min: 1 }).withMessage('Total classes must be a positive integer')
];

const assignFacultyValidator = [
  body('course_id')
    .isInt().withMessage('Course ID must be an integer'),
  body('faculty_id')
    .isInt().withMessage('Faculty ID must be an integer')
];

module.exports = {
  createCourseValidator,
  updateCourseValidator,
  assignFacultyValidator
};
