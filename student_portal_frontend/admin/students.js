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

  // Load Initial Data
  loadStudents();

  // Filter Event Listeners
  document.getElementById('apply-filters-btn').addEventListener('click', () => {
    currentPage = 1;
    loadStudents();
  });

  document.getElementById('clear-filters-btn').addEventListener('click', () => {
    document.getElementById('filter-dept').value = '';
    document.getElementById('filter-year').value = '';
    document.getElementById('filter-sem').value = '';
    document.getElementById('filter-section').value = '';
    currentPage = 1;
    loadStudents();
  });

  // Pagination Event Listeners
  document.getElementById('prev-page-btn').addEventListener('click', () => {
    if (currentPage > 1) {
      currentPage--;
      loadStudents();
    }
  });

  document.getElementById('next-page-btn').addEventListener('click', () => {
    if (currentPage < totalPages) {
      currentPage++;
      loadStudents();
    }
  });

  // Modal Dialog Actions
  const modal = document.getElementById('student-modal');
  
  document.getElementById('add-student-btn').addEventListener('click', () => {
    openModal(false);
  });

  document.getElementById('close-modal-btn').addEventListener('click', closeModal);
  document.getElementById('cancel-modal-btn').addEventListener('click', closeModal);

  // Form Submit
  document.getElementById('student-form').addEventListener('submit', handleFormSubmit);
});

async function loadStudents() {
  const dept = document.getElementById('filter-dept').value;
  const year = document.getElementById('filter-year').value;
  const sem = document.getElementById('filter-sem').value;
  const section = document.getElementById('filter-section').value.trim();

  let endpoint = `/students?page=${currentPage}&limit=${limit}`;
  if (dept) endpoint += `&department=${encodeURIComponent(dept)}`;
  if (year) endpoint += `&year_of_study=${year}`;
  if (sem) endpoint += `&semester=${sem}`;
  if (section) endpoint += `&section=${encodeURIComponent(section)}`;

  try {
    const response = await API.get(endpoint);
    if (response && response.success) {
      const items = response.data.items;
      const pagination = response.data.pagination;
      totalPages = pagination.totalPages;

      renderTable(items);
      updatePagination(pagination);
    }
  } catch (error) {
    console.error('Failed to load students list:', error);
  }
}

function renderTable(students) {
  const tbody = document.getElementById('students-table-body');
  tbody.innerHTML = '';

  if (!students || students.length === 0) {
    tbody.innerHTML = '<tr><td colspan="9" class="list-empty">No students found matching current filters.</td></tr>';
    return;
  }

  students.forEach(student => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${student.student_code}</strong></td>
      <td>${student.full_name}</td>
      <td>${student.email}</td>
      <td>${student.department}</td>
      <td>${student.year_of_study}</td>
      <td>${student.semester}</td>
      <td>${student.section}</td>
      <td><span class="badge ${student.status === 'ACTIVE' ? 'badge-active' : 'badge-inactive'}">${student.status}</span></td>
      <td>
        <div class="actions-cell">
          <button class="btn btn-secondary btn-sm" onclick="editStudent(${student.id})">Edit</button>
          <button class="btn btn-danger btn-sm" onclick="deleteStudent(${student.id})">Delete</button>
        </div>
      </td>
    `;
    tbody.appendChild(tr);
  });
}

function updatePagination(p) {
  document.getElementById('pagination-info').innerText = `Page ${p.currentPage} of ${p.totalPages || 1} (Total: ${p.totalItems})`;
  document.getElementById('prev-page-btn').disabled = p.currentPage <= 1;
  document.getElementById('next-page-btn').disabled = p.currentPage >= p.totalPages;
}

function openModal(isEdit) {
  const modal = document.getElementById('student-modal');
  const title = document.getElementById('modal-title');
  const accountSection = document.getElementById('account-info-section');
  const statusGroup = document.getElementById('status-group');
  
  // Clear validation errors
  document.querySelectorAll('.validation-error').forEach(el => {
    el.innerText = '';
    el.style.display = 'none';
  });
  document.querySelectorAll('.form-control').forEach(el => {
    el.classList.remove('is-invalid');
  });

  // Reset form
  document.getElementById('student-form').reset();
  document.getElementById('student-id').value = '';

  if (isEdit) {
    title.innerText = 'Edit Student Profile';
    accountSection.style.display = 'none';
    document.getElementById('email').required = false;
    document.getElementById('password').required = false;
    statusGroup.style.display = 'block';
  } else {
    title.innerText = 'Add New Student';
    accountSection.style.display = 'block';
    document.getElementById('email').required = true;
    document.getElementById('password').required = true;
    statusGroup.style.display = 'none';
  }

  modal.classList.add('show');
}

function closeModal() {
  document.getElementById('student-modal').classList.remove('show');
}

async function editStudent(id) {
  try {
    const response = await API.get(`/students/${id}`);
    if (response && response.success) {
      const student = response.data;
      
      openModal(true);
      
      document.getElementById('student-id').value = student.id;
      document.getElementById('full_name').value = student.full_name;
      document.getElementById('student_code').value = student.student_code;
      document.getElementById('phone').value = student.phone || '';
      document.getElementById('gender').value = student.gender;
      document.getElementById('date_of_birth').value = student.date_of_birth.substring(0, 10);
      document.getElementById('department').value = student.department;
      document.getElementById('year_of_study').value = student.year_of_study;
      document.getElementById('semester').value = student.semester;
      document.getElementById('section').value = student.section;
      document.getElementById('admission_date').value = student.admission_date.substring(0, 10);
      document.getElementById('guardian_name').value = student.guardian_name || '';
      document.getElementById('guardian_phone').value = student.guardian_phone || '';
      document.getElementById('address').value = student.address || '';
      document.getElementById('status').value = student.status;
    }
  } catch (error) {
    console.error('Failed to load student details:', error);
  }
}

async function handleFormSubmit(e) {
  e.preventDefault();
  
  // Clear previous errors
  document.querySelectorAll('.validation-error').forEach(el => {
    el.innerText = '';
    el.style.display = 'none';
  });
  document.querySelectorAll('.form-control').forEach(el => {
    el.classList.remove('is-invalid');
  });

  const studentId = document.getElementById('student-id').value;
  const isEdit = !!studentId;

  const body = {
    full_name: document.getElementById('full_name').value.trim(),
    student_code: document.getElementById('student_code').value.trim(),
    phone: document.getElementById('phone').value.trim() || null,
    gender: document.getElementById('gender').value,
    date_of_birth: document.getElementById('date_of_birth').value,
    department: document.getElementById('department').value,
    year_of_study: parseInt(document.getElementById('year_of_study').value, 10),
    semester: parseInt(document.getElementById('semester').value, 10),
    section: document.getElementById('section').value.trim(),
    admission_date: document.getElementById('admission_date').value,
    guardian_name: document.getElementById('guardian_name').value.trim() || null,
    guardian_phone: document.getElementById('guardian_phone').value.trim() || null,
    address: document.getElementById('address').value.trim() || null
  };

  if (!isEdit) {
    body.email = document.getElementById('email').value.trim();
    body.password = document.getElementById('password').value;
  } else {
    body.status = document.getElementById('status').value;
  }

  try {
    let result;
    if (isEdit) {
      result = await API.put(`/students/${studentId}`, body);
    } else {
      result = await API.post('/students', body);
    }

    if (result && result.success) {
      API.showToast(isEdit ? 'Student updated successfully' : 'Student created successfully', 'success');
      closeModal();
      loadStudents();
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

async function deleteStudent(id) {
  if (confirm('Are you sure you want to delete this student profile? This will permanently delete their portal account and enrollment history.')) {
    try {
      const response = await API.delete(`/students/${id}`);
      if (response && response.success) {
        API.showToast('Student deleted successfully', 'success');
        loadStudents();
      }
    } catch (error) {
      console.error('Failed to delete student:', error);
    }
  }
}
