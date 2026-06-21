document.addEventListener('DOMContentLoaded', () => {
  // Guard page for Admin role
  if (!Auth.guard('ADMIN')) return;

  // Set user display
  const user = Auth.getCurrentUser();
  if (user) {
    document.getElementById('user-info').innerText = `Logged in: ${user.full_name} (ADMIN)`;
  }

  // Logout handler
  document.getElementById('logout-button').addEventListener('click', () => {
    Auth.logout();
  });

  // Fetch admin stats
  loadDashboardData();
});

async function loadDashboardData() {
  try {
    const response = await API.get('/dashboard/admin');
    if (response && response.success) {
      const stats = response.data;

      // 1. Populate stats overview
      document.getElementById('stat-students').innerText = stats.overview.total_students || 0;
      document.getElementById('stat-faculty').innerText = stats.overview.total_faculty || 0;
      document.getElementById('stat-courses').innerText = stats.overview.total_courses || 0;

      // 2. Populate departments table
      const deptBody = document.getElementById('dept-table-body');
      deptBody.innerHTML = '';
      if (stats.departments && stats.departments.length > 0) {
        stats.departments.forEach(dept => {
          const row = document.createElement('tr');
          row.innerHTML = `
            <td>${dept.department}</td>
            <td><strong>${dept.student_count}</strong></td>
          `;
          deptBody.appendChild(row);
        });
      } else {
        deptBody.innerHTML = '<tr><td colspan="2" class="list-empty">No department breakdown available.</td></tr>';
      }

      // 3. Populate notices feed
      const noticesFeed = document.getElementById('notices-feed');
      noticesFeed.innerHTML = '';
      if (stats.recent_notices && stats.recent_notices.length > 0) {
        stats.recent_notices.forEach(notice => {
          const li = document.createElement('li');
          li.className = 'feed-item';
          li.innerHTML = `
            <div class="feed-title">${notice.title}</div>
            <div class="muted-text" style="font-size: 0.85rem; margin-bottom: 0.25rem;">${notice.content}</div>
            <div class="feed-meta">Audience: ${notice.audience} | By ${notice.author_name} | ${notice.created_at.substring(0, 10)}</div>
          `;
          noticesFeed.appendChild(li);
        });
      } else {
        noticesFeed.innerHTML = '<li class="feed-item list-empty">No notices posted yet.</li>';
      }
    }
  } catch (error) {
    console.error('Failed to load admin stats:', error);
  }
}
