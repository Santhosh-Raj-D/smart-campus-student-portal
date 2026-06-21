document.addEventListener('DOMContentLoaded', () => {
  if (!Auth.guard('STUDENT')) return;

  const user = Auth.getCurrentUser();
  if (user) {
    document.getElementById('user-info').innerText = `Logged in: ${user.full_name} (STUDENT)`;
  }

  document.getElementById('logout-button').addEventListener('click', () => Auth.logout());

  loadAttendanceData();
});

async function loadAttendanceData() {
  const breakdownBody = document.getElementById('course-breakdown-body');
  const logBody = document.getElementById('attendance-log-body');

  try {
    const me = await API.get('/auth/me');
    const studentId = me.data.studentId;

    if (!studentId) {
      breakdownBody.innerHTML = '<tr><td colspan="7" class="list-empty">Student profile records not found.</td></tr>';
      logBody.innerHTML = '<tr><td colspan="5" class="list-empty">Student profile records not found.</td></tr>';
      return;
    }

    // 1. Fetch Overview & Breakdown
    const statsResponse = await API.get(`/attendance/student/${studentId}`);
    if (statsResponse && statsResponse.success) {
      const stats = statsResponse.data;

      document.getElementById('overall-percentage').innerText = `${stats.overall_percentage}%`;
      document.getElementById('attended-total').innerText = `${stats.total_attended} / ${stats.total_classes}`;

      breakdownBody.innerHTML = '';
      if (!stats.courses || stats.courses.length === 0) {
        breakdownBody.innerHTML = '<tr><td colspan="7" class="list-empty">No attendance records mapped to enrolled courses.</td></tr>';
      } else {
        stats.courses.forEach(course => {
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td><strong>${course.course_code}</strong></td>
            <td>${course.course_name}</td>
            <td>${course.total_classes} lectures</td>
            <td><span style="color: var(--success-color); font-weight:500;">${course.present_count}</span></td>
            <td><span style="color: var(--error-color); font-weight:500;">${course.absent_count}</span></td>
            <td><span style="color: var(--accent-color); font-weight:500;">${course.late_count}</span></td>
            <td>
              <strong>${course.percentage}%</strong>
              <div class="progress-bar-container" style="width: 100px; display:inline-block; margin-left: 10px; vertical-align: middle;">
                <div class="progress-bar" style="width: ${course.percentage}%;"></div>
              </div>
            </td>
          `;
          breakdownBody.appendChild(tr);
        });
      }
    }

    // 2. Fetch Detailed Log
    const logsResponse = await API.get(`/students/${studentId}/attendance`);
    if (logsResponse && logsResponse.success) {
      logBody.innerHTML = '';
      const logs = logsResponse.data;

      if (!logs || logs.length === 0) {
        logBody.innerHTML = '<tr><td colspan="5" class="list-empty">No detailed attendance markings logged yet.</td></tr>';
        return;
      }

      logs.forEach(log => {
        let statusColor = 'var(--success-color)';
        if (log.status === 'ABSENT') statusColor = 'var(--error-color)';
        if (log.status === 'LATE') statusColor = 'var(--accent-color)';

        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td>${log.attendance_date}</td>
          <td><strong>${log.course_code}</strong></td>
          <td>${log.course_name}</td>
          <td><strong style="color: ${statusColor}; font-size: 0.85rem;">${log.status}</strong></td>
          <td>${log.marked_by_name} (${log.faculty_code})</td>
        `;
        logBody.appendChild(tr);
      });
    }
  } catch (error) {
    breakdownBody.innerHTML = '<tr><td colspan="7" class="list-empty">Failed to load statistics.</td></tr>';
    logBody.innerHTML = '<tr><td colspan="5" class="list-empty">Failed to load detailed logs.</td></tr>';
    console.error('Failed to load attendance logs:', error);
  }
}
