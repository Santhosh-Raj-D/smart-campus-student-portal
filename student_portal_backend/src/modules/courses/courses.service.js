const coursesRepository = require('./courses.repository');
const facultyRepository = require('../faculty/faculty.repository');
const { getPaginationParams, formatPaginatedResult } = require('../../utils/pagination');

class CoursesService {
  async getAllCourses(filters, query) {
    const { page, limit, offset } = getPaginationParams(query);
    const data = await coursesRepository.findAll({ ...filters, offset, limit });
    const totalItems = await coursesRepository.countAll(filters);
    return formatPaginatedResult(data, totalItems, page, limit);
  }

  async getCourseById(id) {
    const course = await coursesRepository.findById(id);
    if (!course) {
      const error = new Error('Course not found');
      error.statusCode = 404;
      throw error;
    }
    return course;
  }

  async createCourse(data) {
    const existingCourse = await coursesRepository.findByCourseCode(data.course_code);
    if (existingCourse) {
      const error = new Error('Course code is already in use');
      error.statusCode = 400;
      throw error;
    }

    const courseId = await coursesRepository.createCourse(data);
    return this.getCourseById(courseId);
  }

  async updateCourse(id, data) {
    await this.getCourseById(id);

    // If course_code is being changed, check uniqueness
    if (data.course_code) {
      const existing = await coursesRepository.findByCourseCode(data.course_code);
      if (existing && existing.id !== id) {
        const error = new Error('Course code is already in use');
        error.statusCode = 400;
        throw error;
      }
    }

    await coursesRepository.updateCourse(id, data);
    return this.getCourseById(id);
  }

  async deleteCourse(id) {
    await this.getCourseById(id);
    await coursesRepository.deleteCourse(id);
    return true;
  }

  async assignFaculty(courseId, facultyId) {
    // 1. Verify course exists
    await this.getCourseById(courseId);

    // 2. Verify faculty exists
    const faculty = await facultyRepository.findById(facultyId);
    if (!faculty) {
      const error = new Error('Faculty member not found');
      error.statusCode = 404;
      throw error;
    }

    // 3. Verify they aren't already assigned
    const isAssigned = await coursesRepository.isFacultyAssigned(courseId, facultyId);
    if (isAssigned) {
      const error = new Error('Faculty is already assigned to this course');
      error.statusCode = 400;
      throw error;
    }

    await coursesRepository.assignFaculty(courseId, facultyId);
    return { courseId, facultyId, facultyName: faculty.full_name };
  }
}

module.exports = new CoursesService();
