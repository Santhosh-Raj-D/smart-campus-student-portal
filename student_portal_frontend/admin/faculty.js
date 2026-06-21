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

  // Load Data
  loadFaculty();

  // Pagination Event Listeners
  document.getElementById('prev-page-btn').addEventListener('click', () => {
    if (currentPage > 1) {
      currentPage--;
      loadFaculty();
    }
  });

  document.getElementById('next-page-btn').addEventListener('click', () => {
    if (currentPage < totalPages) {
      currentPage++;
      loadFaculty();
    }
  });

  // Modal Dialog Actions
  document.getElementById('add-faculty-btn').addEventListener('click', () => {
    openModal(false);
  });

  document.getElementById('close-modal-btn').addEventListener('click', closeModal);
  document.getElementById('cancel-modal-btn').addEventListener('click', closeModal);

  // Form Submit
  document.getElementById('faculty-form').addEventListener('submit', handleFormSubmit);
});

async function loadFaculty() {
  try {
    const response = await API.get(`/faculty?page=${currentPage}&limit=${limit}`);
    if (response && response.success) {
      const items = response.data.items;
      const pagination = response.data.pagination;
      totalPages = pagination.totalPages;

      renderTable(items);
      updatePagination(pagination);
    }
  } catch (error) {
    console.error('Failed to load faculty list:', error);
  }
}

function renderTable(facultyList) {
  const tbody = document.getElementById('faculty-table-body');
  tbody.innerHTML = '';

  if (!facultyList || facultyList.length === 0) {
    tbody.innerHTML = '<tr><td colspan="8" class="list-empty">No faculty members found.</td></tr>';
    return;
  }

  facultyList.forEach(faculty => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td><strong>${faculty.faculty_code}</strong></td>
      <td>${faculty.full_name}</td>
      <td>${faculty.email}</td>
      <td>${faculty.department}</td>
      <td>${faculty.designation}</td>
      <td>${faculty.experience_years} years</td>
      <td><span class="badge ${faculty.status === 'ACTIVE' ? 'badge-active' : 'badge-inactive'}">${faculty.status}</span></td>
      <td>
        <div class="actions-cell">
          <button class="btn btn-secondary btn-sm" onclick="editFaculty(${faculty.id})">Edit</button>
          <button class="btn btn-danger btn-sm" onclick="deleteFaculty(${faculty.id})">Delete</button>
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
  const modal = document.getElementById('faculty-modal');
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
  document.getElementById('faculty-form').reset();
  document.getElementById('faculty-id').value = '';

  if (isEdit) {
    title.innerText = 'Edit Faculty Profile';
    accountSection.style.display = 'none';
    document.getElementById('email').required = false;
    document.getElementById('password').required = false;
    statusGroup.style.display = 'block';
  } else {
    title.innerText = 'Add New Faculty';
    accountSection.style.display = 'block';
    document.getElementById('email').required = true;
    document.getElementById('password').required = true;
    statusGroup.style.display = 'none';
  }

  modal.classList.add('show');
}

function closeModal() {
  document.getElementById('faculty-modal').classList.remove('show');
}

async function editFaculty(id) {
  try {
    const response = await API.get(`/faculty/${id}`);
    if (response && response.success) {
      const faculty = response.data;
      
      openModal(true);
      
      document.getElementById('faculty-id').value = faculty.id;
      document.getElementById('full_name').value = faculty.full_name;
      document.getElementById('faculty_code').value = faculty.faculty_code;
      document.getElementById('phone').value = faculty.phone || '';
      document.getElementById('department').value = faculty.department;
      document.getElementById('designation').value = faculty.designation;
      document.getElementById('qualification').value = faculty.qualification;
      document.getElementById('experience_years').value = faculty.experience_years;
      document.getElementById('joining_date').value = faculty.joining_date.substring(0, 10);
      document.getElementById('status').value = faculty.status;
    }
  } catch (error) {
    console.error('Failed to load faculty details:', error);
  }
}

async function handleFormSubmit(e) {
  e.preventDefault();
  
  document.querySelectorAll('.validation-error').forEach(el => {
    el.innerText = '';
    el.style.display = 'none';
  });
  document.querySelectorAll('.form-control').forEach(el => {
    el.classList.remove('is-invalid');
  });

  const facultyId = document.getElementById('faculty-id').value;
  const isEdit = !!facultyId;

  const body = {
    full_name: document.getElementById('full_name').value.trim(),
    faculty_code: document.getElementById('faculty_code').value.trim(),
    phone: document.getElementById('phone').value.trim() || null,
    department: document.getElementById('department').value,
    designation: document.getElementById('designation').value.trim(),
    qualification: document.getElementById('qualification').value.trim(),
    experience_years: parseInt(document.getElementById('experience_years').value, 10),
    joining_date: document.getElementById('joining_date').value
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
      result = await API.put(`/faculty/${facultyId}`, body);
    } else {
      result = await API.post('/faculty', body);
    }

    if (result && result.success) {
      API.showToast(isEdit ? 'Faculty updated successfully' : 'Faculty created successfully', 'success');
      closeModal();
      loadFaculty();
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

async function deleteFaculty(id) {
  if (confirm('Are you sure you want to delete this faculty member? This will permanently delete their account, course mappings, and history.')) {
    try {
      const response = await API.delete(`/faculty/${id}`);
      if (response && response.success) {
        API.showToast('Faculty deleted successfully', 'success');
        loadFaculty();
      }
    } catch (error) {
      console.error('Failed to delete faculty:', error);
    }
  }
}
