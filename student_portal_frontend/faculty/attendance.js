let enrolledStudents = [];

document.addEventListener('DOMContentLoaded', () => {
  if (!Auth.guard('FACULTY')) return;

  const user = Auth.getCurrentUser();
  if (user) {
    document.getElementById('user-info').innerText = `Logged in: ${user.full_name} (FACULTY)`;
  }

  document.getElementById('logout-button').addEventListener('click', () => Auth.logout());

  // Set default date to today
  const today = new Date().toISOString().substring(0, 10);
  document.getElementById('attendance-date').value = today;

  // Load Faculty Courses
  loadFacultyCourses();

  // Load Roster Click
  document.getElementById('load-roster-btn').addEventListener('click', loadRoster);

  // Save Attendance Click
  document.getElementById('save-attendance-btn').addEventListener('click', saveAttendance);
});

async function loadFacultyCourses() {
  const select = document.getElementById('course-select');
  select.innerHTML = '<option value="">Loading your courses...</option>';

  try {
    const me = await API.get('/auth/me');
    const facultyId = me.data.facultyId;

    if (!facultyId) {
      select.innerHTML = '<option value="">Error: Faculty details missing</option>';
      return;
    }

    const response = await API.get(`/faculty/${facultyId}/courses`);
    if (response && response.success) {
      select.innerHTML = '<option value="">Select a course...</option>';
      response.data.forEach(course => {
        const option = document.createElement('option');
        option.value = course.id;
        option.innerText = `${course.course_code} - ${course.course_name} (Semester ${course.semester})`;
        select.appendChild(option);
      });
    }
  } catch (error) {
    select.innerHTML = '<option value="">Failed to load assigned courses</option>';
    console.error('Error loading courses:', error);
  }
}

async function loadRoster() {
  const courseId = document.getElementById('course-select').value;
  const date = document.getElementById('attendance-date').value;
  const tbody = document.getElementById('attendance-table-body');
  const panel = document.getElementById('attendance-panel');

  if (!courseId) {
    API.showToast('Please select a course first', 'error');
    return;
  }
  if (!date) {
    API.showToast('Please pick a lecture date', 'error');
    return;
  }

  tbody.innerHTML = '';
  panel.style.display = 'none';

  try {
    const response = await API.get(`/enrollments/course/${courseId}`);
    if (response && response.success) {
      enrolledStudents = response.data.filter(item => item.enrollment_status === 'ENROLLED');

      if (enrolledStudents.length === 0) {
        API.showToast('No active student enrollments found for this course.', 'error');
        return;
      }

      // Populate Table
      enrolledStudents.forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><strong>${item.student_code}</strong></td>
          <td>${item.full_name}</td>
          <td>${item.department}</td>
          <td>
            <div style="display:flex; gap: 1rem;">
              <label style="cursor:pointer; display:inline-flex; align-items:center; font-size:0.85rem; font-weight:500;">
                <input type="radio" name="status-${item.id}" value="PRESENT" checked style="margin-right: 5px; accent-color: var(--success-color);"> PRESENT
              </label>
              <label style="cursor:pointer; display:inline-flex; align-items:center; font-size:0.85rem; font-weight:500;">
                <input type="radio" name="status-${item.id}" value="ABSENT" style="margin-right: 5px; accent-color: var(--error-color);"> ABSENT
              </label>
              <label style="cursor:pointer; display:inline-flex; align-items:center; font-size:0.85rem; font-weight:500;">
                <input type="radio" name="status-${item.id}" value="LATE" style="margin-right: 5px; accent-color: var(--accent-color);"> LATE
              </label>
            </div>
          </td>
        `;
        tbody.appendChild(tr);
      });

      document.getElementById('sheet-title').innerText = `Attendance Sheet - Lecture: ${date}`;
      panel.style.display = 'block';
    }
  } catch (error) {
    console.error('Failed to load roster:', error);
  }
}

async function saveAttendance() {
  const courseId = parseInt(document.getElementById('course-select').value, 10);
  const date = document.getElementById('attendance-date').value;

  if (enrolledStudents.length === 0) return;

  const promises = enrolledStudents.map(student => {
    const radioName = `status-${student.id}`;
    const statusVal = document.querySelector(`input[name="${radioName}"]:checked`).value;

    return API.post('/attendance', {
      student_id: student.id,
      course_id: courseId,
      attendance_date: date,
      status: statusVal
    });
  });

  try {
    API.toggleLoading(true);
    await Promise.all(promises);
    API.showToast('All attendance records successfully logged!', 'success');
  } catch (error) {
    console.error('Some attendance records failed to log:', error);
    API.showToast('Some attendance records failed to save. Please review logs.', 'error');
  } finally {
    API.toggleLoading(false);
  }
}
