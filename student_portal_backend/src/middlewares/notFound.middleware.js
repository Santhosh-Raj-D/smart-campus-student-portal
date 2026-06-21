const statusCodes = require('../constants/statusCodes');
const messages = require('../constants/messages');

const notFoundMiddleware = (req, res, next) => {
  res.status(statusCodes.NOT_FOUND).json({
    success: false,
    message: `${messages.GLOBAL.NOT_FOUND}: ${req.originalUrl}`
  });
};

module.exports = notFoundMiddleware;
