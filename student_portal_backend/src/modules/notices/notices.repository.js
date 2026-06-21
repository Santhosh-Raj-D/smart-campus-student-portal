const db = require('../../config/db');

class NoticesRepository {
  async create({ title, content, audience, created_by }) {
    const query = `
      INSERT INTO notices (title, content, audience, created_by)
      VALUES (?, ?, ?, ?)
    `;
    const [result] = await db.query(query, [title, content, audience, created_by]);
    return result.insertId;
  }

  async findById(id) {
    const query = `
      SELECT n.*, u.full_name as author_name 
      FROM notices n
      JOIN users u ON n.created_by = u.id
      WHERE n.id = ?
    `;
    const [rows] = await db.query(query, [id]);
    return rows[0] || null;
  }

  async findAllByAudience(role) {
    let query = `
      SELECT n.*, u.full_name as author_name 
      FROM notices n
      JOIN users u ON n.created_by = u.id
    `;
    const params = [];

    if (role === 'ADMIN') {
      // Admin sees everything
      query += ' ORDER BY n.id DESC';
    } else if (role === 'FACULTY') {
      // Faculty sees ALL and FACULTY notices
      query += " WHERE n.audience IN ('ALL', 'FACULTY') ORDER BY n.id DESC";
    } else if (role === 'STUDENT') {
      // Student sees ALL and STUDENTS notices
      query += " WHERE n.audience IN ('ALL', 'STUDENTS') ORDER BY n.id DESC";
    } else {
      // Fail-safe: empty list
      query += ' WHERE 1=0';
    }

    const [rows] = await db.query(query, params);
    return rows;
  }
}

module.exports = new NoticesRepository();
