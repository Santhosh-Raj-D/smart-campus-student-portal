document.addEventListener('DOMContentLoaded', () => {
  if (!Auth.guard('ADMIN')) return;

  const user = Auth.getCurrentUser();
  if (user) {
    document.getElementById('user-info').innerText = `Logged in: ${user.full_name} (ADMIN)`;
  }

  document.getElementById('logout-button').addEventListener('click', () => Auth.logout());

  // Load Notices
  loadNotices();

  // Submit Notice Form
  document.getElementById('notice-form').addEventListener('submit', handleNoticeSubmit);
});

async function loadNotices() {
  const feed = document.getElementById('admin-notices-feed');
  feed.innerHTML = '<li class="feed-item list-empty">Loading notices...</li>';

  try {
    const response = await API.get('/notices');
    if (response && response.success) {
      feed.innerHTML = '';
      const notices = response.data;

      if (!notices || notices.length === 0) {
        feed.innerHTML = '<li class="feed-item list-empty">No notices have been published yet.</li>';
        return;
      }

      notices.forEach(notice => {
        const li = document.createElement('li');
        li.className = 'feed-item';
        li.innerHTML = `
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom: 0.25rem;">
            <div class="feed-title" style="margin-bottom:0;">${notice.title}</div>
            <span class="badge" style="background-color: rgba(255,255,255,0.03); border:1px solid var(--border-color); font-size:0.7rem;">${notice.audience}</span>
          </div>
          <div class="muted-text" style="font-size: 0.9rem; margin-bottom: 0.5rem; white-space: pre-wrap;">${notice.content}</div>
          <div class="feed-meta">Published by ${notice.author_name} | ${notice.created_at ? notice.created_at.substring(0, 10) : '--'}</div>
        `;
        feed.appendChild(li);
      });
    }
  } catch (error) {
    feed.innerHTML = '<li class="feed-item list-empty">Failed to load notice board archive.</li>';
    console.error('Failed to load notices:', error);
  }
}

async function handleNoticeSubmit(e) {
  e.preventDefault();

  const title = document.getElementById('notice-title').value.trim();
  const audience = document.getElementById('notice-audience').value;
  const content = document.getElementById('notice-content').value.trim();

  try {
    const response = await API.post('/notices', { title, audience, content });
    if (response && response.success) {
      API.showToast('Notice published successfully', 'success');
      document.getElementById('notice-form').reset();
      loadNotices();
    }
  } catch (error) {
    console.error('Failed to publish notice:', error);
  }
}
