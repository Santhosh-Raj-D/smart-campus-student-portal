const dashboardRepository = require('./dashboard.repository');
const attendanceRepository = require('../attendance/attendance.repository');

class DashboardService {
  async getAdminDashboard() {
    return dashboardRepository.getAdminStats();
  }

  async getFacultyDashboard(facultyId) {
    if (!facultyId) {
      const error = new Error('Faculty profile not found');
      error.statusCode = 404;
      throw error;
    }
    return dashboardRepository.getFacultyDashboardStats(facultyId);
  }

  async getStudentDashboard(studentId) {
    if (!studentId) {
      const error = new Error('Student profile not found');
      error.statusCode = 404;
      throw error;
    }
    
    const baseStats = await dashboardRepository.getStudentDashboardStats(studentId);
    
    // Fetch attendance stats separately to include attendance %
    const attendanceStats = await attendanceRepository.findStudentAttendanceStats(studentId);
    baseStats.overview.overall_attendance_percentage = attendanceStats.overall_percentage;
    baseStats.overview.total_sessions = attendanceStats.total_classes;
    baseStats.overview.total_attended = attendanceStats.total_attended;

    return baseStats;
  }
}

module.exports = new DashboardService();
