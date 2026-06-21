document.addEventListener('DOMContentLoaded', () => {
  if (!Auth.guard('STUDENT')) return;

  const user = Auth.getCurrentUser();
  if (user) {
    document.getElementById('user-info').innerText = `Logged in: ${user.full_name} (STUDENT)`;
  }

  document.getElementById('logout-button').addEventListener('click', () => Auth.logout());

  loadStudentMarks();
});

async function loadStudentMarks() {
  const tbody = document.getElementById('marks-table-body');
  try {
    const me = await API.get('/auth/me');
    const studentId = me.data.studentId;

    if (!studentId) {
      tbody.innerHTML = '<tr><td colspan="9" class="list-empty">Student profile records not found.</td></tr>';
      return;
    }

    const response = await API.get(`/students/${studentId}/marks`);
    if (response && response.success) {
      tbody.innerHTML = '';
      const marks = response.data;

      if (!marks || marks.length === 0) {
        tbody.innerHTML = '<tr><td colspan="9" class="list-empty">No grade marks recorded yet.</td></tr>';
        return;
      }

      marks.forEach(item => {
        const max = parseFloat(item.max_marks);
        const obtained = parseFloat(item.obtained_marks);
        const percentage = max > 0 ? ((obtained / max) * 100).toFixed(1) : '100.0';

        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><strong>${item.course_code}</strong></td>
          <td>${item.course_name}</td>
          <td><span style="font-size:0.85rem; letter-spacing:0.02em; font-weight:500;">${item.exam_type}</span></td>
          <td>${item.max_marks}</td>
          <td><strong style="color: var(--accent-color);">${item.obtained_marks}</strong></td>
          <td><strong>${percentage}%</strong></td>
          <td><span class="muted-text" style="font-size:0.85rem;">${item.remarks || '--'}</span></td>
          <td>${item.entered_by_name} (${item.faculty_code})</td>
          <td>${item.created_at ? item.created_at.substring(0, 10) : '--'}</td>
        `;
        tbody.appendChild(tr);
      });
    }
  } catch (error) {
    tbody.innerHTML = '<tr><td colspan="9" class="list-empty">Failed to load grade marks list.</td></tr>';
    console.error('Failed to fetch marks logs:', error);
  }
}
