const authService = require('./auth.service');
const ApiResponse = require('../../utils/apiResponse');
const statusCodes = require('../../constants/statusCodes');
const messages = require('../../constants/messages');

class AuthController {
  register = async (req, res) => {
    const { full_name, email, password, role } = req.body;
    const user = await authService.register(full_name, email, password, role);
    return ApiResponse.success(res, messages.AUTH.REGISTER_SUCCESS, user, statusCodes.CREATED);
  };

  login = async (req, res) => {
    const { email, password } = req.body;
    const result = await authService.login(email, password);
    return ApiResponse.success(res, messages.AUTH.LOGIN_SUCCESS, result, statusCodes.OK);
  };

  getMe = async (req, res) => {
    // req.user is set by authMiddleware and includes studentId/facultyId details
    return ApiResponse.success(res, 'User profile fetched successfully', req.user, statusCodes.OK);
  };

  changePassword = async (req, res) => {
    const { old_password, new_password } = req.body;
    await authService.changePassword(req.user.id, old_password, new_password);
    return ApiResponse.success(res, messages.AUTH.PASSWORD_CHANGE_SUCCESS, null, statusCodes.OK);
  };

  logout = async (req, res) => {
    return ApiResponse.success(res, 'Logged out successfully', null, statusCodes.OK);
  };
}

module.exports = new AuthController();
