const enrollmentsService = require('./enrollments.service');
const coursesRepository = require('../courses/courses.repository');
const ApiResponse = require('../../utils/apiResponse');
const statusCodes = require('../../constants/statusCodes');

class EnrollmentsController {
  enroll = async (req, res) => {
    const { student_id, course_id } = req.body;
    const result = await enrollmentsService.enroll(student_id, course_id);
    return ApiResponse.success(res, 'Student enrolled successfully', result, statusCodes.OK);
  };

  drop = async (req, res) => {
    const { student_id, course_id } = req.body;
    const result = await enrollmentsService.drop(student_id, course_id);
    return ApiResponse.success(res, 'Student dropped from course successfully', result, statusCodes.OK);
  };

  getStudentCourses = async (req, res) => {
    const studentId = parseInt(req.params.studentId, 10);

    // Authorization Check
    if (req.user.role === 'STUDENT' && req.user.studentId !== studentId) {
      return ApiResponse.error(res, 'Access denied. You can only view your own enrollments.', statusCodes.FORBIDDEN);
    }

    const courses = await enrollmentsService.getStudentCourses(studentId);
    return ApiResponse.success(res, 'Student courses fetched successfully', courses, statusCodes.OK);
  };

  getCourseStudents = async (req, res) => {
    const courseId = parseInt(req.params.courseId, 10);

    // Authorization Check: Admin can view all. Faculty can view only if assigned. Students cannot view.
    if (req.user.role === 'STUDENT') {
      return ApiResponse.error(res, 'Access denied. Students cannot view course enrollment lists.', statusCodes.FORBIDDEN);
    }

    if (req.user.role === 'FACULTY') {
      const isAssigned = await coursesRepository.isFacultyAssigned(courseId, req.user.facultyId);
      if (!isAssigned) {
        return ApiResponse.error(res, 'Access denied. You are not assigned to teach this course.', statusCodes.FORBIDDEN);
      }
    }

    const students = await enrollmentsService.getCourseStudents(courseId);
    return ApiResponse.success(res, 'Course student list fetched successfully', students, statusCodes.OK);
  };
}

module.exports = new EnrollmentsController();
