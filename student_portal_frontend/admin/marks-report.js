document.addEventListener('DOMContentLoaded', () => {
  if (!Auth.guard('ADMIN')) return;

  const user = Auth.getCurrentUser();
  if (user) {
    document.getElementById('user-info').innerText = `Logged in: ${user.full_name} (ADMIN)`;
  }

  document.getElementById('logout-button').addEventListener('click', () => Auth.logout());

  // Load courses select option options
  loadCoursesDropdown();

  document.getElementById('load-report-btn').addEventListener('click', generateReport);
});

async function loadCoursesDropdown() {
  try {
    const response = await API.get('/courses?page=1&limit=250');
    if (response && response.success) {
      const select = document.getElementById('report-course-select');
      select.innerHTML = '<option value="">Choose a course...</option>';

      response.data.items.forEach(course => {
        const option = document.createElement('option');
        option.value = course.id;
        option.innerText = `${course.course_code} - ${course.course_name} (Semester ${course.semester})`;
        select.appendChild(option);
      });
    }
  } catch (error) {
    console.error('Failed to load courses for report:', error);
  }
}

async function generateReport() {
  const courseId = document.getElementById('report-course-select').value;
  const tbody = document.getElementById('report-table-body');
  const aggSection = document.getElementById('aggregates-section');
  const aggBody = document.getElementById('aggregates-table-body');

  if (!courseId) {
    API.showToast('Please select a course first', 'error');
    return;
  }

  tbody.innerHTML = '<tr><td colspan="8" class="list-empty">Generating report...</td></tr>';
  aggSection.style.display = 'none';

  try {
    const response = await API.get(`/marks/report/course/${courseId}`);
    if (response && response.success) {
      const data = response.data;

      // 1. Populate Aggregates Table
      aggBody.innerHTML = '';
      if (data.aggregates && data.aggregates.length > 0) {
        data.aggregates.forEach(agg => {
          const tr = document.createElement('tr');
          tr.innerHTML = `
            <td><strong>${agg.exam_type}</strong></td>
            <td>${agg.avg_max_marks}</td>
            <td><strong style="color: var(--accent-color);">${agg.avg_obtained}</strong></td>
            <td>${agg.min_obtained}</td>
            <td>${agg.max_obtained}</td>
            <td>${agg.total_entries}</td>
          `;
          aggBody.appendChild(tr);
        });
        aggSection.style.display = 'block';
      }

      // 2. Populate Detailed Marks Table
      tbody.innerHTML = '';
      if (!data.marks || data.marks.length === 0) {
        tbody.innerHTML = '<tr><td colspan="8" class="list-empty">No marks entered for this course yet.</td></tr>';
        return;
      }

      data.marks.forEach(item => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
          <td><strong>${item.student_code}</strong></td>
          <td>${item.student_name}</td>
          <td><span style="font-size:0.85rem; letter-spacing:0.02em; font-weight:500;">${item.exam_type}</span></td>
          <td>${item.max_marks}</td>
          <td><strong style="color: var(--accent-color);">${item.obtained_marks}</strong></td>
          <td>${item.entered_by_name}</td>
          <td><span class="muted-text" style="font-size:0.85rem;">${item.remarks || '--'}</span></td>
          <td>${item.created_at ? item.created_at.substring(0, 10) : '--'}</td>
        `;
        tbody.appendChild(tr);
      });
    }
  } catch (error) {
    tbody.innerHTML = '<tr><td colspan="8" class="list-empty">Failed to generate report.</td></tr>';
    console.error('Marks report error:', error);
  }
}
