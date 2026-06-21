const Auth = {
  login(token, role, user) {
    localStorage.setItem('token', token);
    localStorage.setItem('role', role);
    localStorage.setItem('user', JSON.stringify(user));
  },

  logout() {
    // Fire and forget logout call to backend
    if (typeof API !== 'undefined') {
      API.post('/auth/logout', {}).catch(() => {});
    }
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('user');
    
    // Calculate relative path to root since we might be in subfolders
    const depth = window.location.pathname.split('/').length - 2;
    let pathPrefix = '';
    for (let i = 0; i < depth; i++) {
      pathPrefix += '../';
    }
    window.location.href = pathPrefix + 'index.html';
  },

  getToken() {
    return localStorage.getItem('token');
  },

  getRole() {
    return localStorage.getItem('role');
  },

  getCurrentUser() {
    const userStr = localStorage.getItem('user');
    try {
      return userStr ? JSON.parse(userStr) : null;
    } catch (e) {
      return null;
    }
  },

  isAuthenticated() {
    return !!this.getToken();
  },

  guard(expectedRole) {
    const token = this.getToken();
    const role = this.getRole();

    if (!token || !role) {
      // Clear storage and send to login
      localStorage.removeItem('token');
      localStorage.removeItem('role');
      localStorage.removeItem('user');
      // Calculate relative path to root since we might be in subfolders
      const depth = window.location.pathname.split('/').length - 2;
      let pathPrefix = '';
      for (let i = 0; i < depth; i++) {
        pathPrefix += '../';
      }
      window.location.href = pathPrefix + 'index.html';
      return false;
    }

    if (expectedRole && role !== expectedRole) {
      const depth = window.location.pathname.split('/').length - 2;
      let pathPrefix = '';
      for (let i = 0; i < depth; i++) {
        pathPrefix += '../';
      }
      
      if (role === 'ADMIN') {
        window.location.href = pathPrefix + 'admin/dashboard.html';
      } else if (role === 'FACULTY') {
        window.location.href = pathPrefix + 'faculty/dashboard.html';
      } else if (role === 'STUDENT') {
        window.location.href = pathPrefix + 'student/dashboard.html';
      }
      return false;
    }
    return true;
  },

  checkLoginState() {
    if (this.isAuthenticated()) {
      const role = this.getRole();
      if (role === 'ADMIN') {
        window.location.href = 'admin/dashboard.html';
      } else if (role === 'FACULTY') {
        window.location.href = 'faculty/dashboard.html';
      } else if (role === 'STUDENT') {
        window.location.href = 'student/dashboard.html';
      }
    }
  }
};
