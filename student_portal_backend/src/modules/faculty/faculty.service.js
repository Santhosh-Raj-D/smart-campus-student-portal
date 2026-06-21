const bcrypt = require('bcrypt');
const facultyRepository = require('./faculty.repository');
const { getPaginationParams, formatPaginatedResult } = require('../../utils/pagination');

class FacultyService {
  async getAllFaculty(query) {
    const { page, limit, offset } = getPaginationParams(query);
    const data = await facultyRepository.findAll({ offset, limit });
    const totalItems = await facultyRepository.countAll();
    return formatPaginatedResult(data, totalItems, page, limit);
  }

  async getFacultyById(id) {
    const faculty = await facultyRepository.findById(id);
    if (!faculty) {
      const error = new Error('Faculty member not found');
      error.statusCode = 404;
      throw error;
    }
    return faculty;
  }

  async createFaculty(data) {
    // Check if email already exists
    const existingUser = await facultyRepository.findUserByEmail(data.email);
    if (existingUser) {
      const error = new Error('Email is already registered');
      error.statusCode = 400;
      throw error;
    }

    // Check if faculty code already exists
    const existingFacultyCode = await facultyRepository.findByFacultyCode(data.faculty_code);
    if (existingFacultyCode) {
      const error = new Error('Faculty code is already in use');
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

    const facultyData = {
      faculty_code: data.faculty_code,
      phone: data.phone,
      department: data.department,
      designation: data.designation,
      qualification: data.qualification,
      experience_years: data.experience_years,
      joining_date: data.joining_date
    };

    const facultyId = await facultyRepository.createFaculty(userData, facultyData);
    return this.getFacultyById(facultyId);
  }

  async updateFaculty(id, data) {
    // Check exists
    await this.getFacultyById(id);

    const userData = {};
    if (data.full_name) {
      userData.full_name = data.full_name;
    }

    const facultyFields = [
      'phone', 'department', 'designation', 'qualification', 'experience_years', 'status'
    ];

    const facultyData = {};
    facultyFields.forEach(field => {
      if (data[field] !== undefined) {
        facultyData[field] = data[field];
      }
    });

    await facultyRepository.updateFaculty(id, userData, facultyData);
    return this.getFacultyById(id);
  }

  async deleteFaculty(id) {
    await this.getFacultyById(id);
    await facultyRepository.deleteFaculty(id);
    return true;
  }

  async getFacultyCourses(facultyId) {
    await this.getFacultyById(facultyId);
    return facultyRepository.findCoursesByFacultyId(facultyId);
  }
}

module.exports = new FacultyService();
