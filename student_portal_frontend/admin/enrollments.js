document.addEventListener('DOMContentLoaded', () => {
  if (!Auth.guard('ADMIN')) return;

  const user = Auth.getCurrentUser();
  if (user) {
    document.getElementById('user-info').innerText = `Logged in: ${user.full_name} (ADMIN)`;
  }

  document.getElementById('logout-button').addEventListener('click', () => Auth.logout());

  // Load Dropdowns
  loadDropdownsData();

  // Load Roster button
  document.getElementById('load-roster-btn').addEventListener('click', loadRoster);

  // Submit Enroll Form
  document.getElementById('enroll-form').addEventListener('submit', handleEnrollSubmit);
});

async function loadDropdownsData() {
  try {
    // 1. Fetch Students
    const studentSelect = document.getElementById('enroll-student-select');
    studentSelect.innerHTML = '<option value="">Loading students...</option>';

    const studentsResponse = await API.get('/students?page=1&limit=250');
    if (studentsResponse && studentsResponse.success) {
      studentSelect.innerHTML = '<option value="">Choose student...</option>';
      studentsResponse.data.items.forEach(stu => {
        const opt = document.createElement('option');
        opt.value = stu.id;
        opt.innerText = `${stu.full_name} (${stu.student_code} - ${stu.department})`;
        studentSelect.appendChild(opt);
      });
    }

    // 2. Fetch Courses
    const courseSelect = document.getElementById('enroll-course-select');
    const rosterCourseSelect = document.getElementById('roster-course-select');
    courseSelect.innerHTML = '<option value="">Loading courses...</option>';
    rosterCourseSelect.innerHTML = '<option value="">Choose a course...</option>';

    const coursesResponse = await API.get('/courses?page=1&limit=250');
    if (coursesResponse && coursesResponse.success) {
      courseSelect.innerHTML = '<option value="">Choose course...</option>';
      rosterCourseSelect.innerHTML = '<option value="">Choose a course...</option>';

      coursesResponse.data.items.forEach(course => {
        const text = `${course.course_code} - ${course.course_name} (Sem ${course.semester})`;
        
        const opt1 = document.createElement('option');
        opt1.value = course.id;
        opt1.innerText = text;
        courseSelect.appendChild(opt1);

        const opt2 = document.createElement('option');
        opt2.value = course.id;
        opt2.innerText = text;
        rosterCourseSelect.appendChild(opt2);
      });
    }
  } catch (error) {
    console.error('Failed to load dropdown option data:', error);
  }
}

async function handleEnrollSubmit(e) {
  e.preventDefault();

  const studentId = parseInt(document.getElementById('enroll-student-select').value, 10);
  const courseId = parseInt(document.getElementById('enroll-course-select').value, 10);

  try {
    const response = await API.post('/enrollments/enroll', {
      student_id: studentId,
      course_id: courseId
    });

    if (response && response.success) {
      API.showToast('Student enrolled successfully', 'success');
      
      // Auto reload roster if they are looking at the same course
      const currentRosterCourse = document.getElementById('roster-course-select').value;
      if (currentRosterCourse && parseInt(currentRosterCourse, 10) === courseId) {
        loadRoster();
      }
    }
  } catch (error) {
    console.error('Enrollment failed:', error);
  }
}

async function loadRoster() {
  const courseId = document.getElementById('roster-course-select').value;
  const tbody = document.getElementById('roster-table-body');

  if (!courseId) {
    API.showToast('Please select a course to load', 'error');
    return;
  }

  tbody.innerHTML = '<tr><td colspan="6" class="list-empty">Loading roster...</td></tr>';

  try {
    const response = await API.get(`/enrollments/course/${courseId}`);
    if (response && response.success) {
      renderRosterTable(response.data, courseId);
    }
  } catch (error) {
    tbody.innerHTML = '<tr><td colspan="6" class="list-empty">Failed to load course roster.</td></tr>';
    console.error('Load roster failed:', error);
  }
}

function renderRosterTable(enrollments, courseId) {
  const tbody = document.getElementById('roster-table-body');
  tbody.innerHTML = '';

  if (!enrollments || enrollments.length === 0) {
    tbody.innerHTML = '<tr><td colspan="6" class="list-empty">No enrollments recorded for this course.</td></tr>';
    return;
  }

  enrollments.forEach(item => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${item.student_code}</strong></td>
      <td>${item.full_name}</td>
      <td>${item.email}</td>
      <td>${item.enrolled_at ? item.enrolled_at.substring(0, 10) : '--'}</td>
      <td><span class="badge ${item.enrollment_status === 'ENROLLED' ? 'badge-active' : 'badge-inactive'}">${item.enrollment_status}</span></td>
      <td>
        <div class="actions-cell">
          ${
            item.enrollment_status === 'ENROLLED'
              ? `<button class="btn btn-danger btn-sm" onclick="dropEnrollment(${item.id}, ${courseId})">Drop</button>`
              : '<span class="muted-text" style="font-size:0.8rem;">Inactive</span>'
          }
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

window.dropEnrollment = async function(studentId, courseId) {
  if (confirm('Are you sure you want to drop this student from the course? Their status will update to DROPPED.')) {
    try {
      const response = await API.post('/enrollments/drop', {
        student_id: studentId,
        course_id: courseId
      });

      if (response && response.success) {
        API.showToast('Student dropped successfully', 'success');
        loadRoster();
      }
    } catch (error) {
      console.error('Failed to drop student:', error);
    }
  }
};
