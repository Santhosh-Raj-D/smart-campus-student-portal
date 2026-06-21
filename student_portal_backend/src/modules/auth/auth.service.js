const bcrypt = require('bcrypt');
const authRepository = require('./auth.repository');
const jwt = require('../../utils/jwt');

class AuthService {
  async register(fullName, email, password, role) {
    const existingUser = await authRepository.findByEmail(email);
    if (existingUser) {
      const error = new Error('Email is already registered');
      error.statusCode = 400;
      throw error;
    }

    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(password, saltRounds);

    const userId = await authRepository.createUser(fullName, email, passwordHash, role);
    const user = await authRepository.findById(userId);

    // If role is STUDENT or FACULTY, they will need a profile created by the admin or themselves
    // In our system, the admin creates students/faculty records directly, which also creates their user.
    // For general self-registration (usually just users or students, but let's register generic users as needed):
    return user;
  }

  async login(email, password) {
    const user = await authRepository.findByEmail(email);
    if (!user) {
      const error = new Error('Invalid email or password');
      error.statusCode = 401;
      throw error;
    }

    if (!user.is_active) {
      const error = new Error('Account is deactivated');
      error.statusCode = 403;
      throw error;
    }

    const isMatch = await bcrypt.compare(password, user.password_hash);
    if (!isMatch) {
      const error = new Error('Invalid email or password');
      error.statusCode = 401;
      throw error;
    }

    const token = jwt.generateToken({ id: user.id, email: user.email, role: user.role });
    
    return {
      token,
      user: {
        id: user.id,
        full_name: user.full_name,
        email: user.email,
        role: user.role
      }
    };
  }

  async getMe(userId) {
    const user = await authRepository.findById(userId);
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }
    return user;
  }

  async changePassword(userId, oldPassword, newPassword) {
    // We need the password hash, so fetch full user
    const [rows] = await require('../../config/db').query('SELECT * FROM users WHERE id = ?', [userId]);
    const user = rows[0];
    if (!user) {
      const error = new Error('User not found');
      error.statusCode = 404;
      throw error;
    }

    const isMatch = await bcrypt.compare(oldPassword, user.password_hash);
    if (!isMatch) {
      const error = new Error('Incorrect current password');
      error.statusCode = 400;
      throw error;
    }

    const saltRounds = 10;
    const newPasswordHash = await bcrypt.hash(newPassword, saltRounds);

    await authRepository.updatePassword(userId, newPasswordHash);
    return true;
  }
}

module.exports = new AuthService();
