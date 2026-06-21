document.addEventListener('DOMContentLoaded', () => {
  if (!Auth.guard('STUDENT')) return;

  const user = Auth.getCurrentUser();
  if (user) {
    document.getElementById('user-info').innerText = `Logged in: ${user.full_name} (STUDENT)`;
  }

  document.getElementById('logout-button').addEventListener('click', () => Auth.logout());

  loadDashboardData();
});

async function loadDashboardData() {
  try {
    const response = await API.get('/dashboard/student');
    if (response && response.success) {
      const stats = response.data;

      // 1. Overview Cards
      document.getElementById('stat-courses').innerText = stats.overview.total_enrolled_courses || 0;
      document.getElementById('stat-attendance').innerText = `${stats.overview.overall_attendance_percentage || 100}%`;

      // 2. Render Recent Marks
      const tbody = document.getElementById('marks-table-body');
      tbody.innerHTML = '';
      if (stats.recent_marks && stats.recent_marks.length > 0) {
        stats.recent_marks.forEach(mark => {
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td><strong>${mark.course_code}</strong> <span class="muted-text" style="font-size:0.8rem;">${mark.course_name}</span></td>
            <td>${mark.exam_type}</td>
            <td><strong style="color: var(--accent-color);">${mark.obtained_marks}</strong> / ${mark.max_marks}</td>
            <td><span class="muted-text" style="font-size:0.85rem;">${mark.remarks || '--'}</span></td>
            <td>${mark.created_at ? mark.created_at.substring(0, 10) : '--'}</td>
          `;
          tbody.appendChild(tr);
        });
      } else {
        tbody.innerHTML = '<tr><td colspan="5" class="list-empty">No grades logged yet.</td></tr>';
      }

      // 3. Render Notices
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
    console.error('Failed to load student dashboard:', error);
  }
}
