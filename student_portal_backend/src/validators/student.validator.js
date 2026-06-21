const { body } = require('express-validator');

const createStudentValidator = [
  body('email')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail()
    .trim(),
  body('password')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  body('full_name')
    .notEmpty().withMessage('Full name is required')
    .trim(),
  body('student_code')
    .notEmpty().withMessage('Student code is required')
    .trim(),
  body('phone')
    .optional()
    .isLength({ min: 10, max: 15 }).withMessage('Phone number must be between 10 and 15 digits'),
  body('gender')
    .isIn(['MALE', 'FEMALE', 'OTHER']).withMessage('Gender must be MALE, FEMALE, or OTHER'),
  body('date_of_birth')
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('Date of birth must be a valid date in YYYY-MM-DD format'),
  body('department')
    .notEmpty().withMessage('Department is required')
    .trim(),
  body('year_of_study')
    .isInt({ min: 1, max: 4 }).withMessage('Year of study must be between 1 and 4'),
  body('semester')
    .isInt({ min: 1, max: 8 }).withMessage('Semester must be between 1 and 8'),
  body('section')
    .notEmpty().withMessage('Section is required')
    .trim(),
  body('address')
    .optional()
    .trim(),
  body('guardian_name')
    .optional()
    .trim(),
  body('guardian_phone')
    .optional()
    .isLength({ min: 10, max: 15 }).withMessage('Guardian phone must be between 10 and 15 digits'),
  body('admission_date')
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('Admission date must be a valid date in YYYY-MM-DD format')
];

const updateStudentValidator = [
  body('full_name')
    .optional()
    .notEmpty().withMessage('Full name cannot be empty')
    .trim(),
  body('phone')
    .optional()
    .isLength({ min: 10, max: 15 }).withMessage('Phone number must be between 10 and 15 digits'),
  body('gender')
    .optional()
    .isIn(['MALE', 'FEMALE', 'OTHER']).withMessage('Gender must be MALE, FEMALE, or OTHER'),
  body('date_of_birth')
    .optional()
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('Date of birth must be in YYYY-MM-DD format'),
  body('department')
    .optional()
    .notEmpty().withMessage('Department cannot be empty')
    .trim(),
  body('year_of_study')
    .optional()
    .isInt({ min: 1, max: 4 }).withMessage('Year of study must be between 1 and 4'),
  body('semester')
    .optional()
    .isInt({ min: 1, max: 8 }).withMessage('Semester must be between 1 and 8'),
  body('section')
    .optional()
    .notEmpty().withMessage('Section cannot be empty')
    .trim(),
  body('address')
    .optional()
    .trim(),
  body('guardian_name')
    .optional()
    .trim(),
  body('guardian_phone')
    .optional()
    .isLength({ min: 10, max: 15 }).withMessage('Guardian phone must be between 10 and 15 digits'),
  body('status')
    .optional()
    .isIn(['ACTIVE', 'INACTIVE', 'GRADUATED']).withMessage('Status must be ACTIVE, INACTIVE, or GRADUATED')
];

module.exports = {
  createStudentValidator,
  updateStudentValidator
};
