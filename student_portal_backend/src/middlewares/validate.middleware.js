const { validationResult } = require('express-validator');
const statusCodes = require('../constants/statusCodes');
const messages = require('../constants/messages');

const validateMiddleware = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(statusCodes.BAD_REQUEST).json({
      success: false,
      message: messages.GLOBAL.VALIDATION_ERROR,
      errors: errors.array().map(err => ({
        field: err.path,
        message: err.msg
      }))
    });
  }
  next();
};

module.exports = validateMiddleware;
