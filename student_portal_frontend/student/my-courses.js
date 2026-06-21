document.addEventListener('DOMContentLoaded', () => {
  if (!Auth.guard('STUDENT')) return;

  const user = Auth.getCurrentUser();
  if (user) {
    document.getElementById('user-info').innerText = `Logged in: ${user.full_name} (STUDENT)`;
  }

  document.getElementById('logout-button').addEventListener('click', () => Auth.logout());

  loadStudentCourses();
});

async function loadStudentCourses() {
  const tbody = document.getElementById('courses-table-body');
  try {
    const me = await API.get('/auth/me');
    const studentId = me.data.studentId;

    if (!studentId) {
      tbody.innerHTML = '<tr><td colspan="7" class="list-empty">Student profile records not found.</td></tr>';
      return;
    }

    const response = await API.get(`/students/${studentId}/courses`);
    if (response && response.success) {
      tbody.innerHTML = '';
      const courses = response.data;

      if (!courses || courses.length === 0) {
        tbody.innerHTML = '<tr><td colspan="7" class="list-empty">You are not currently enrolled in any courses.</td></tr>';
        return;
      }

      courses.forEach(course => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><strong>${course.course_code}</strong></td>
          <td>${course.course_name}</td>
          <td><span class="muted-text" style="font-size:0.85rem;">${course.description || '--'}</span></td>
          <td>${course.department}</td>
          <td>Semester ${course.semester}</td>
          <td>${course.credits}</td>
          <td><span class="badge ${course.enrollment_status === 'ENROLLED' ? 'badge-active' : 'badge-inactive'}">${course.enrollment_status}</span></td>
        `;
        tbody.appendChild(tr);
      });
    }
  } catch (error) {
    tbody.innerHTML = '<tr><td colspan="7" class="list-empty">Failed to load courses list.</td></tr>';
    console.error('Failed to fetch student courses:', error);
  }
}
