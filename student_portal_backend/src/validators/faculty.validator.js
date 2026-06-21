const { body } = require('express-validator');

const createFacultyValidator = [
  body('email')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail()
    .trim(),
  body('password')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  body('full_name')
    .notEmpty().withMessage('Full name is required')
    .trim(),
  body('faculty_code')
    .notEmpty().withMessage('Faculty code is required')
    .trim(),
  body('phone')
    .optional()
    .isLength({ min: 10, max: 15 }).withMessage('Phone number must be between 10 and 15 digits'),
  body('department')
    .notEmpty().withMessage('Department is required')
    .trim(),
  body('designation')
    .notEmpty().withMessage('Designation is required')
    .trim(),
  body('qualification')
    .notEmpty().withMessage('Qualification is required')
    .trim(),
  body('experience_years')
    .isInt({ min: 0 }).withMessage('Experience years must be a positive integer'),
  body('joining_date')
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('Joining date must be a valid date in YYYY-MM-DD format')
];

const updateFacultyValidator = [
  body('full_name')
    .optional()
    .notEmpty().withMessage('Full name cannot be empty')
    .trim(),
  body('phone')
    .optional()
    .isLength({ min: 10, max: 15 }).withMessage('Phone number must be between 10 and 15 digits'),
  body('department')
    .optional()
    .notEmpty().withMessage('Department cannot be empty')
    .trim(),
  body('designation')
    .optional()
    .notEmpty().withMessage('Designation cannot be empty')
    .trim(),
  body('qualification')
    .optional()
    .notEmpty().withMessage('Qualification cannot be empty')
    .trim(),
  body('experience_years')
    .optional()
    .isInt({ min: 0 }).withMessage('Experience years must be a positive integer'),
  body('status')
    .optional()
    .isIn(['ACTIVE', 'INACTIVE']).withMessage('Status must be ACTIVE or INACTIVE')
];

module.exports = {
  createFacultyValidator,
  updateFacultyValidator
};
