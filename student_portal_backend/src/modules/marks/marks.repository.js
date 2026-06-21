const db = require('../../config/db');

class MarksRepository {
  async enterMarks({ student_id, course_id, exam_type, max_marks, obtained_marks, remarks, entered_by }) {
    const query = `
      INSERT INTO marks (student_id, course_id, exam_type, max_marks, obtained_marks, remarks, entered_by)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;
    const [result] = await db.query(query, [
      student_id,
      course_id,
      exam_type,
      max_marks,
      obtained_marks,
      remarks || null,
      entered_by
    ]);
    return result.insertId;
  }

  async findByStudentId(studentId) {
    const query = `
      SELECT m.*, c.course_name, c.course_code, u.full_name as entered_by_name
      FROM marks m
      JOIN courses c ON m.course_id = c.id
      JOIN faculty f ON m.entered_by = f.id
      JOIN users u ON f.user_id = u.id
      WHERE m.student_id = ?
      ORDER BY c.course_code ASC, m.exam_type ASC
    `;
    const [rows] = await db.query(query, [studentId]);
    return rows;
  }

  async findCourseMarksReport(courseId) {
    // 1. Fetch individual marks
    const queryMarks = `
      SELECT m.*, s.student_code, u.full_name as student_name, fu.full_name as entered_by_name
      FROM marks m
      JOIN students s ON m.student_id = s.id
      JOIN users u ON s.user_id = u.id
      JOIN faculty f ON m.entered_by = f.id
      JOIN users fu ON f.user_id = fu.id
      WHERE m.course_id = ?
      ORDER BY s.student_code ASC
    `;
    const [marks] = await db.query(queryMarks, [courseId]);

    // 2. Fetch aggregate metrics by exam type
    const queryAggregates = `
      SELECT 
        exam_type,
        AVG(max_marks) as avg_max_marks,
        AVG(obtained_marks) as avg_obtained_marks,
        MIN(obtained_marks) as min_obtained_marks,
        MAX(obtained_marks) as max_obtained_marks,
        COUNT(id) as total_entries
      FROM marks
      WHERE course_id = ?
      GROUP BY exam_type
    `;
    const [aggregates] = await db.query(queryAggregates, [courseId]);

    const formattedAggregates = aggregates.map(item => ({
      exam_type: item.exam_type,
      avg_max_marks: parseFloat(parseFloat(item.avg_max_marks).toFixed(2)),
      avg_obtained_marks: parseFloat(parseFloat(item.avg_obtained_marks).toFixed(2)),
      min_obtained_marks: parseFloat(parseFloat(item.min_obtained_marks).toFixed(2)),
      max_obtained_marks: parseFloat(parseFloat(item.max_obtained_marks).toFixed(2)),
      total_entries: parseInt(item.total_entries, 10)
    }));

    return {
      course_id: courseId,
      aggregates: formattedAggregates,
      marks
    };
  }
}

module.exports = new MarksRepository();
