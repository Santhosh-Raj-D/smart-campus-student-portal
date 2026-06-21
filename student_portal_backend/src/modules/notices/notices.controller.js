const noticesService = require('./notices.service');
const ApiResponse = require('../../utils/apiResponse');
const statusCodes = require('../../constants/statusCodes');

class NoticesController {
  create = async (req, res) => {
    // Only Admin can create. Role checks are done in the routes middleware.
    const result = await noticesService.createNotice(req.body, req.user.id);
    return ApiResponse.success(res, 'Notice created successfully', result, statusCodes.CREATED);
  };

  list = async (req, res) => {
    // Role filtering is applied based on the logged-in user's role
    const result = await noticesService.getNoticesForUser(req.user.role);
    return ApiResponse.success(res, 'Notices retrieved successfully', result, statusCodes.OK);
  };
}

module.exports = new NoticesController();
