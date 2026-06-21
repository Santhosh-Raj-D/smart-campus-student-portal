const dotenv = require('dotenv');
const path = require('path');

// Load environment variables from .env file
dotenv.config({ path: path.join(__dirname, '../../.env') });

module.exports = {
  PORT: process.env.PORT || 5000,
  DB: {
    HOST: process.env.DB_HOST || 'localhost',
    PORT: process.env.DB_PORT || 3306,
    USER: process.env.DB_USER || 'root',
    PASSWORD: process.env.DB_PASSWORD || 'root',
    NAME: process.env.DB_NAME || 'student_portal_db'
  },
  JWT: {
    SECRET: process.env.JWT_SECRET || 'supersecretjwtkey123',
    EXPIRES_IN: process.env.JWT_EXPIRES_IN || '7d'
  }
};
