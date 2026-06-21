const dashboardService = require('./dashboard.service');
const ApiResponse = require('../../utils/apiResponse');
const statusCodes = require('../../constants/statusCodes');

class DashboardController {
  getAdmin = async (req, res) => {
    const stats = await dashboardService.getAdminDashboard();
    return ApiResponse.success(res, 'Admin dashboard stats fetched successfully', stats, statusCodes.OK);
  };

  getFaculty = async (req, res) => {
    const stats = await dashboardService.getFacultyDashboard(req.user.facultyId);
    return ApiResponse.success(res, 'Faculty dashboard stats fetched successfully', stats, statusCodes.OK);
  };

  getStudent = async (req, res) => {
    const stats = await dashboardService.getStudentDashboard(req.user.studentId);
    return ApiResponse.success(res, 'Student dashboard stats fetched successfully', stats, statusCodes.OK);
  };
}

module.exports = new DashboardController();
