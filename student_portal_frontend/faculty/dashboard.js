document.addEventListener('DOMContentLoaded', () => {
  if (!Auth.guard('FACULTY')) return;

  const user = Auth.getCurrentUser();
  if (user) {
    document.getElementById('user-info').innerText = `Logged in: ${user.full_name} (FACULTY)`;
  }

  document.getElementById('logout-button').addEventListener('click', () => Auth.logout());

  loadDashboardData();
});

async function loadDashboardData() {
  try {
    const response = await API.get('/dashboard/faculty');
    if (response && response.success) {
      const stats = response.data;

      // 1. Overview cards
      document.getElementById('stat-courses').innerText = stats.overview.total_assigned_courses || 0;
      document.getElementById('stat-students').innerText = stats.overview.total_students_taught || 0;

      // 2. Attendance breakdown
      const tbody = document.getElementById('attendance-table-body');
      tbody.innerHTML = '';
      if (stats.courses_attendance && stats.courses_attendance.length > 0) {
        stats.courses_attendance.forEach(item => {
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td><strong>${item.course_code}</strong></td>
            <td>${item.course_name}</td>
            <td>${item.total_sessions} sessions</td>
            <td>
              <strong>${item.attendance_percentage}%</strong>
              <div class="progress-bar-container" style="width: 80px; display:inline-block; margin-left: 10px; vertical-align: middle;">
                <div class="progress-bar" style="width: ${item.attendance_percentage}%;"></div>
              </div>
            </td>
          `;
          tbody.appendChild(tr);
        });
      } else {
        tbody.innerHTML = '<tr><td colspan="4" class="list-empty">No course attendance logs found.</td></tr>';
      }

      // 3. Notices
      const feed = document.getElementById('notices-feed');
      feed.innerHTML = '';
      if (stats.recent_notices && stats.recent_notices.length > 0) {
        stats.recent_notices.forEach(notice => {
          const li = document.createElement('li');
          li.className = 'feed-item';
          li.innerHTML = `
            <div class="feed-title">${notice.title}</div>
            <div class="muted-text" style="font-size: 0.85rem; margin-bottom: 0.25rem;">${notice.content}</div>
            <div class="feed-meta">Published by ${notice.author_name} | ${notice.created_at.substring(0, 10)}</div>
          `;
          feed.appendChild(li);
        });
      } else {
        feed.innerHTML = '<li class="feed-item list-empty">No campus notices posted yet.</li>';
      }
    }
  } catch (error) {
    console.error('Failed to load faculty dashboard:', error);
  }
}
