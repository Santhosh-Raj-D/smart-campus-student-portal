const { body } = require('express-validator');

const createNoticeValidator = [
  body('title')
    .notEmpty().withMessage('Title is required')
    .trim(),
  body('content')
    .notEmpty().withMessage('Content is required')
    .trim(),
  body('audience')
    .isIn(['ALL', 'STUDENTS', 'FACULTY']).withMessage('Audience must be ALL, STUDENTS, or FACULTY')
];

module.exports = {
  createNoticeValidator
};
