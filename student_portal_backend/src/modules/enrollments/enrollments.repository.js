const db = require('../../config/db');

class EnrollmentsRepository {
  async findByStudentAndCourse(studentId, courseId) {
    const [rows] = await db.query(
      'SELECT * FROM enrollments WHERE student_id = ? AND course_id = ?',
      [studentId, courseId]
    );
    return rows[0] || null;
  }

  async enroll(studentId, courseId) {
    const query = `
      INSERT INTO enrollments (student_id, course_id, status) 
      VALUES (?, ?, 'ENROLLED')
      ON DUPLICATE KEY UPDATE status = 'ENROLLED'
    `;
    const [result] = await db.query(query, [studentId, courseId]);
    return result.affectedRows > 0;
  }

  async drop(studentId, courseId) {
    const query = `
      UPDATE enrollments 
      SET status = 'DROPPED' 
      WHERE student_id = ? AND course_id = ?
    `;
    const [result] = await db.query(query, [studentId, courseId]);
    return result.affectedRows > 0;
  }

  async findByStudentId(studentId) {
    const query = `
      SELECT e.id as enrollment_id, e.enrolled_at, e.status as enrollment_status,
             c.*
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      WHERE e.student_id = ?
    `;
    const [rows] = await db.query(query, [studentId]);
    return rows;
  }

  async findByCourseId(courseId) {
    const query = `
      SELECT e.id as enrollment_id, e.enrolled_at, e.status as enrollment_status,
             s.*, u.full_name, u.email
      FROM enrollments e
      JOIN students s ON e.student_id = s.id
      JOIN users u ON s.user_id = u.id
      WHERE e.course_id = ?
    `;
    const [rows] = await db.query(query, [courseId]);
    return rows;
  }
}

module.exports = new EnrollmentsRepository();
