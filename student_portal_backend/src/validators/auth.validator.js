const { body } = require('express-validator');

const registerValidator = [
  body('email')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail()
    .trim(),
  body('password')
    .isLength({ min: 6 }).withMessage('Password must be at least 6 characters long'),
  body('full_name')
    .notEmpty().withMessage('Full name is required')
    .trim(),
  body('role')
    .isIn(['ADMIN', 'FACULTY', 'STUDENT']).withMessage('Role must be one of ADMIN, FACULTY, STUDENT')
];

const loginValidator = [
  body('email')
    .isEmail().withMessage('Please provide a valid email address')
    .normalizeEmail()
    .trim(),
  body('password')
    .notEmpty().withMessage('Password is required')
];

const changePasswordValidator = [
  body('old_password')
    .notEmpty().withMessage('Old password is required'),
  body('new_password')
    .isLength({ min: 6 }).withMessage('New password must be at least 6 characters long')
];

module.exports = {
  registerValidator,
  loginValidator,
  changePasswordValidator
};
