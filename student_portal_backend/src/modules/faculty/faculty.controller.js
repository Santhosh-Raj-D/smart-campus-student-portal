const facultyService = require('./faculty.service');
const ApiResponse = require('../../utils/apiResponse');
const statusCodes = require('../../constants/statusCodes');

class FacultyController {
  getAll = async (req, res) => {
    const result = await facultyService.getAllFaculty(req.query);
    return ApiResponse.success(res, 'Faculty members fetched successfully', result, statusCodes.OK);
  };

  getById = async (req, res) => {
    const id = parseInt(req.params.id, 10);

    // Authorization check
    if (req.user.role === 'FACULTY' && req.user.facultyId !== id) {
      return ApiResponse.error(res, 'Access denied. You can only access your own profile.', statusCodes.FORBIDDEN);
    }

    const faculty = await facultyService.getFacultyById(id);
    return ApiResponse.success(res, 'Faculty profile fetched successfully', faculty, statusCodes.OK);
  };

  create = async (req, res) => {
    const faculty = await facultyService.createFaculty(req.body);
    return ApiResponse.success(res, 'Faculty created successfully', faculty, statusCodes.CREATED);
  };

  update = async (req, res) => {
    const id = parseInt(req.params.id, 10);
    const faculty = await facultyService.updateFaculty(id, req.body);
    return ApiResponse.success(res, 'Faculty profile updated successfully', faculty, statusCodes.OK);
  };

  delete = async (req, res) => {
    const id = parseInt(req.params.id, 10);
    await facultyService.deleteFaculty(id);
    return ApiResponse.success(res, 'Faculty member deleted successfully', null, statusCodes.OK);
  };

  getCourses = async (req, res) => {
    const id = parseInt(req.params.id, 10);

    // Authorization check
    if (req.user.role === 'FACULTY' && req.user.facultyId !== id) {
      return ApiResponse.error(res, 'Access denied. You can only access your own assigned courses.', statusCodes.FORBIDDEN);
    }

    const courses = await facultyService.getFacultyCourses(id);
    return ApiResponse.success(res, 'Assigned courses fetched successfully', courses, statusCodes.OK);
  };
}

module.exports = new FacultyController();
