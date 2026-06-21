const enrollmentsRepository = require('./enrollments.repository');
const studentsRepository = require('../students/students.repository');
const coursesRepository = require('../courses/courses.repository');

class EnrollmentsService {
  async enroll(studentId, courseId) {
    // 1. Verify student exists
    const student = await studentsRepository.findById(studentId);
    if (!student) {
      const error = new Error('Student not found');
      error.statusCode = 404;
      throw error;
    }

    // 2. Verify course exists
    const course = await coursesRepository.findById(courseId);
    if (!course) {
      const error = new Error('Course not found');
      error.statusCode = 404;
      throw error;
    }

    // 3. Verify enrollment status
    const enrollment = await enrollmentsRepository.findByStudentAndCourse(studentId, courseId);
    if (enrollment && enrollment.status === 'ENROLLED') {
      const error = new Error('Student is already enrolled in this course');
      error.statusCode = 400;
      throw error;
    }

    await enrollmentsRepository.enroll(studentId, courseId);
    return { studentId, courseId, status: 'ENROLLED' };
  }

  async drop(studentId, courseId) {
    // 1. Verify student exists
    const student = await studentsRepository.findById(studentId);
    if (!student) {
      const error = new Error('Student not found');
      error.statusCode = 404;
      throw error;
    }

    // 2. Verify course exists
    const course = await coursesRepository.findById(courseId);
    if (!course) {
      const error = new Error('Course not found');
      error.statusCode = 404;
      throw error;
    }

    // 3. Verify enrollment status
    const enrollment = await enrollmentsRepository.findByStudentAndCourse(studentId, courseId);
    if (!enrollment || enrollment.status === 'DROPPED') {
      const error = new Error('No active enrollment found to drop');
      error.statusCode = 400;
      throw error;
    }

    await enrollmentsRepository.drop(studentId, courseId);
    return { studentId, courseId, status: 'DROPPED' };
  }

  async getStudentCourses(studentId) {
    const student = await studentsRepository.findById(studentId);
    if (!student) {
      const error = new Error('Student not found');
      error.statusCode = 404;
      throw error;
    }
    return enrollmentsRepository.findByStudentId(studentId);
  }

  async getCourseStudents(courseId) {
    const course = await coursesRepository.findById(courseId);
    if (!course) {
      const error = new Error('Course not found');
      error.statusCode = 404;
      throw error;
    }
    return enrollmentsRepository.findByCourseId(courseId);
  }
}

module.exports = new EnrollmentsService();
