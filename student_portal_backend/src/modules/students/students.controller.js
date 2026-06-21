const studentsService = require('./students.service');
const ApiResponse = require('../../utils/apiResponse');
const statusCodes = require('../../constants/statusCodes');

class StudentsController {
  getAll = async (req, res) => {
    const { department, year_of_study, semester, section } = req.query;
    const result = await studentsService.getAllStudents(
      { department, year_of_study, semester, section },
      req.query
    );
    return ApiResponse.success(res, 'Students fetched successfully', result, statusCodes.OK);
  };

  getById = async (req, res) => {
    const id = parseInt(req.params.id, 10);
    
    // Authorization Check: Student can only access their own ID
    if (req.user.role === 'STUDENT' && req.user.studentId !== id) {
      return ApiResponse.error(res, 'Access denied. You can only access your own profile.', statusCodes.FORBIDDEN);
    }

    const student = await studentsService.getStudentById(id);
    return ApiResponse.success(res, 'Student profile fetched successfully', student, statusCodes.OK);
  };

  create = async (req, res) => {
    const student = await studentsService.createStudent(req.body);
    return ApiResponse.success(res, 'Student created successfully', student, statusCodes.CREATED);
  };

  update = async (req, res) => {
    const id = parseInt(req.params.id, 10);
    const student = await studentsService.updateStudent(id, req.body);
    return ApiResponse.success(res, 'Student profile updated successfully', student, statusCodes.OK);
  };

  delete = async (req, res) => {
    const id = parseInt(req.params.id, 10);
    await studentsService.deleteStudent(id);
    return ApiResponse.success(res, 'Student deleted successfully', null, statusCodes.OK);
  };

  getCourses = async (req, res) => {
    const id = parseInt(req.params.id, 10);

    // Authorization Check
    if (req.user.role === 'STUDENT' && req.user.studentId !== id) {
      return ApiResponse.error(res, 'Access denied. You can only access your own courses.', statusCodes.FORBIDDEN);
    }

    const courses = await studentsService.getStudentCourses(id);
    return ApiResponse.success(res, 'Enrolled courses fetched successfully', courses, statusCodes.OK);
  };

  getAttendance = async (req, res) => {
    const id = parseInt(req.params.id, 10);

    // Authorization Check
    if (req.user.role === 'STUDENT' && req.user.studentId !== id) {
      return ApiResponse.error(res, 'Access denied. You can only access your own attendance records.', statusCodes.FORBIDDEN);
    }

    const attendance = await studentsService.getStudentAttendance(id);
    return ApiResponse.success(res, 'Attendance records fetched successfully', attendance, statusCodes.OK);
  };

  getMarks = async (req, res) => {
    const id = parseInt(req.params.id, 10);

    // Authorization Check
    if (req.user.role === 'STUDENT' && req.user.studentId !== id) {
      return ApiResponse.error(res, 'Access denied. You can only access your own marks.', statusCodes.FORBIDDEN);
    }

    const marks = await studentsService.getStudentMarks(id);
    return ApiResponse.success(res, 'Marks fetched successfully', marks, statusCodes.OK);
  };
}

module.exports = new StudentsController();
