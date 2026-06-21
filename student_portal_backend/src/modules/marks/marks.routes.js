const express = require('express');
const router = express.Router();
const marksController = require('./marks.controller');
const authMiddleware = require('../../middlewares/auth.middleware');
const roleMiddleware = require('../../middlewares/role.middleware');
const validateMiddleware = require('../../middlewares/validate.middleware');
const { enterMarksValidator } = require('../../validators/marks.validator');
const asyncHandler = require('../../utils/asyncHandler');

// All routes require auth
router.use(authMiddleware);

router.post('/', roleMiddleware('FACULTY'), enterMarksValidator, validateMiddleware, asyncHandler(marksController.enter));
router.get('/student/:studentId', roleMiddleware('ADMIN', 'STUDENT'), asyncHandler(marksController.getStudentMarks));
router.get('/report/course/:courseId', roleMiddleware('ADMIN'), asyncHandler(marksController.getCourseReport));

module.exports = router;
