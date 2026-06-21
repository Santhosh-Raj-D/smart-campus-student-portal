const db = require('../../config/db');

class DashboardRepository {
  async getAdminStats() {
    // 1. Total students, faculty, courses
    const [[{ total_students }]] = await db.query("SELECT COUNT(*) as total_students FROM students");
    const [[{ total_faculty }]] = await db.query("SELECT COUNT(*) as total_faculty FROM faculty");
    const [[{ total_courses }]] = await db.query("SELECT COUNT(*) as total_courses FROM courses");

    // 2. Department student count breakdown
    const [departmentBreakdown] = await db.query(
      "SELECT department, COUNT(*) as student_count FROM students GROUP BY department"
    );

    // 3. Top 5 recent notices
    const [recentNotices] = await db.query(
      `SELECT n.*, u.full_name as author_name 
       FROM notices n 
       JOIN users u ON n.created_by = u.id 
       ORDER BY n.created_at DESC 
       LIMIT 5`
    );

    return {
      overview: {
        total_students,
        total_faculty,
        total_courses
      },
      departments: departmentBreakdown,
      recent_notices: recentNotices
    };
  }

  async getFacultyDashboardStats(facultyId) {
    // 1. Assigned courses count
    const [[{ total_assigned_courses }]] = await db.query(
      "SELECT COUNT(*) as total_assigned_courses FROM course_faculty WHERE faculty_id = ?",
      [facultyId]
    );

    // 2. Total active students under this faculty
    const [[{ total_students_taught }]] = await db.query(
      `SELECT COUNT(DISTINCT e.student_id) as total_students_taught 
       FROM course_faculty cf
       JOIN enrollments e ON cf.course_id = e.course_id 
       WHERE cf.faculty_id = ? AND e.status = 'ENROLLED'`,
      [facultyId]
    );

    // 3. Course wise attendance summaries
    const queryAttendance = `
      SELECT 
        c.id as course_id,
        c.course_code,
        c.course_name,
        COUNT(a.id) as total_sessions,
        SUM(CASE WHEN a.status = 'PRESENT' THEN 1 ELSE 0 END) as present_count,
        SUM(CASE WHEN a.status = 'ABSENT' THEN 1 ELSE 0 END) as absent_count,
        SUM(CASE WHEN a.status = 'LATE' THEN 1 ELSE 0 END) as late_count
      FROM course_faculty cf
      JOIN courses c ON cf.course_id = c.id
      LEFT JOIN attendance a ON a.course_id = c.id
      WHERE cf.faculty_id = ?
      GROUP BY c.id
    `;
    const [attendanceRows] = await db.query(queryAttendance, [facultyId]);

    const coursesAttendance = attendanceRows.map(row => {
      const total = parseInt(row.total_sessions, 10);
      const present = parseInt(row.present_count, 10);
      const late = parseInt(row.late_count, 10);
      const attended = present + late;
      const percentage = total > 0 ? parseFloat(((attended / total) * 100).toFixed(2)) : 100.00;

      return {
        course_id: row.course_id,
        course_code: row.course_code,
        course_name: row.course_name,
        total_sessions: total,
        attendance_percentage: percentage
      };
    });

    // 4. Top 5 notices for Faculty
    const [recentNotices] = await db.query(
      `SELECT n.*, u.full_name as author_name 
       FROM notices n 
       JOIN users u ON n.created_by = u.id 
       WHERE n.audience IN ('ALL', 'FACULTY')
       ORDER BY n.created_at DESC 
       LIMIT 5`
    );

    return {
      overview: {
        total_assigned_courses,
        total_students_taught
      },
      courses_attendance: coursesAttendance,
      recent_notices: recentNotices
    };
  }

  async getStudentDashboardStats(studentId) {
    // 1. Enrolled courses count
    const [[{ total_enrolled_courses }]] = await db.query(
      "SELECT COUNT(*) as total_enrolled_courses FROM enrollments WHERE student_id = ? AND status = 'ENROLLED'",
      [studentId]
    );

    // 2. Recent marks (top 5)
    const [recentMarks] = await db.query(
      `SELECT m.*, c.course_code, c.course_name, u.full_name as entered_by_name
       FROM marks m
       JOIN courses c ON m.course_id = c.id
       JOIN faculty f ON m.entered_by = f.id
       JOIN users u ON f.user_id = u.id
       WHERE m.student_id = ?
       ORDER BY m.created_at DESC
       LIMIT 5`,
      [studentId]
    );

    // 3. Top 5 notices for Students
    const [recentNotices] = await db.query(
      `SELECT n.*, u.full_name as author_name 
       FROM notices n 
       JOIN users u ON n.created_by = u.id 
       WHERE n.audience IN ('ALL', 'STUDENTS')
       ORDER BY n.created_at DESC 
       LIMIT 5`
    );

    return {
      overview: {
        total_enrolled_courses
      },
      recent_marks: recentMarks,
      recent_notices: recentNotices
    };
  }
}

module.exports = new DashboardRepository();
