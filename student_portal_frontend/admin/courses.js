let currentPage = 1;
const limit = 10;
let totalPages = 1;

document.addEventListener('DOMContentLoaded', () => {
  if (!Auth.guard('ADMIN')) return;

  const user = Auth.getCurrentUser();
  if (user) {
    document.getElementById('user-info').innerText = `Logged in: ${user.full_name} (ADMIN)`;
  }

  document.getElementById('logout-button').addEventListener('click', () => Auth.logout());

  // Load Initial Course List
  loadCourses();

  // Filters
  document.getElementById('apply-filters-btn').addEventListener('click', () => {
    currentPage = 1;
    loadCourses();
  });

  document.getElementById('clear-filters-btn').addEventListener('click', () => {
    document.getElementById('filter-dept').value = '';
    document.getElementById('filter-sem').value = '';
    currentPage = 1;
    loadCourses();
  });

  // Pagination
  document.getElementById('prev-page-btn').addEventListener('click', () => {
    if (currentPage > 1) {
      currentPage--;
      loadCourses();
    }
  });

  document.getElementById('next-page-btn').addEventListener('click', () => {
    if (currentPage < totalPages) {
      currentPage++;
      loadCourses();
    }
  });

  // Course Modal listeners
  document.getElementById('add-course-btn').addEventListener('click', () => openCourseModal(false));
  document.getElementById('close-modal-btn').addEventListener('click', closeCourseModal);
  document.getElementById('cancel-modal-btn').addEventListener('click', closeCourseModal);
  document.getElementById('course-form').addEventListener('submit', handleCourseSubmit);

  // Assign Faculty listeners
  document.getElementById('close-assign-modal-btn').addEventListener('click', closeAssignModal);
  document.getElementById('cancel-assign-btn').addEventListener('click', closeAssignModal);
  document.getElementById('assign-faculty-form').addEventListener('submit', handleAssignSubmit);
});

async function loadCourses() {
  const dept = document.getElementById('filter-dept').value;
  const sem = document.getElementById('filter-sem').value;

  let endpoint = `/courses?page=${currentPage}&limit=${limit}`;
  if (dept) endpoint += `&department=${encodeURIComponent(dept)}`;
  if (sem) endpoint += `&semester=${sem}`;

  try {
    const response = await API.get(endpoint);
    if (response && response.success) {
      renderTable(response.data.items);
      updatePagination(response.data.pagination);
    }
  } catch (error) {
    console.error('Failed to load courses:', error);
  }
}

function renderTable(courses) {
  const tbody = document.getElementById('courses-table-body');
  tbody.innerHTML = '';

  if (!courses || courses.length === 0) {
    tbody.innerHTML = '<tr><td colspan="7" class="list-empty">No courses found matching criteria.</td></tr>';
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
      <td>${course.total_classes} sessions</td>
      <td>
        <div class="actions-cell">
          <button class="btn btn-secondary btn-sm" onclick="editCourse(${course.id})">Edit</button>
          <button class="btn btn-secondary btn-sm" onclick="openAssignModal(${course.id}, '${course.course_code} - ${course.course_name.replace(/'/g, "\\'")}')">Assign Faculty</button>
          <button class="btn btn-danger btn-sm" onclick="deleteCourse(${course.id})">Delete</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function updatePagination(p) {
  totalPages = p.totalPages || 1;
  document.getElementById('pagination-info').innerText = `Page ${p.currentPage} of ${p.totalPages || 1} (Total: ${p.totalItems})`;
  document.getElementById('prev-page-btn').disabled = p.currentPage <= 1;
  document.getElementById('next-page-btn').disabled = p.currentPage >= p.totalPages;
}

// Course Modal Toggle
function openCourseModal(isEdit) {
  const modal = document.getElementById('course-modal');
  const title = document.getElementById('modal-title');
  
  document.querySelectorAll('.validation-error').forEach(el => {
    el.innerText = '';
    el.style.display = 'none';
  });
  document.querySelectorAll('.form-control').forEach(el => {
    el.classList.remove('is-invalid');
  });

  document.getElementById('course-form').reset();
  document.getElementById('course-id').value = '';

  if (isEdit) {
    title.innerText = 'Edit Course details';
  } else {
    title.innerText = 'Add New Course';
  }

  modal.classList.add('show');
}

function closeCourseModal() {
  document.getElementById('course-modal').classList.remove('show');
}

async function editCourse(id) {
  try {
    const response = await API.get(`/courses/${id}`);
    if (response && response.success) {
      const course = response.data;
      openCourseModal(true);

      document.getElementById('course-id').value = course.id;
      document.getElementById('course_code').value = course.course_code;
      document.getElementById('course_name').value = course.course_name;
      document.getElementById('description').value = course.description || '';
      document.getElementById('department').value = course.department;
      document.getElementById('semester').value = course.semester;
      document.getElementById('credits').value = course.credits;
      document.getElementById('total_classes').value = course.total_classes;
    }
  } catch (error) {
    console.error('Failed to fetch course details:', error);
  }
}

async function handleCourseSubmit(e) {
  e.preventDefault();

  document.querySelectorAll('.validation-error').forEach(el => {
    el.innerText = '';
    el.style.display = 'none';
  });
  document.querySelectorAll('.form-control').forEach(el => {
    el.classList.remove('is-invalid');
  });

  const courseId = document.getElementById('course-id').value;
  const isEdit = !!courseId;

  const body = {
    course_code: document.getElementById('course_code').value.trim(),
    course_name: document.getElementById('course_name').value.trim(),
    description: document.getElementById('description').value.trim() || null,
    department: document.getElementById('department').value,
    semester: parseInt(document.getElementById('semester').value, 10),
    credits: parseInt(document.getElementById('credits').value, 10),
    total_classes: parseInt(document.getElementById('total_classes').value, 10)
  };

  try {
    let result;
    if (isEdit) {
      result = await API.put(`/courses/${courseId}`, body);
    } else {
      result = await API.post('/courses', body);
    }

    if (result && result.success) {
      API.showToast(isEdit ? 'Course details updated' : 'Course created successfully', 'success');
      closeCourseModal();
      loadCourses();
    }
  } catch (error) {
    if (error.errors && Array.isArray(error.errors)) {
      error.errors.forEach(err => {
        const fieldEl = document.getElementById(err.field);
        const errEl = document.getElementById(`err-${err.field}`);
        if (fieldEl) fieldEl.classList.add('is-invalid');
        if (errEl) {
          errEl.innerText = err.message;
          errEl.style.display = 'block';
        }
      });
    }
  }
}

async function deleteCourse(id) {
  if (confirm('Are you sure you want to delete this course? All associated enrollments, marks, and attendance logs will be permanently deleted.')) {
    try {
      const response = await API.delete(`/courses/${id}`);
      if (response && response.success) {
        API.showToast('Course deleted successfully', 'success');
        loadCourses();
      }
    } catch (error) {
      console.error('Failed to delete course:', error);
    }
  }
}

// Assign Faculty actions
async function openAssignModal(courseId, courseDisplay) {
  document.getElementById('assign-course-id').value = courseId;
  document.getElementById('assign-course-display').value = courseDisplay;

  // Load active Faculty List
  try {
    const select = document.getElementById('assign-faculty-select');
    select.innerHTML = '<option value="">Loading faculty list...</option>';

    const response = await API.get('/faculty?page=1&limit=100');
    if (response && response.success) {
      select.innerHTML = '<option value="">Select a teacher...</option>';
      const facultyList = response.data.items;

      facultyList.forEach(fac => {
        const option = document.createElement('option');
        option.value = fac.id;
        option.innerText = `${fac.full_name} (${fac.faculty_code} - ${fac.department})`;
        select.appendChild(option);
      });
    }

    document.getElementById('assign-faculty-modal').classList.add('show');
  } catch (error) {
    console.error('Failed to fetch faculty options:', error);
  }
}

function closeAssignModal() {
  document.getElementById('assign-faculty-modal').classList.remove('show');
}

async function handleAssignSubmit(e) {
  e.preventDefault();

  const courseId = parseInt(document.getElementById('assign-course-id').value, 10);
  const facultyId = parseInt(document.getElementById('assign-faculty-select').value, 10);

  try {
    const response = await API.post('/courses/assign-faculty', {
      course_id: courseId,
      faculty_id: facultyId
    });

    if (response && response.success) {
      API.showToast('Faculty assigned to course successfully', 'success');
      closeAssignModal();
    }
  } catch (error) {
    console.error('Failed to assign faculty:', error);
  }
}
