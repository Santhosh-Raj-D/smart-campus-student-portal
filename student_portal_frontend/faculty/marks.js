let enrolledStudents = [];

document.addEventListener('DOMContentLoaded', () => {
  if (!Auth.guard('FACULTY')) return;

  const user = Auth.getCurrentUser();
  if (user) {
    document.getElementById('user-info').innerText = `Logged in: ${user.full_name} (FACULTY)`;
  }

  document.getElementById('logout-button').addEventListener('click', () => Auth.logout());

  // Load Faculty Courses
  loadFacultyCourses();

  // Load roster
  document.getElementById('load-roster-btn').addEventListener('click', loadRoster);

  // Save marks
  document.getElementById('save-marks-btn').addEventListener('click', saveMarks);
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
  const examType = document.getElementById('exam-type').value;
  const maxMarks = document.getElementById('max-marks').value;
  const tbody = document.getElementById('marks-table-body');
  const panel = document.getElementById('marks-panel');

  if (!courseId) {
    API.showToast('Please select a course first', 'error');
    return;
  }
  if (!examType) {
    API.showToast('Please select an exam type', 'error');
    return;
  }
  if (!maxMarks || parseFloat(maxMarks) <= 0) {
    API.showToast('Please enter a valid positive Max Marks limit', 'error');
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
            <input type="number" step="0.01" min="0" max="${maxMarks}" id="obtained-${item.id}" class="form-control" style="width: 120px;" required placeholder="0.00">
          </td>
          <td>
            <input type="text" id="remarks-${item.id}" class="form-control" placeholder="Optional comments...">
          </td>
        `;
        tbody.appendChild(tr);
      });

      document.getElementById('sheet-title').innerText = `Grading Sheet - ${examType} (Max: ${maxMarks})`;
      panel.style.display = 'block';
    }
  } catch (error) {
    console.error('Failed to load student roster:', error);
  }
}

async function saveMarks() {
  const courseId = parseInt(document.getElementById('course-select').value, 10);
  const examType = document.getElementById('exam-type').value;
  const maxMarks = parseFloat(document.getElementById('max-marks').value);

  if (enrolledStudents.length === 0) return;

  // 1. Client-Side Validation
  let isValid = true;
  const payload = [];

  for (const student of enrolledStudents) {
    const obtainedInput = document.getElementById(`obtained-${student.id}`);
    const remarksInput = document.getElementById(`remarks-${student.id}`);
    
    obtainedInput.classList.remove('is-invalid');
    const obtainedVal = parseFloat(obtainedInput.value);

    if (isNaN(obtainedVal) || obtainedVal < 0) {
      obtainedInput.classList.add('is-invalid');
      isValid = false;
      continue;
    }

    if (obtainedVal > maxMarks) {
      obtainedInput.classList.add('is-invalid');
      isValid = false;
      API.showToast(`Marks for ${student.full_name} cannot exceed Max Marks (${maxMarks})`, 'error');
      continue;
    }

    payload.push({
      student_id: student.id,
      course_id: courseId,
      exam_type: examType,
      max_marks: maxMarks,
      obtained_marks: obtainedVal,
      remarks: remarksInput.value.trim() || null
    });
  }

  if (!isValid) {
    API.showToast('Please check marks sheet entries. Highlighted scores are invalid.', 'error');
    return;
  }

  // 2. Submit batches
  const promises = payload.map(entry => {
    return API.post('/marks', entry);
  });

  try {
    API.toggleLoading(true);
    await Promise.all(promises);
    API.showToast('Marks saved successfully!', 'success');
  } catch (error) {
    console.error('Some grades failed to log:', error);
    API.showToast('Failed to save some grades. Please review inputs.', 'error');
  } finally {
    API.toggleLoading(false);
  }
}
