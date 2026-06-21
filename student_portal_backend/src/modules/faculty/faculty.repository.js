const db = require('../../config/db');

class FacultyRepository {
  async findAll({ offset, limit }) {
    const query = `
      SELECT f.*, u.full_name, u.email, u.role, u.is_active 
      FROM faculty f
      JOIN users u ON f.user_id = u.id
      ORDER BY f.id DESC
      LIMIT ? OFFSET ?
    `;
    const [rows] = await db.query(query, [parseInt(limit, 10), parseInt(offset, 10)]);
    return rows;
  }

  async countAll() {
    const [rows] = await db.query('SELECT COUNT(*) as count FROM faculty');
    return rows[0].count;
  }

  async findById(id) {
    const query = `
      SELECT f.*, u.full_name, u.email, u.is_active 
      FROM faculty f
      JOIN users u ON f.user_id = u.id
      WHERE f.id = ?
    `;
    const [rows] = await db.query(query, [id]);
    return rows[0] || null;
  }

  async findByUserId(userId) {
    const query = `
      SELECT f.*, u.full_name, u.email, u.is_active 
      FROM faculty f
      JOIN users u ON f.user_id = u.id
      WHERE f.user_id = ?
    `;
    const [rows] = await db.query(query, [userId]);
    return rows[0] || null;
  }

  async findByFacultyCode(code) {
    const [rows] = await db.query('SELECT * FROM faculty WHERE faculty_code = ?', [code]);
    return rows[0] || null;
  }

  async findUserByEmail(email) {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0] || null;
  }

  async createFaculty(userData, facultyData) {
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();

      // 1. Create User
      const [userResult] = await connection.query(
        'INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)',
        [userData.full_name, userData.email, userData.password_hash, 'FACULTY']
      );
      const userId = userResult.insertId;

      // 2. Create Faculty
      const [facultyResult] = await connection.query(
        `INSERT INTO faculty (
          user_id, faculty_code, phone, department, designation, qualification, experience_years, joining_date
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          facultyData.faculty_code,
          facultyData.phone || null,
          facultyData.department,
          facultyData.designation,
          facultyData.qualification,
          facultyData.experience_years,
          facultyData.joining_date
        ]
      );

      await connection.commit();
      return facultyResult.insertId;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  async updateFaculty(id, userData, facultyData) {
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();

      // Fetch user_id
      const [facultyRows] = await connection.query('SELECT user_id FROM faculty WHERE id = ?', [id]);
      if (facultyRows.length === 0) {
        throw new Error('Faculty not found');
      }
      const userId = facultyRows[0].user_id;

      // 1. Update User full_name (if provided)
      if (userData.full_name) {
        await connection.query('UPDATE users SET full_name = ? WHERE id = ?', [userData.full_name, userId]);
      }

      // 2. Update Faculty fields dynamically
      const fields = [];
      const values = [];

      for (const [key, value] of Object.entries(facultyData)) {
        fields.push(`${key} = ?`);
        values.push(value);
      }

      if (fields.length > 0) {
        values.push(id);
        const query = `UPDATE faculty SET ${fields.join(', ')} WHERE id = ?`;
        await connection.query(query, values);
      }

      await connection.commit();
      return true;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  async deleteFaculty(id) {
    // Delete user, which cascade-deletes faculty
    const [facultyRows] = await db.query('SELECT user_id FROM faculty WHERE id = ?', [id]);
    if (facultyRows.length === 0) {
      return false;
    }
    const userId = facultyRows[0].user_id;
    const [result] = await db.query('DELETE FROM users WHERE id = ?', [userId]);
    return result.affectedRows > 0;
  }

  async findCoursesByFacultyId(facultyId) {
    const query = `
      SELECT c.*, cf.assigned_at 
      FROM course_faculty cf
      JOIN courses c ON cf.course_id = c.id
      WHERE cf.faculty_id = ?
    `;
    const [rows] = await db.query(query, [facultyId]);
    return rows;
  }
}

module.exports = new FacultyRepository();
