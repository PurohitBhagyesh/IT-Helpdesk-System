/**
 * IT Technician Dashboard Controller
 */

function openContactAdminModal() {
  const user = Auth.getUser();
  if (user) {
    const senderInput = document.getElementById('enquiry-sender-name');
    const techIdInput = document.getElementById('enquiry-tech-id');
    if (senderInput) senderInput.value = `${user.name} (${user.email})`;
    if (techIdInput) techIdInput.value = user.employeeIdCode || ('TECH-' + user.id);
  }
  const modal = document.getElementById('contact-admin-modal');
  if (modal) modal.classList.add('active');
}

function closeContactAdminModal() {
  const modal = document.getElementById('contact-admin-modal');
  if (modal) modal.classList.remove('active');
  const feedback = document.getElementById('enquiry-feedback');
  if (feedback) {
    feedback.className = 'alert-banner';
    feedback.textContent = '';
  }
}

function toggleEditTechId() {
  const input = document.getElementById('enquiry-tech-id');
  if (input) {
    input.focus();
    input.select();
  }
}

function openRejectModal(ticketId, ticketTitle) {
  const modal = document.getElementById('reject-ticket-modal');
  const idInput = document.getElementById('reject-modal-ticket-id');
  const label = document.getElementById('reject-modal-ticket-label');
  const customGroup = document.getElementById('reject-custom-group');
  const customInput = document.getElementById('reject-modal-custom-reason');

  if (idInput) idInput.value = ticketId;
  if (label) label.textContent = `Incident #${ticketId}: ${ticketTitle}`;
  if (customGroup) customGroup.style.display = 'none';
  if (customInput) customInput.value = '';
  if (modal) modal.classList.add('active');
}

function closeRejectModal() {
  const modal = document.getElementById('reject-ticket-modal');
  if (modal) modal.classList.remove('active');
}

function handleRejectReasonChange() {
  const select = document.getElementById('reject-modal-reason-select');
  const customGroup = document.getElementById('reject-custom-group');
  if (select && customGroup) {
    customGroup.style.display = select.value === 'custom' ? 'block' : 'none';
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  const user = Auth.requireAuth(['STAFF', 'IT_STAFF', 'ADMIN']);
  if (!user) return;

  const companyName = user.companyName || 'Acme Global Technologies';
  const companyNav = document.getElementById('nav-company-name');
  const companyTag = document.getElementById('staff-company-tag');
  const welcomeTitle = document.getElementById('staff-welcome-title');
  const userCodeBadge = document.getElementById('navbar-user-code');

  if (companyNav) companyNav.textContent = `${companyName} Support`;
  if (companyTag) companyTag.textContent = companyName;
  if (welcomeTitle) welcomeTitle.textContent = 'Support Queue';
  if (userCodeBadge) userCodeBadge.textContent = user.employeeIdCode || `TECH-${user.id}`;

  const unassignedTbody = document.getElementById('unassigned-tickets-tbody');
  const assignedTbody = document.getElementById('assigned-tickets-tbody');
  const staffAlert = document.getElementById('staff-alert');

  const countOpenEl = document.getElementById('staff-open-count');
  const countAssignedEl = document.getElementById('staff-assigned-count');
  const countResolvedEl = document.getElementById('staff-resolved-count');

  function showStaffAlert(msg, isSuccess = true) {
    if (!staffAlert) return;
    staffAlert.textContent = msg;
    staffAlert.className = 'alert-banner is-visible ' + (isSuccess ? 'is-success' : 'is-error');
    setTimeout(() => {
      staffAlert.className = 'alert-banner';
    }, 4500);
  }

  function formatStatusLabel(status) {
    if (status === 'IN_PROGRESS') return 'In progress';
    if (status === 'RESOLVED') return 'Resolved';
    if (status === 'CLOSED') return 'Closed';
    return 'Open';
  }

  async function loadStaffTickets() {
    const allTickets = await API.getTickets();

    const unassigned = allTickets.filter(t => !t.assignedTo && t.status === 'OPEN');
    const myAssigned = allTickets.filter(t => t.assignedTo === user.id);
    const resolvedCount = allTickets.filter(t => t.status === 'RESOLVED' || t.status === 'CLOSED').length;

    countOpenEl.textContent = unassigned.length;
    countAssignedEl.textContent = myAssigned.length;
    countResolvedEl.textContent = resolvedCount;

    if (unassigned.length === 0) {
      unassignedTbody.innerHTML = `<tr><td colspan="6" class="table-empty">No unassigned open tickets in the triage queue.</td></tr>`;
    } else {
      unassignedTbody.innerHTML = unassigned.map(ticket => `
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
          <td>${escapeHtml(ticket.employeeName || 'Employee')}</td>
          <td class="text-right">
            <div class="flex-end">
              <button type="button" class="btn btn-primary btn-sm" onclick="claimTicket(${ticket.id})">
                Accept
              </button>
              <button type="button" class="btn btn-danger btn-sm" onclick="openRejectModal(${ticket.id}, '${escapeHtml(ticket.title).replace(/'/g, "\\'")}')">
                Decline
              </button>
            </div>
          </td>
        </tr>
      `).join('');
    }

    if (myAssigned.length === 0) {
      assignedTbody.innerHTML = `<tr><td colspan="7" class="table-empty">No incidents assigned to you yet. Accept a ticket above to start.</td></tr>`;
    } else {
      assignedTbody.innerHTML = myAssigned.map(ticket => {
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
            <td class="text-right">
              <div class="flex-end">
                <a href="ticket-details.html?id=${ticket.id}" class="btn btn-secondary btn-sm">
                  Open thread
                </a>
                <button type="button" class="btn btn-ghost btn-sm" onclick="openRejectModal(${ticket.id}, '${escapeHtml(ticket.title).replace(/'/g, "\\'")}')">
                  Re-route
                </button>
              </div>
            </td>
          </tr>
        `;
      }).join('');
    }
  }

  window.claimTicket = async function(ticketId) {
    await API.updateTicketStatus(ticketId, 'IN_PROGRESS', user.id, user.name);
    showStaffAlert(`Ticket #${ticketId} assigned to you.`, true);
    await loadStaffTickets();
  };

  const rejectForm = document.getElementById('reject-ticket-form');
  if (rejectForm) {
    rejectForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const ticketId = document.getElementById('reject-modal-ticket-id').value;
      const reasonSelect = document.getElementById('reject-modal-reason-select').value;
      const customReason = document.getElementById('reject-modal-custom-reason').value.trim();
      const reason = reasonSelect === 'custom' ? customReason : reasonSelect;

      const submitBtn = document.getElementById('reject-modal-submit-btn');
      submitBtn.disabled = true;
      submitBtn.textContent = 'Re-routing...';

      const res = await API.rejectTicket(ticketId, user.id, reason);
      submitBtn.disabled = false;
      submitBtn.textContent = 'Confirm re-route';

      if (res) {
        closeRejectModal();
        showStaffAlert(`Ticket #${ticketId} returned to the open triage queue.`, true);
        await loadStaffTickets();
      } else {
        showStaffAlert('Failed to re-route ticket.', false);
      }
    });
  }

  const contactAdminForm = document.getElementById('contact-admin-form');
  if (contactAdminForm) {
    contactAdminForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const subject = document.getElementById('enquiry-subject').value.trim();
      const message = document.getElementById('enquiry-message').value.trim();
      const techId = document.getElementById('enquiry-tech-id') ? document.getElementById('enquiry-tech-id').value.trim() : (user.employeeIdCode || 'TECH-' + user.id);
      const submitBtn = document.getElementById('enquiry-submit-btn');
      const feedback = document.getElementById('enquiry-feedback');

      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';

      await API.sendAdminEnquiry({
        senderId: user.id,
        senderName: user.name,
        senderEmail: user.email,
        senderRole: 'IT_STAFF',
        employeeIdCode: techId,
        subject,
        message
      });

      submitBtn.disabled = false;
      submitBtn.textContent = 'Send enquiry';

      if (feedback) {
        feedback.textContent = 'Message sent to administrator. Please wait for a response.';
        feedback.className = 'alert-banner is-visible is-success';
      }

      setTimeout(() => {
        contactAdminForm.reset();
        closeContactAdminModal();
        showStaffAlert('Enquiry delivered to the administrator mailbox.', true);
      }, 1400);
    });
  }

  function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  window.openRejectModal = openRejectModal;
  window.closeRejectModal = closeRejectModal;
  window.handleRejectReasonChange = handleRejectReasonChange;

  await loadStaffTickets();
});
