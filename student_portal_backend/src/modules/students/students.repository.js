const db = require('../../config/db');

class StudentsRepository {
  async findAll({ department, year_of_study, semester, section, offset, limit }) {
    let query = `
      SELECT s.*, u.full_name, u.email, u.role, u.is_active 
      FROM students s
      JOIN users u ON s.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (department) {
      query += ' AND s.department = ?';
      params.push(department);
    }
    if (year_of_study) {
      query += ' AND s.year_of_study = ?';
      params.push(parseInt(year_of_study, 10));
    }
    if (semester) {
      query += ' AND s.semester = ?';
      params.push(parseInt(semester, 10));
    }
    if (section) {
      query += ' AND s.section = ?';
      params.push(section);
    }

    query += ' ORDER BY s.id DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit, 10), parseInt(offset, 10));

    const [rows] = await db.query(query, params);
    return rows;
  }

  async countAll({ department, year_of_study, semester, section }) {
    let query = `
      SELECT COUNT(*) as count 
      FROM students s
      JOIN users u ON s.user_id = u.id
      WHERE 1=1
    `;
    const params = [];

    if (department) {
      query += ' AND s.department = ?';
      params.push(department);
    }
    if (year_of_study) {
      query += ' AND s.year_of_study = ?';
      params.push(parseInt(year_of_study, 10));
    }
    if (semester) {
      query += ' AND s.semester = ?';
      params.push(parseInt(semester, 10));
    }
    if (section) {
      query += ' AND s.section = ?';
      params.push(section);
    }

    const [rows] = await db.query(query, params);
    return rows[0].count;
  }

  async findById(id) {
    const query = `
      SELECT s.*, u.full_name, u.email, u.is_active 
      FROM students s
      JOIN users u ON s.user_id = u.id
      WHERE s.id = ?
    `;
    const [rows] = await db.query(query, [id]);
    return rows[0] || null;
  }

  async findByUserId(userId) {
    const query = `
      SELECT s.*, u.full_name, u.email, u.is_active 
      FROM students s
      JOIN users u ON s.user_id = u.id
      WHERE s.user_id = ?
    `;
    const [rows] = await db.query(query, [userId]);
    return rows[0] || null;
  }

  async findByStudentCode(studentCode) {
    const [rows] = await db.query('SELECT * FROM students WHERE student_code = ?', [studentCode]);
    return rows[0] || null;
  }

  async findUserByEmail(email) {
    const [rows] = await db.query('SELECT * FROM users WHERE email = ?', [email]);
    return rows[0] || null;
  }

  async createStudent(userData, studentData) {
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();

      // 1. Insert into users
      const [userResult] = await connection.query(
        'INSERT INTO users (full_name, email, password_hash, role) VALUES (?, ?, ?, ?)',
        [userData.full_name, userData.email, userData.password_hash, 'STUDENT']
      );
      const userId = userResult.insertId;

      // 2. Insert into students
      const [studentResult] = await connection.query(
        `INSERT INTO students (
          user_id, student_code, phone, gender, date_of_birth, department, 
          year_of_study, semester, section, address, guardian_name, guardian_phone, admission_date
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          userId,
          studentData.student_code,
          studentData.phone || null,
          studentData.gender,
          studentData.date_of_birth,
          studentData.department,
          studentData.year_of_study,
          studentData.semester,
          studentData.section,
          studentData.address || null,
          studentData.guardian_name || null,
          studentData.guardian_phone || null,
          studentData.admission_date
        ]
      );

      await connection.commit();
      return studentResult.insertId;
    } catch (error) {
      await connection.rollback();
      throw error;
    } finally {
      connection.release();
    }
  }

  async updateStudent(id, userData, studentData) {
    const connection = await db.getConnection();
    try {
      await connection.beginTransaction();

      // Fetch user_id
      const [studentRows] = await connection.query('SELECT user_id FROM students WHERE id = ?', [id]);
      if (studentRows.length === 0) {
        throw new Error('Student not found');
      }
      const userId = studentRows[0].user_id;

      // 1. Update user full_name (if provided)
      if (userData.full_name) {
        await connection.query('UPDATE users SET full_name = ? WHERE id = ?', [userData.full_name, userId]);
      }

      // 2. Update student fields dynamically
      const fields = [];
      const values = [];

      for (const [key, value] of Object.entries(studentData)) {
        fields.push(`${key} = ?`);
        values.push(value);
      }

      if (fields.length > 0) {
        values.push(id);
        const query = `UPDATE students SET ${fields.join(', ')} WHERE id = ?`;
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

  async deleteStudent(id) {
    // We want to delete the user record, which cascade-deletes the student.
    const [studentRows] = await db.query('SELECT user_id FROM students WHERE id = ?', [id]);
    if (studentRows.length === 0) {
      return false;
    }
    const userId = studentRows[0].user_id;
    const [result] = await db.query('DELETE FROM users WHERE id = ?', [userId]);
    return result.affectedRows > 0;
  }

  // Related Sub-resources
  async findCoursesByStudentId(studentId) {
    const query = `
      SELECT c.*, e.enrolled_at, e.status as enrollment_status 
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      WHERE e.student_id = ?
    `;
    const [rows] = await db.query(query, [studentId]);
    return rows;
  }

  async findAttendanceByStudentId(studentId) {
    const query = `
      SELECT a.*, c.course_name, c.course_code, f.faculty_code, u.full_name as marked_by_name
      FROM attendance a
      JOIN courses c ON a.course_id = c.id
      JOIN faculty f ON a.marked_by = f.id
      JOIN users u ON f.user_id = u.id
      WHERE a.student_id = ?
      ORDER BY a.attendance_date DESC
    `;
    const [rows] = await db.query(query, [studentId]);
    return rows;
  }

  async findMarksByStudentId(studentId) {
    const query = `
      SELECT m.*, c.course_name, c.course_code, f.faculty_code, u.full_name as entered_by_name
      FROM marks m
      JOIN courses c ON m.course_id = c.id
      JOIN faculty f ON m.entered_by = f.id
      JOIN users u ON f.user_id = u.id
      WHERE m.student_id = ?
      ORDER BY m.created_at DESC
    `;
    const [rows] = await db.query(query, [studentId]);
    return rows;
  }
}

module.exports = new StudentsRepository();
