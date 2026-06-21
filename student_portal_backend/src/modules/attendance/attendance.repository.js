const db = require('../../config/db');

class AttendanceRepository {
  async markAttendance({ student_id, course_id, attendance_date, status, marked_by }) {
    const query = `
      INSERT INTO attendance (student_id, course_id, attendance_date, status, marked_by)
      VALUES (?, ?, ?, ?, ?)
      ON DUPLICATE KEY UPDATE status = VALUES(status), marked_by = VALUES(marked_by)
    `;
    const [result] = await db.query(query, [
      student_id,
      course_id,
      attendance_date,
      status,
      marked_by
    ]);
    return result.affectedRows > 0;
  }

  async findStudentAttendanceStats(studentId) {
    // 1. Fetch breakdown by course
    const queryBreakdown = `
      SELECT 
        c.id as course_id,
        c.course_code,
        c.course_name,
        COUNT(a.id) as total_classes,
        SUM(CASE WHEN a.status = 'PRESENT' THEN 1 ELSE 0 END) as present_count,
        SUM(CASE WHEN a.status = 'ABSENT' THEN 1 ELSE 0 END) as absent_count,
        SUM(CASE WHEN a.status = 'LATE' THEN 1 ELSE 0 END) as late_count
      FROM enrollments e
      JOIN courses c ON e.course_id = c.id
      LEFT JOIN attendance a ON a.student_id = e.student_id AND a.course_id = c.id
      WHERE e.student_id = ?
      GROUP BY c.id
    `;
    const [breakdown] = await db.query(queryBreakdown, [studentId]);

    // Calculate percentages
    const courses = breakdown.map(item => {
      const total = parseInt(item.total_classes, 10);
      const present = parseInt(item.present_count, 10);
      const absent = parseInt(item.absent_count, 10);
      const late = parseInt(item.late_count, 10);
      // count LATE as present for percentage
      const attended = present + late;
      const percentage = total > 0 ? parseFloat(((attended / total) * 100).toFixed(2)) : 100.00;

      return {
        course_id: item.course_id,
        course_code: item.course_code,
        course_name: item.course_name,
        total_classes: total,
        present_count: present,
        absent_count: absent,
        late_count: late,
        percentage
      };
    });

    // 2. Fetch overall stats
    const totalClasses = courses.reduce((acc, c) => acc + c.total_classes, 0);
    const totalAttended = courses.reduce((acc, c) => acc + c.present_count + c.late_count, 0);
    const overallPercentage = totalClasses > 0 ? parseFloat(((totalAttended / totalClasses) * 100).toFixed(2)) : 100.00;

    return {
      overall_percentage: overallPercentage,
      total_classes: totalClasses,
      total_attended: totalAttended,
      courses
    };
  }

  async findCourseAttendanceReport(courseId) {
    const query = `
      SELECT 
        s.id as student_id,
        s.student_code,
        u.full_name,
        COUNT(a.id) as total_sessions,
        SUM(CASE WHEN a.status = 'PRESENT' THEN 1 ELSE 0 END) as present_count,
        SUM(CASE WHEN a.status = 'ABSENT' THEN 1 ELSE 0 END) as absent_count,
        SUM(CASE WHEN a.status = 'LATE' THEN 1 ELSE 0 END) as late_count
      FROM enrollments e
      JOIN students s ON e.student_id = s.id
      JOIN users u ON s.user_id = u.id
      LEFT JOIN attendance a ON a.student_id = s.id AND a.course_id = e.course_id
      WHERE e.course_id = ?
      GROUP BY s.id
    `;
    const [rows] = await db.query(query, [courseId]);

    const studentStats = rows.map(item => {
      const total = parseInt(item.total_sessions, 10);
      const present = parseInt(item.present_count, 10);
      const absent = parseInt(item.absent_count, 10);
      const late = parseInt(item.late_count, 10);
      const attended = present + late;
      const percentage = total > 0 ? parseFloat(((attended / total) * 100).toFixed(2)) : 100.00;

      return {
        student_id: item.student_id,
        student_code: item.student_code,
        full_name: item.full_name,
        total_sessions: total,
        present_count: present,
        absent_count: absent,
        late_count: late,
        percentage
      };
    });

    // Course summary
    const totalSessionsMarked = studentStats.length > 0 ? Math.max(...studentStats.map(s => s.total_sessions)) : 0;
    const classAvgPercentage = studentStats.length > 0
      ? parseFloat((studentStats.reduce((acc, s) => acc + s.percentage, 0) / studentStats.length).toFixed(2))
      : 100.00;

    return {
      course_id: courseId,
      total_sessions_marked: totalSessionsMarked,
      class_average_percentage: classAvgPercentage,
      students: studentStats
    };
  }
}

module.exports = new AttendanceRepository();
