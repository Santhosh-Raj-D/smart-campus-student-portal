const marksService = require('./marks.service');
const ApiResponse = require('../../utils/apiResponse');
const statusCodes = require('../../constants/statusCodes');

class MarksController {
  enter = async (req, res) => {
    const facultyId = req.user.facultyId;
    if (!facultyId) {
      return ApiResponse.error(res, 'Access denied. Faculty profile not found for this user.', statusCodes.FORBIDDEN);
    }

    const result = await marksService.enterMarks(req.body, facultyId);
    return ApiResponse.success(res, 'Marks entered successfully', result, statusCodes.CREATED);
  };

  getStudentMarks = async (req, res) => {
    const studentId = parseInt(req.params.studentId, 10);

    // Authorization check
    if (req.user.role === 'STUDENT' && req.user.studentId !== studentId) {
      return ApiResponse.error(res, 'Access denied. You can only view your own marks.', statusCodes.FORBIDDEN);
    }

    const marks = await marksService.getStudentMarks(studentId);
    return ApiResponse.success(res, 'Student marks fetched successfully', marks, statusCodes.OK);
  };

  getCourseReport = async (req, res) => {
    const courseId = parseInt(req.params.courseId, 10);
    // ADMIN only, enforced in routes, but let's query
    const report = await marksService.getCourseMarksReport(courseId);
    return ApiResponse.success(res, 'Course marks report fetched successfully', report, statusCodes.OK);
  };
}

module.exports = new MarksController();
