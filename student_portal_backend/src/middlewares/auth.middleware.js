const jwt = require('../utils/jwt');
const db = require('../config/db');
const statusCodes = require('../constants/statusCodes');
const messages = require('../constants/messages');
const asyncHandler = require('../utils/asyncHandler');

const authMiddleware = asyncHandler(async (req, res, next) => {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    return res.status(statusCodes.UNAUTHORIZED).json({
      success: false,
      message: messages.AUTH.UNAUTHORIZED
    });
  }

  const token = authHeader.split(' ')[1];
  const decoded = jwt.verifyToken(token);
  if (!decoded) {
    return res.status(statusCodes.UNAUTHORIZED).json({
      success: false,
      message: messages.AUTH.INVALID_TOKEN
    });
  }

  // Fetch user from DB to ensure they still exist and are active
  const [users] = await db.query(
    'SELECT id, full_name, email, role, is_active FROM users WHERE id = ?',
    [decoded.id]
  );

  if (users.length === 0) {
    return res.status(statusCodes.UNAUTHORIZED).json({
      success: false,
      message: messages.AUTH.USER_NOT_FOUND
    });
  }

  const user = users[0];
  if (!user.is_active) {
    return res.status(statusCodes.FORBIDDEN).json({
      success: false,
      message: 'Your account is deactivated'
    });
  }

  // Attach student_id or faculty_id if applicable
  if (user.role === 'STUDENT') {
    const [students] = await db.query(
      'SELECT id, department, year_of_study, semester, section FROM students WHERE user_id = ?',
      [user.id]
    );
    if (students.length > 0) {
      user.studentId = students[0].id;
      user.studentDetails = students[0];
    }
  } else if (user.role === 'FACULTY') {
    const [faculty] = await db.query(
      'SELECT id, department FROM faculty WHERE user_id = ?',
      [user.id]
    );
    if (faculty.length > 0) {
      user.facultyId = faculty[0].id;
      user.facultyDetails = faculty[0];
    }
  }

  req.user = user;
  next();
});

module.exports = authMiddleware;
