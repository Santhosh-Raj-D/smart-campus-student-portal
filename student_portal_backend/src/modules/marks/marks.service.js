const marksRepository = require('./marks.repository');
const studentsRepository = require('../students/students.repository');
const coursesRepository = require('../courses/courses.repository');
const enrollmentsRepository = require('../enrollments/enrollments.repository');

class MarksService {
  async enterMarks(data, facultyId) {
    const { student_id, course_id, exam_type, max_marks, obtained_marks, remarks } = data;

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

    // 4. Double check obtained marks logic
    if (parseFloat(obtained_marks) > parseFloat(max_marks)) {
      const error = new Error('Obtained marks cannot exceed maximum marks');
      error.statusCode = 400;
      throw error;
    }

    const marksId = await marksRepository.enterMarks({
      student_id,
      course_id,
      exam_type,
      max_marks,
      obtained_marks,
      remarks,
      entered_by: facultyId
    });

    return {
      id: marksId,
      student_id,
      course_id,
      exam_type,
      max_marks,
      obtained_marks,
      remarks
    };
  }

  async getStudentMarks(studentId) {
    const student = await studentsRepository.findById(studentId);
    if (!student) {
      const error = new Error('Student not found');
      error.statusCode = 404;
      throw error;
    }
    return marksRepository.findByStudentId(studentId);
  }

  async getCourseMarksReport(courseId) {
    const course = await coursesRepository.findById(courseId);
    if (!course) {
      const error = new Error('Course not found');
      error.statusCode = 404;
      throw error;
    }
    return marksRepository.findCourseMarksReport(courseId);
  }
}

module.exports = new MarksService();
