/**
 * Authentication & Session Management Helper
 */

const Auth = {
  getUser() {
    const userJson = localStorage.getItem('helpdesk_active_user');
    return userJson ? JSON.parse(userJson) : null;
  },

  setUser(user) {
    localStorage.setItem('helpdesk_active_user', JSON.stringify(user));
  },

  logout() {
    localStorage.removeItem('helpdesk_active_user');
    window.location.href = 'index.html';
  },

  getDashboardUrl(role) {
    switch (role) {
      case 'ADMIN':
        return 'admin-dashboard.html';
      case 'IT_STAFF':
      case 'STAFF':
        return 'staff-dashboard.html';
      case 'EMPLOYEE':
      default:
        return 'employee-dashboard.html';
    }
  },

  formatRole(role) {
    switch (role) {
      case 'ADMIN':
        return 'Administrator';
      case 'IT_STAFF':
      case 'STAFF':
        return 'IT technician';
      case 'EMPLOYEE':
      default:
        return 'Employee';
    }
  },

  requireAuth(allowedRoles = []) {
    const user = this.getUser();
    if (!user) {
      window.location.href = 'index.html';
      return null;
    }

    if (allowedRoles.length > 0 && !allowedRoles.includes(user.role)) {
      this.redirectByRole(user.role);
      return null;
    }

    const userNameEl = document.getElementById('navbar-user-name');
    const userRoleEl = document.getElementById('navbar-user-role');
    const userAvatarEl = document.getElementById('navbar-user-avatar');

    if (userNameEl) userNameEl.textContent = user.name || user.email;
    if (userRoleEl) userRoleEl.textContent = this.formatRole(user.role);
    if (userAvatarEl) userAvatarEl.textContent = (user.name || user.email).charAt(0).toUpperCase();

    return user;
  },

  redirectByRole(role) {
    window.location.href = this.getDashboardUrl(role);
  }
};
