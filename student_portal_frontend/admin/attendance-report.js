document.addEventListener('DOMContentLoaded', () => {
  if (!Auth.guard('ADMIN')) return;

  const user = Auth.getCurrentUser();
  if (user) {
    document.getElementById('user-info').innerText = `Logged in: ${user.full_name} (ADMIN)`;
  }

  document.getElementById('logout-button').addEventListener('click', () => Auth.logout());

  // Load courses select option options
  loadCoursesDropdown();

  document.getElementById('load-report-btn').addEventListener('click', generateReport);
});

async function loadCoursesDropdown() {
  try {
    const response = await API.get('/courses?page=1&limit=250');
    if (response && response.success) {
      const select = document.getElementById('report-course-select');
      select.innerHTML = '<option value="">Choose a course...</option>';

      response.data.items.forEach(course => {
        const option = document.createElement('option');
        option.value = course.id;
        option.innerText = `${course.course_code} - ${course.course_name} (Semester ${course.semester})`;
        select.appendChild(option);
      });
    }
  } catch (error) {
    console.error('Failed to load courses for report:', error);
  }
}

async function generateReport() {
  const courseId = document.getElementById('report-course-select').value;
  const tbody = document.getElementById('report-table-body');
  const statsWidget = document.getElementById('report-summary-stats');

  if (!courseId) {
    API.showToast('Please select a course first', 'error');
    return;
  }

  tbody.innerHTML = '<tr><td colspan="7" class="list-empty">Generating report...</td></tr>';
  statsWidget.style.display = 'none';

  try {
    const response = await API.get(`/attendance/report/course/${courseId}`);
    if (response && response.success) {
      const data = response.data;

      // Update Summary Cards
      document.getElementById('stat-sessions').innerText = data.total_sessions_marked || 0;
      document.getElementById('stat-class-avg').innerText = `${data.class_average_percentage}%`;
      statsWidget.style.display = 'grid';

      // Render Student List Rows
      tbody.innerHTML = '';
      if (!data.students || data.students.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="list-empty">No student records found.</td></tr>';
        return;
      }

      data.students.forEach(student => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><strong>${student.student_code}</strong></td>
          <td>${student.full_name}</td>
          <td>${student.total_sessions}</td>
          <td><span style="color: var(--success-color); font-weight:500;">${student.present_count}</span></td>
          <td><span style="color: var(--error-color); font-weight:500;">${student.absent_count}</span></td>
          <td><span style="color: var(--accent-color); font-weight:500;">${student.late_count}</span></td>
          <td>
            <strong>${student.percentage}%</strong>
            <div class="progress-bar-container" style="width: 100px; display:inline-block; margin-left: 10px; vertical-align: middle;">
              <div class="progress-bar" style="width: ${student.percentage}%;"></div>
            </div>
          </td>
        `;
        tbody.appendChild(tr);
      });
    }
  } catch (error) {
    tbody.innerHTML = '<tr><td colspan="7" class="list-empty">Failed to generate report.</td></tr>';
    console.error('Attendance report error:', error);
  }
}
