document.addEventListener('DOMContentLoaded', () => {
  if (!Auth.guard('FACULTY')) return;

  const user = Auth.getCurrentUser();
  if (user) {
    document.getElementById('user-info').innerText = `Logged in: ${user.full_name} (FACULTY)`;
  }

  document.getElementById('logout-button').addEventListener('click', () => Auth.logout());

  loadAssignedCourses();
});

async function loadAssignedCourses() {
  const tbody = document.getElementById('courses-table-body');
  try {
    // 1. Fetch current profile to get facultyId
    const me = await API.get('/auth/me');
    const facultyId = me.data.facultyId;

    if (!facultyId) {
      tbody.innerHTML = '<tr><td colspan="6" class="list-empty">Faculty profile records not found.</td></tr>';
      return;
    }

    // 2. Fetch courses assigned
    const response = await API.get(`/faculty/${facultyId}/courses`);
    if (response && response.success) {
      tbody.innerHTML = '';
      const courses = response.data;

      if (!courses || courses.length === 0) {
        tbody.innerHTML = '<tr><td colspan="6" class="list-empty">You are not currently assigned to teach any courses.</td></tr>';
        return;
      }

      courses.forEach(course => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><strong>${course.course_code}</strong></td>
          <td>${course.course_name}</td>
          <td>${course.department}</td>
          <td>Semester ${course.semester}</td>
          <td>${course.credits}</td>
          <td>${course.assigned_at ? course.assigned_at.substring(0, 10) : '--'}</td>
        `;
        tbody.appendChild(tr);
      });
    }
  } catch (error) {
    tbody.innerHTML = '<tr><td colspan="6" class="list-empty">Failed to load courses list.</td></tr>';
    console.error('Failed to load faculty courses:', error);
  }
}
