const attendanceRepository = require('./attendance.repository');
const studentsRepository = require('../students/students.repository');
const coursesRepository = require('../courses/courses.repository');
const enrollmentsRepository = require('../enrollments/enrollments.repository');

class AttendanceService {
  async markAttendance(data, facultyId) {
    const { student_id, course_id, attendance_date, status } = data;

    // 1. Verify faculty teaches this course
    const isAssigned = await coursesRepository.isFacultyAssigned(course_id, facultyId);
    if (!isAssigned) {
      const error = new Error('Access denied. You are not assigned to teach this course.');
      error.statusCode = 403;
      throw error;
    }

    // 2. Verify student exists
    const student = await studentsRepository.findById(student_id);
    if (!student) {
      const error = new Error('Student not found');
      error.statusCode = 404;
      throw error;
    }

    // 3. Verify student is enrolled in the course
    const enrollment = await enrollmentsRepository.findByStudentAndCourse(student_id, course_id);
    if (!enrollment || enrollment.status !== 'ENROLLED') {
      const error = new Error('Student is not actively enrolled in this course');
      error.statusCode = 400;
      throw error;
    }

    await attendanceRepository.markAttendance({
      student_id,
      course_id,
      attendance_date,
      status,
      marked_by: facultyId
    });

    return { student_id, course_id, attendance_date, status };
  }

  async getStudentAttendanceStats(studentId) {
    const student = await studentsRepository.findById(studentId);
    if (!student) {
      const error = new Error('Student not found');
      error.statusCode = 404;
      throw error;
    }
    return attendanceRepository.findStudentAttendanceStats(studentId);
  }

  async getCourseAttendanceReport(courseId) {
    const course = await coursesRepository.findById(courseId);
    if (!course) {
      const error = new Error('Course not found');
      error.statusCode = 404;
      throw error;
    }
    return attendanceRepository.findCourseAttendanceReport(courseId);
  }
}

module.exports = new AttendanceService();
