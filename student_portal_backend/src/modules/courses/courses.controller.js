const coursesService = require('./courses.service');
const ApiResponse = require('../../utils/apiResponse');
const statusCodes = require('../../constants/statusCodes');

class CoursesController {
  getAll = async (req, res) => {
    const { department, semester } = req.query;
    const result = await coursesService.getAllCourses({ department, semester }, req.query);
    return ApiResponse.success(res, 'Courses fetched successfully', result, statusCodes.OK);
  };

  getById = async (req, res) => {
    const id = parseInt(req.params.id, 10);
    const course = await coursesService.getCourseById(id);
    return ApiResponse.success(res, 'Course fetched successfully', course, statusCodes.OK);
  };

  create = async (req, res) => {
    const course = await coursesService.createCourse(req.body);
    return ApiResponse.success(res, 'Course created successfully', course, statusCodes.CREATED);
  };

  update = async (req, res) => {
    const id = parseInt(req.params.id, 10);
    const course = await coursesService.updateCourse(id, req.body);
    return ApiResponse.success(res, 'Course updated successfully', course, statusCodes.OK);
  };

  delete = async (req, res) => {
    const id = parseInt(req.params.id, 10);
    await coursesService.deleteCourse(id);
    return ApiResponse.success(res, 'Course deleted successfully', null, statusCodes.OK);
  };

  assignFaculty = async (req, res) => {
    const { course_id, faculty_id } = req.body;
    const result = await coursesService.assignFaculty(course_id, faculty_id);
    return ApiResponse.success(res, 'Faculty assigned to course successfully', result, statusCodes.OK);
  };
}

module.exports = new CoursesController();
