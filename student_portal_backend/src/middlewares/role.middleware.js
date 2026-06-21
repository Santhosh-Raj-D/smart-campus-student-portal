const statusCodes = require('../constants/statusCodes');
const messages = require('../constants/messages');

const roleMiddleware = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(statusCodes.UNAUTHORIZED).json({
        success: false,
        message: messages.AUTH.UNAUTHORIZED
      });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(statusCodes.FORBIDDEN).json({
        success: false,
        message: messages.AUTH.FORBIDDEN
      });
    }

    next();
  };
};

module.exports = roleMiddleware;
