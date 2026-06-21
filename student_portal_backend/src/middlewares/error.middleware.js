const statusCodes = require('../constants/statusCodes');
const messages = require('../constants/messages');

const errorMiddleware = (err, req, res, next) => {
  console.error('Unhandled Error:', err);

  const statusCode = err.statusCode || statusCodes.INTERNAL_SERVER_ERROR;
  const message = err.message || messages.GLOBAL.INTERNAL_SERVER_ERROR;

  // Custom DB error handling
  if (err.code === 'ER_DUP_ENTRY') {
    return res.status(statusCodes.BAD_REQUEST).json({
      success: false,
      message: 'A record with duplicate unique fields already exists.',
      details: err.sqlMessage
    });
  }

  res.status(statusCode).json({
    success: false,
    message,
    errors: err.errors || null
  });
};

module.exports = errorMiddleware;
