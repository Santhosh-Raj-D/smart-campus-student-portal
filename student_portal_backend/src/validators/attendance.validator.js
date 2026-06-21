const { body } = require('express-validator');

const markAttendanceValidator = [
  body('student_id')
    .isInt().withMessage('Student ID must be an integer'),
  body('course_id')
    .isInt().withMessage('Course ID must be an integer'),
  body('attendance_date')
    .isDate({ format: 'YYYY-MM-DD' }).withMessage('Attendance date must be in YYYY-MM-DD format'),
  body('status')
    .isIn(['PRESENT', 'ABSENT', 'LATE']).withMessage('Status must be PRESENT, ABSENT, or LATE')
];

module.exports = {
  markAttendanceValidator
};
