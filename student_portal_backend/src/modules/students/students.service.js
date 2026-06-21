const bcrypt = require('bcrypt');
const studentsRepository = require('./students.repository');
const { getPaginationParams, formatPaginatedResult } = require('../../utils/pagination');

class StudentsService {
  async getAllStudents(filters, query) {
    const { page, limit, offset } = getPaginationParams(query);
    const data = await studentsRepository.findAll({ ...filters, offset, limit });
    const totalItems = await studentsRepository.countAll(filters);
    return formatPaginatedResult(data, totalItems, page, limit);
  }

  async getStudentById(id) {
    const student = await studentsRepository.findById(id);
    if (!student) {
      const error = new Error('Student not found');
      error.statusCode = 404;
      throw error;
    }
    return student;
  }

  async createStudent(data) {
    // Check if email already exists
    const existingUser = await studentsRepository.findUserByEmail(data.email);
    if (existingUser) {
      const error = new Error('Email is already registered');
      error.statusCode = 400;
      throw error;
    }

    // Check if student code already exists
    const existingStudentCode = await studentsRepository.findByStudentCode(data.student_code);
    if (existingStudentCode) {
      const error = new Error('Student code is already in use');
      error.statusCode = 400;
      throw error;
    }

    // Hash password
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash(data.password, saltRounds);

    const userData = {
      full_name: data.full_name,
      email: data.email,
      password_hash: passwordHash
    };

    const studentData = {
      student_code: data.student_code,
      phone: data.phone,
      gender: data.gender,
      date_of_birth: data.date_of_birth,
      department: data.department,
      year_of_study: data.year_of_study,
      semester: data.semester,
      section: data.section,
      address: data.address,
      guardian_name: data.guardian_name,
      guardian_phone: data.guardian_phone,
      admission_date: data.admission_date
    };

    const studentId = await studentsRepository.createStudent(userData, studentData);
    return this.getStudentById(studentId);
  }

  async updateStudent(id, data) {
    // Check if student exists
    await this.getStudentById(id);

    const userData = {};
    if (data.full_name) {
      userData.full_name = data.full_name;
    }

    // Extract student-specific fields
    const studentFields = [
      'phone', 'gender', 'date_of_birth', 'department', 'year_of_study', 
      'semester', 'section', 'address', 'guardian_name', 'guardian_phone', 'status'
    ];
    
    const studentData = {};
    studentFields.forEach(field => {
      if (data[field] !== undefined) {
        studentData[field] = data[field];
      }
    });

    await studentsRepository.updateStudent(id, userData, studentData);
    return this.getStudentById(id);
  }

  async deleteStudent(id) {
    await this.getStudentById(id);
    await studentsRepository.deleteStudent(id);
    return true;
  }

  async getStudentCourses(studentId) {
    await this.getStudentById(studentId);
    return studentsRepository.findCoursesByStudentId(studentId);
  }

  async getStudentAttendance(studentId) {
    await this.getStudentById(studentId);
    return studentsRepository.findAttendanceByStudentId(studentId);
  }

  async getStudentMarks(studentId) {
    await this.getStudentById(studentId);
    return studentsRepository.findMarksByStudentId(studentId);
  }
}

module.exports = new StudentsService();
