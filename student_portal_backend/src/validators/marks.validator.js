const { body } = require('express-validator');

const enterMarksValidator = [
  body('student_id')
    .isInt().withMessage('Student ID must be an integer'),
  body('course_id')
    .isInt().withMessage('Course ID must be an integer'),
  body('exam_type')
    .isIn(['ASSIGNMENT', 'MID', 'LAB', 'INTERNAL', 'FINAL']).withMessage('Exam type must be ASSIGNMENT, MID, LAB, INTERNAL, or FINAL'),
  body('max_marks')
    .isFloat({ min: 0.1 }).withMessage('Max marks must be a positive number'),
  body('obtained_marks')
    .isFloat({ min: 0 }).withMessage('Obtained marks must be 0 or a positive number')
    .custom((value, { req }) => {
      const max = parseFloat(req.body.max_marks);
      const obtained = parseFloat(value);
      if (obtained > max) {
        throw new Error('Obtained marks cannot exceed maximum marks');
      }
      return true;
    }),
  body('remarks')
    .optional()
    .trim()
];

module.exports = {
  enterMarksValidator
};
