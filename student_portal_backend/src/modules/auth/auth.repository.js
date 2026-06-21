const db = require('../../config/db');

class AuthRepository {
  async findByEmail(email) {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0] || null;
  }

  async findById(id) {
    const [rows] = await db.query('SELECT id, full_name, email, role, is_active FROM users WHERE id = ?', [id]);
    return rows[0] || null;
  }

  async createUser(fullName, email, passwordHash, role) {
    const [result] = await db.query(
      'INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [fullName, email, passwordHash, role]
    );
    return result.insertId;
  }

  async updatePassword(userId, newPasswordHash) {
    const [result] = await db.query(
      'UPDATE users SET password_hash = ? WHERE id = ?',
      [newPasswordHash, userId]
    );
    return result.affectedRows > 0;
  }
}

module.exports = new AuthRepository();
