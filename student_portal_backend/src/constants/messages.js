module.exports = {
  AUTH: {
    REGISTER_SUCCESS: 'Registration successful',
    LOGIN_SUCCESS: 'Login successful',
    PASSWORD_CHANGE_SUCCESS: 'Password changed successfully',
    INVALID_CREDENTIALS: 'Invalid email or password',
    USER_NOT_FOUND: 'User not found',
    UNAUTHORIZED: 'Access denied. No token provided.',
    INVALID_TOKEN: 'Invalid or expired token.',
    FORBIDDEN: 'Access denied. You do not have the required permissions.'
  },
  DATABASE: {
    CONNECTION_ERROR: 'Database connection failed',
    QUERY_ERROR: 'Database operation failed'
  },
  GLOBAL: {
    NOT_FOUND: 'Resource not found',
    INTERNAL_SERVER_ERROR: 'Something went wrong on the server',
    VALIDATION_ERROR: 'Validation failed'
  }
};
