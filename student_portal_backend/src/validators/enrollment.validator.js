const { body } = require('express-validator');

const enrollValidator = [
  body('student_id')
    .isInt().withMessage('Student ID must be an integer'),
  body('course_id')
    .isInt().withMessage('Course ID must be an integer')
];

const dropValidator = [
  body('student_id')
    .isInt().withMessage('Student ID must be an integer'),
  body('course_id')
    .isInt().withMessage('Course ID must be an integer')
];

module.exports = {
  enrollValidator,
  dropValidator
};
