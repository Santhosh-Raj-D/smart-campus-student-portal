const db = require('../../config/db');

class CoursesRepository {
  async findAll({ department, semester, offset, limit }) {
    let query = 'SELECT * FROM courses WHERE 1=1';
    const params = [];

    if (department) {
      query += ' AND department = ?';
      params.push(department);
    }
    if (semester) {
      query += ' AND semester = ?';
      params.push(parseInt(semester, 10));
    }

    query += ' ORDER BY id DESC LIMIT ? OFFSET ?';
    params.push(parseInt(limit, 10), parseInt(offset, 10));

    const [rows] = await db.query(query, params);
    return rows;
  }

  async countAll({ department, semester }) {
    let query = 'SELECT COUNT(*) as count FROM courses WHERE 1=1';
    const params = [];

    if (department) {
      query += ' AND department = ?';
      params.push(department);
    }
    if (semester) {
      query += ' AND semester = ?';
      params.push(parseInt(semester, 10));
    }

    const [rows] = await db.query(query, params);
    return rows[0].count;
  }

  async findById(id) {
    const [rows] = await db.query('SELECT * FROM courses WHERE id = ?', [id]);
    return rows[0] || null;
  }

  async findByCourseCode(courseCode) {
    const [rows] = await db.query('SELECT * FROM courses WHERE course_code = ?', [courseCode]);
    return rows[0] || null;
  }

  async createCourse(courseData) {
    const [result] = await db.query(
      `INSERT INTO courses (
        course_code, course_name, description, department, semester, credits, total_classes
      ) VALUES (?, ?, ?, ?, ?, ?, ?)`,
      [
        courseData.course_code,
        courseData.course_name,
        courseData.description || null,
        courseData.department,
        courseData.semester,
        courseData.credits,
        courseData.total_classes
      ]
    );
    return result.insertId;
  }

  async updateCourse(id, courseData) {
    const fields = [];
    const values = [];

    for (const [key, value] of Object.entries(courseData)) {
      fields.push(`${key} = ?`);
      values.push(value);
    }

    if (fields.length > 0) {
      values.push(id);
      const query = `UPDATE courses SET ${fields.join(', ')} WHERE id = ?`;
      const [result] = await db.query(query, values);
      return result.affectedRows > 0;
    }
    return false;
  }

  async deleteCourse(id) {
    const [result] = await db.query('DELETE FROM courses WHERE id = ?', [id]);
    return result.affectedRows > 0;
  }

  async assignFaculty(courseId, facultyId) {
    const [result] = await db.query(
      'INSERT INTO course_faculty (course_id, faculty_id) VALUES (?, ?)',
      [courseId, facultyId]
    );
    return result.insertId;
  }

  async isFacultyAssigned(courseId, facultyId) {
    const [rows] = await db.query(
      'SELECT id FROM course_faculty WHERE course_id = ? AND faculty_id = ?',
      [courseId, facultyId]
    );
    return rows.length > 0;
  }
}

module.exports = new CoursesRepository();
