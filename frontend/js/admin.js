/**
 * Enterprise Admin Dashboard Controller
 */

let currentView = 'analytics';
let cachedUsers = [];

function switchAdminView(view) {
  currentView = view;
  const btnAnalytics = document.getElementById('view-analytics-btn');
  const btnUsers = document.getElementById('view-users-btn');
  const btnEnquiries = document.getElementById('view-enquiries-btn');
  const secAnalytics = document.getElementById('section-analytics');
  const secUsers = document.getElementById('section-users');
  const secEnquiries = document.getElementById('section-enquiries');

  btnAnalytics.classList.remove('active');
  btnUsers.classList.remove('active');
  btnEnquiries.classList.remove('active');

  secAnalytics.style.display = 'none';
  secUsers.style.display = 'none';
  secEnquiries.style.display = 'none';

  if (view === 'users') {
    btnUsers.classList.add('active');
    secUsers.style.display = 'block';
    if (window.loadUsersData) window.loadUsersData();
  } else if (view === 'enquiries') {
    btnEnquiries.classList.add('active');
    secEnquiries.style.display = 'block';
    if (window.loadEnquiriesData) window.loadEnquiriesData();
  } else {
    btnAnalytics.classList.add('active');
    secAnalytics.style.display = 'block';
    if (window.loadAdminAnalytics) window.loadAdminAnalytics();
  }
}

function setProvisionRole(role) {
  const normalized = role === 'STAFF' ? 'IT_STAFF' : role;
  document.getElementById('prov-role').value = normalized;

  const btnEmp = document.getElementById('role-toggle-emp');
  const btnTech = document.getElementById('role-toggle-tech');
  const techFields = document.getElementById('tech-fields-container');
  const roleBadge = document.getElementById('prov-role-badge');
  const labelName = document.getElementById('label-prov-name');
  const labelIdCode = document.getElementById('label-prov-idcode');
  const inputIdCode = document.getElementById('prov-idcode');

  if (normalized === 'IT_STAFF') {
    btnEmp.className = 'btn btn-secondary btn-sm';
    btnTech.className = 'btn btn-primary btn-sm';
    techFields.style.display = 'block';
    roleBadge.textContent = 'IT technician';
    roleBadge.className = 'status-badge badge-open';
    labelName.textContent = 'Technician name';
    labelIdCode.textContent = 'Technician ID code';
    inputIdCode.placeholder = 'TECH-2050';
    if (!inputIdCode.value || inputIdCode.value.startsWith('EMP-')) {
      inputIdCode.value = 'TECH-' + Math.floor(1000 + Math.random() * 9000);
    }
  } else {
    btnTech.className = 'btn btn-secondary btn-sm';
    btnEmp.className = 'btn btn-primary btn-sm';
    techFields.style.display = 'none';
    roleBadge.textContent = 'Employee';
    roleBadge.className = 'status-badge badge-resolved';
    labelName.textContent = 'Employee name';
    labelIdCode.textContent = 'Employee ID code';
    inputIdCode.placeholder = 'EMP-1050';
    if (!inputIdCode.value || inputIdCode.value.startsWith('TECH-')) {
      inputIdCode.value = 'EMP-' + Math.floor(1000 + Math.random() * 9000);
    }
  }
}

function openUserProfileModal(userId) {
  const user = cachedUsers.find(u => u.id === Number(userId));
  if (!user) return;

  const currentAdmin = Auth.getUser();
  const normalizedRole = user.role === 'STAFF' ? 'IT_STAFF' : (user.role || 'EMPLOYEE');

  document.getElementById('edit-user-id').value = user.id;
  document.getElementById('edit-user-name').value = user.name || '';
  document.getElementById('edit-user-idcode').value = user.employeeIdCode || ('ID-' + user.id);
  document.getElementById('edit-user-email').value = user.email || '';
  document.getElementById('edit-user-role').value = normalizedRole;
  document.getElementById('edit-user-dept').value = user.department || '';
  document.getElementById('edit-user-joindate').value = user.joinDate || '';
  document.getElementById('edit-user-designation').value = user.designation || '';
  document.getElementById('edit-user-phone').value = user.phone || '';
  document.getElementById('edit-user-experience').value = user.experience || '';
  document.getElementById('edit-user-specialization').value = user.specialization || '';
  document.getElementById('edit-user-password').value = '';

  document.getElementById('profile-modal-title').textContent = user.name;
  document.getElementById('profile-modal-subtitle').textContent = `${Auth.formatRole(normalizedRole)} — ${user.employeeIdCode || user.id}`;

  const deleteBtn = document.getElementById('delete-user-btn');
  if (currentAdmin && currentAdmin.id === user.id) {
    deleteBtn.style.display = 'none';
  } else {
    deleteBtn.style.display = 'inline-flex';
  }

  document.getElementById('user-profile-modal').classList.add('active');
}

function closeProfileModal() {
  document.getElementById('user-profile-modal').classList.remove('active');
}

document.addEventListener('DOMContentLoaded', async () => {
  const user = Auth.requireAuth(['ADMIN']);
  if (!user) return;

  document.getElementById('prov-joindate').value = new Date().toISOString().split('T')[0];
  document.getElementById('prov-idcode').value = 'EMP-' + Math.floor(1000 + Math.random() * 9000);

  const companyName = user.companyName || 'Acme Global Technologies';
  document.getElementById('nav-company-name').textContent = `${companyName} Admin`;
  document.getElementById('admin-org-tag').textContent = companyName;
  document.getElementById('prov-company-label').textContent = companyName;
  document.getElementById('info-company-name').textContent = companyName;
  document.getElementById('admin-welcome-heading').textContent = 'Operations Overview';

  const totalCountEl = document.getElementById('admin-total-tickets');
  const openCountEl = document.getElementById('admin-open-tickets');
  const progressCountEl = document.getElementById('admin-progress-tickets');
  const resolvedCountEl = document.getElementById('admin-resolved-tickets');
  const rateEl = document.getElementById('admin-resolution-rate');

  const categoryBarsContainer = document.getElementById('category-bars');
  const priorityBarsContainer = document.getElementById('priority-bars');
  const allTicketsTbody = document.getElementById('all-tickets-tbody');
  const userDirectoryTbody = document.getElementById('user-directory-tbody');
  const userCountBadge = document.getElementById('user-count-badge');
  const enquiriesTbody = document.getElementById('enquiries-tbody');
  const enquiryCountBadge = document.getElementById('enquiry-count-badge');
  const enquiryNavBadge = document.getElementById('enquiry-nav-badge');
  const adminAlert = document.getElementById('admin-alert');

  function showAdminAlert(msg, isSuccess = true) {
    adminAlert.textContent = msg;
    adminAlert.className = 'alert-banner is-visible ' + (isSuccess ? 'is-success' : 'is-error');
    setTimeout(() => {
      adminAlert.className = 'alert-banner';
    }, 4500);
  }

  function formatStatusLabel(status) {
    if (status === 'IN_PROGRESS') return 'In progress';
    if (status === 'RESOLVED') return 'Resolved';
    if (status === 'CLOSED') return 'Closed';
    return 'Open';
  }

  function renderDistributionBars(container, entries, total) {
    const maxVal = Math.max(...entries.map(([, count]) => count), 0);
    container.innerHTML = entries.map(([label, count]) => {
      const pct = total > 0 ? Math.round((count / total) * 100) : 0;
      const isLead = maxVal > 0 && count === maxVal;
      return `
        <div>
          <div class="bar-header">
            <span class="bar-label">${label}</span>
            <span class="bar-count">${count} (${pct}%)</span>
          </div>
          <div class="bar-track">
            <div class="bar-fill ${isLead ? 'is-lead' : ''}" style="width: ${pct}%;"></div>
          </div>
        </div>
      `;
    }).join('');
  }

  async function loadAdminAnalytics() {
    const stats = await API.getAdminStats();
    const allTickets = await API.getTickets();

    totalCountEl.textContent = stats.total;
    openCountEl.textContent = stats.open;
    progressCountEl.textContent = stats.inProgress;
    resolvedCountEl.textContent = stats.resolved;

    const rate = stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0;
    rateEl.textContent = `${rate}%`;

    renderDistributionBars(categoryBarsContainer, Object.entries(stats.categories), stats.total);
    renderDistributionBars(priorityBarsContainer, Object.entries(stats.priorities), stats.total);

    if (allTickets.length === 0) {
      allTicketsTbody.innerHTML = `<tr><td colspan="8" class="table-empty">No incidents recorded yet.</td></tr>`;
    } else {
      allTicketsTbody.innerHTML = allTickets.map(ticket => {
        const statusSlug = ticket.status.toLowerCase().replace('_', '');
        return `
          <tr>
            <td><span class="code-chip">#${ticket.id}</span></td>
            <td>
              <a href="ticket-details.html?id=${ticket.id}" class="row-link">
                ${escapeHtml(ticket.title)}
              </a>
            </td>
            <td><span class="meta-tag">${ticket.category}</span></td>
            <td>
              <span class="status-badge priority-${ticket.priority.toLowerCase()}">
                ${ticket.priority}
              </span>
            </td>
            <td>
              <span class="status-badge badge-${statusSlug}">
                <span class="status-dot"></span>${formatStatusLabel(ticket.status)}
              </span>
            </td>
            <td>${escapeHtml(ticket.employeeName || 'Employee')}</td>
            <td style="color: ${ticket.assignedName && ticket.assignedName !== 'Unassigned' ? 'var(--text-primary)' : 'var(--text-muted)'};">
              ${escapeHtml(ticket.assignedName || 'Unassigned')}
            </td>
            <td class="text-right">
              <a href="ticket-details.html?id=${ticket.id}" class="btn btn-secondary btn-sm">
                Open
              </a>
            </td>
          </tr>
        `;
      }).join('');
    }

    await refreshEnquiryBadge();
  }

  async function loadUsersData() {
    const users = await API.getUsers();
    cachedUsers = users;
    userCountBadge.textContent = `${users.length} accounts`;

    const roleBadges = {
      ADMIN: '<span class="status-badge priority-high">Admin</span>',
      STAFF: '<span class="status-badge badge-open">IT technician</span>',
      IT_STAFF: '<span class="status-badge badge-open">IT technician</span>',
      EMPLOYEE: '<span class="status-badge badge-resolved">Employee</span>'
    };

    userDirectoryTbody.innerHTML = users.map(u => {
      const initial = (u.name || 'U').charAt(0).toUpperCase();
      const roleBadge = roleBadges[u.role] || roleBadges.EMPLOYEE;
      const idCode = u.employeeIdCode || (u.role === 'ADMIN' ? 'ADM-001' : (u.role === 'STAFF' || u.role === 'IT_STAFF' ? `TECH-${u.id}` : `EMP-${u.id}`));
      const expOrDesig = u.experience || u.designation || (u.role === 'ADMIN' ? 'Administrator' : 'Staff member');

      return `
        <tr style="cursor: pointer;" onclick="openUserProfileModal(${u.id})">
          <td><span class="code-chip">${escapeHtml(idCode)}</span></td>
          <td>
            <div style="display: flex; align-items: center; gap: 10px;">
              <div class="user-avatar" style="width: 28px; height: 28px; font-size: 12px;">${initial}</div>
              <div>
                <div style="font-weight: 500; color: var(--text-primary);">${escapeHtml(u.name)}</div>
                <div style="font-size: 12px; color: var(--text-muted);">${escapeHtml(u.phone || 'No phone')}</div>
              </div>
            </div>
          </td>
          <td class="mono" style="font-size: 12px; color: var(--text-secondary);">${escapeHtml(u.email)}</td>
          <td><span class="meta-tag">${escapeHtml(u.department || 'General')}</span></td>
          <td>${roleBadge}</td>
          <td style="color: var(--text-secondary);">${escapeHtml(expOrDesig)}</td>
          <td class="text-right" onclick="event.stopPropagation();">
            <button type="button" class="btn btn-secondary btn-sm" onclick="openUserProfileModal(${u.id})">
              Edit
            </button>
          </td>
        </tr>
      `;
    }).join('');
  }

  async function loadEnquiriesData() {
    const enquiries = await API.getAdminEnquiries();
    enquiryCountBadge.textContent = `${enquiries.length} enquiries`;

    const pendingCount = enquiries.filter(e => e.status === 'PENDING').length;
    if (pendingCount > 0) {
      enquiryNavBadge.style.display = 'inline-flex';
      enquiryNavBadge.textContent = pendingCount;
    } else {
      enquiryNavBadge.style.display = 'none';
    }

    if (enquiries.length === 0) {
      enquiriesTbody.innerHTML = `
        <tr>
          <td colspan="9" class="table-empty">
            No incoming enquiries.
          </td>
        </tr>
      `;
      return;
    }

    const roleBadges = {
      STAFF: '<span class="status-badge badge-open">IT technician</span>',
      IT_STAFF: '<span class="status-badge badge-open">IT technician</span>',
      EMPLOYEE: '<span class="status-badge badge-resolved">Employee</span>'
    };

    enquiriesTbody.innerHTML = enquiries.map(e => {
      const isPending = e.status === 'PENDING';
      const statusBadge = isPending
        ? '<span class="status-badge badge-inprogress"><span class="status-dot"></span>Pending</span>'
        : '<span class="status-badge badge-resolved"><span class="status-dot"></span>Resolved</span>';

      const roleBadge = roleBadges[e.senderRole] || `<span class="status-badge">${escapeHtml(e.senderRole)}</span>`;
      const dateStr = e.createdAt ? new Date(e.createdAt).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' }) : 'Recent';
      const senderCode = e.employeeIdCode || 'EMP-101';

      return `
        <tr>
          <td><span class="code-chip">#${e.id}</span></td>
          <td><span class="code-chip">${escapeHtml(senderCode)}</span></td>
          <td>
            <div style="font-weight: 500; color: var(--text-primary);">${escapeHtml(e.senderName)}</div>
            <div class="mono" style="font-size: 12px; color: var(--text-muted);">${escapeHtml(e.senderEmail)}</div>
          </td>
          <td>${roleBadge}</td>
          <td style="font-weight: 500; color: var(--text-primary);">${escapeHtml(e.subject)}</td>
          <td style="max-width: 300px; color: var(--text-secondary);">${escapeHtml(e.message)}</td>
          <td class="tabular" style="font-size: 12px; color: var(--text-muted); white-space: nowrap;">${dateStr}</td>
          <td>${statusBadge}</td>
          <td class="text-right" style="white-space: nowrap;">
            ${isPending ? `
              <button type="button" class="btn btn-primary btn-sm" onclick="handleResolveEnquiry(${e.id})">
                Resolve
              </button>
            ` : `
              <span style="color: var(--status-positive); font-size: 12px; font-weight: 500;">Resolved</span>
            `}
          </td>
        </tr>
      `;
    }).join('');
  }

  async function refreshEnquiryBadge() {
    try {
      const enquiries = await API.getAdminEnquiries();
      const pendingCount = enquiries.filter(e => e.status === 'PENDING').length;
      if (pendingCount > 0) {
        enquiryNavBadge.style.display = 'inline-flex';
        enquiryNavBadge.textContent = pendingCount;
      } else {
        enquiryNavBadge.style.display = 'none';
      }
    } catch (e) {}
  }

  window.handleResolveEnquiry = async function(enquiryId) {
    const res = await API.updateEnquiryStatus(enquiryId, 'RESOLVED');
    if (res && res.success !== false) {
      showAdminAlert(`Enquiry #${enquiryId} marked as resolved.`, true);
      await loadEnquiriesData();
    } else {
      showAdminAlert('Failed to update enquiry status.', false);
    }
  };

  const provisionForm = document.getElementById('provision-user-form');
  provisionForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const name = document.getElementById('prov-name').value.trim();
    const email = document.getElementById('prov-email').value.trim();
    const password = document.getElementById('prov-password').value;
    const role = document.getElementById('prov-role').value;
    const department = document.getElementById('prov-dept').value.trim();
    const employeeIdCode = document.getElementById('prov-idcode').value.trim();
    const joinDate = document.getElementById('prov-joindate').value;
    const designation = document.getElementById('prov-designation').value.trim();
    const phone = document.getElementById('prov-phone').value.trim();
    const experience = document.getElementById('prov-experience').value.trim();
    const specialization = document.getElementById('prov-specialization').value.trim();
    const btn = document.getElementById('prov-submit-btn');

    btn.disabled = true;
    btn.textContent = 'Creating...';

    const res = await API.provisionUser({
      name,
      email,
      password,
      role,
      department,
      companyName,
      employeeIdCode,
      joinDate,
      designation,
      phone,
      experience,
      specialization
    });

    btn.disabled = false;
    btn.textContent = 'Create account';

    if (res && res.success) {
      showAdminAlert(`Account created for ${name} (${employeeIdCode}).`, true);
      provisionForm.reset();
      document.getElementById('prov-joindate').value = new Date().toISOString().split('T')[0];
      setProvisionRole('EMPLOYEE');
      await loadUsersData();
    } else {
      showAdminAlert((res && res.message) || 'Failed to create account.', false);
    }
  });

  const editUserForm = document.getElementById('edit-user-form');
  editUserForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const userId = document.getElementById('edit-user-id').value;
    const name = document.getElementById('edit-user-name').value.trim();
    const employeeIdCode = document.getElementById('edit-user-idcode').value.trim();
    const email = document.getElementById('edit-user-email').value.trim();
    const role = document.getElementById('edit-user-role').value;
    const department = document.getElementById('edit-user-dept').value.trim();
    const joinDate = document.getElementById('edit-user-joindate').value;
    const designation = document.getElementById('edit-user-designation').value.trim();
    const phone = document.getElementById('edit-user-phone').value.trim();
    const experience = document.getElementById('edit-user-experience').value.trim();
    const specialization = document.getElementById('edit-user-specialization').value.trim();
    const password = document.getElementById('edit-user-password').value;

    const submitBtn = document.getElementById('edit-user-submit-btn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Saving...';

    const payload = {
      name,
      employeeIdCode,
      email,
      role,
      department,
      joinDate,
      designation,
      phone,
      experience,
      specialization
    };
    if (password && password.trim().length >= 6) {
      payload.password = password.trim();
    }

    const res = await API.updateUser(userId, payload);
    submitBtn.disabled = false;
    submitBtn.textContent = 'Save changes';

    if (res && res.success) {
      closeProfileModal();
      showAdminAlert(`Updated profile for ${name}.`, true);
      await loadUsersData();
    } else {
      showAdminAlert((res && res.message) || 'Failed to update user profile.', false);
    }
  });

  window.handleDeleteCurrentModalUser = async function() {
    const userId = document.getElementById('edit-user-id').value;
    const name = document.getElementById('edit-user-name').value;

    if (!confirm(`Delete account for ${name}?`)) {
      return;
    }

    const res = await API.deleteUser(userId);
    if (res && res.success) {
      closeProfileModal();
      showAdminAlert(`Account deleted for ${name}.`, true);
      await loadUsersData();
    } else {
      showAdminAlert((res && res.message) || 'Failed to delete user.', false);
    }
  };

  function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  window.loadAdminAnalytics = loadAdminAnalytics;
  window.loadUsersData = loadUsersData;
  window.loadEnquiriesData = loadEnquiriesData;
  window.openUserProfileModal = openUserProfileModal;
  window.closeProfileModal = closeProfileModal;
  window.setProvisionRole = setProvisionRole;

  await loadAdminAnalytics();
});
