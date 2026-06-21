const attendanceService = require('./attendance.service');
const ApiResponse = require('../../utils/apiResponse');
const statusCodes = require('../../constants/statusCodes');

class AttendanceController {
  mark = async (req, res) => {
    // Only faculty can mark attendance. The roleMiddleware guarantees req.user.role === 'FACULTY'.
    const facultyId = req.user.facultyId;
    if (!facultyId) {
      return ApiResponse.error(res, 'Access denied. Faculty profile not found for this user.', statusCodes.FORBIDDEN);
    }

    const result = await attendanceService.markAttendance(req.body, facultyId);
    return ApiResponse.success(res, 'Attendance marked successfully', result, statusCodes.OK);
  };

  getStudentStats = async (req, res) => {
    const studentId = parseInt(req.params.studentId, 10);

    // Authorization: Admin can view any. Student can view only their own.
    if (req.user.role === 'STUDENT' && req.user.studentId !== studentId) {
      return ApiResponse.error(res, 'Access denied. You can only view your own attendance stats.', statusCodes.FORBIDDEN);
    }

    const stats = await attendanceService.getStudentAttendanceStats(studentId);
    return ApiResponse.success(res, 'Student attendance statistics fetched successfully', stats, statusCodes.OK);
  };

  getCourseReport = async (req, res) => {
    const courseId = parseInt(req.params.courseId, 10);
    // ADMIN only. Route middleware takes care of it, but good to get data.
    const report = await attendanceService.getCourseAttendanceReport(courseId);
    return ApiResponse.success(res, 'Course attendance report fetched successfully', report, statusCodes.OK);
  };
}

module.exports = new AttendanceController();
