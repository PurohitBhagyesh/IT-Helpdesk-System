/**
 * Incident Details & Support Thread Controller
 */

function openContactAdminModal() {
  const user = Auth.getUser();
  if (user) {
    const senderEl = document.getElementById('enquiry-sender-name');
    const idEl = document.getElementById('enquiry-employee-id');
    if (senderEl) senderEl.value = `${user.name} (${user.email})`;
    if (idEl) idEl.value = user.employeeIdCode || ('ID-' + user.id);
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

document.addEventListener('DOMContentLoaded', async () => {
  const user = Auth.requireAuth();
  if (!user) return;

  const backLink = document.getElementById('back-dashboard-link');
  if (backLink) backLink.href = Auth.getDashboardUrl(user.role);

  const userCodeEl = document.getElementById('navbar-user-code');
  if (userCodeEl) userCodeEl.textContent = user.employeeIdCode || Auth.formatRole(user.role);

  const urlParams = new URLSearchParams(window.location.search);
  const ticketId = urlParams.get('id');

  if (!ticketId) {
    window.location.href = Auth.getDashboardUrl(user.role);
    return;
  }

  const ticketIdEl = document.getElementById('ticket-id-display');
  const ticketTitleEl = document.getElementById('ticket-title');
  const ticketDescEl = document.getElementById('ticket-description');
  const ticketCategoryEl = document.getElementById('ticket-category');
  const ticketPriorityEl = document.getElementById('ticket-priority');
  const ticketStatusEl = document.getElementById('ticket-status');
  const ticketEmployeeEl = document.getElementById('ticket-employee');
  const ticketContactEl = document.getElementById('ticket-contact');
  const ticketAssigneeEl = document.getElementById('ticket-assignee');
  const ticketDateEl = document.getElementById('ticket-date');
  const ticketSolutionEl = document.getElementById('ticket-solution');
  const ticketAlert = document.getElementById('ticket-alert');

  const chatContainer = document.getElementById('chat-messages');
  const messageForm = document.getElementById('send-message-form');
  const messageInput = document.getElementById('message-input');

  const resolutionSection = document.getElementById('resolution-section');
  const resolutionForm = document.getElementById('resolution-form');
  const resolutionText = document.getElementById('resolution-text');
  const resolutionDisplay = document.getElementById('resolution-display');
  const resolutionContent = document.getElementById('resolution-content');

  const staffActionControls = document.getElementById('staff-action-controls');
  const statusSelect = document.getElementById('status-select');
  const updateStatusBtn = document.getElementById('update-status-btn');

  function showTicketAlert(msg, isSuccess = true) {
    if (!ticketAlert) return;
    ticketAlert.textContent = msg;
    ticketAlert.className = 'alert-banner is-visible ' + (isSuccess ? 'is-success' : 'is-error');
    setTimeout(() => {
      ticketAlert.className = 'alert-banner';
    }, 4500);
  }

  function formatStatusLabel(status) {
    if (status === 'IN_PROGRESS') return 'In progress';
    if (status === 'RESOLVED') return 'Resolved';
    if (status === 'CLOSED') return 'Closed';
    return 'Open';
  }

  async function loadTicketData() {
    const ticket = await API.getTicketById(ticketId);
    if (!ticket) {
      showTicketAlert(`Incident #${ticketId} not found.`, false);
      setTimeout(() => {
        window.location.href = Auth.getDashboardUrl(user.role);
      }, 1200);
      return;
    }

    ticketIdEl.textContent = `#${ticket.id}`;
    ticketTitleEl.textContent = ticket.title;
    ticketDescEl.textContent = ticket.description;
    ticketCategoryEl.textContent = ticket.category;

    ticketPriorityEl.textContent = ticket.priority;
    ticketPriorityEl.className = 'status-badge priority-' + ticket.priority.toLowerCase();

    const statusSlug = ticket.status.toLowerCase().replace('_', '');
    ticketStatusEl.innerHTML = `<span class="status-dot"></span>${formatStatusLabel(ticket.status)}`;
    ticketStatusEl.className = 'status-badge badge-' + statusSlug;

    ticketEmployeeEl.textContent = ticket.employeeName || `Employee #${ticket.employeeId}`;
    if (ticketContactEl) {
      ticketContactEl.textContent = ticket.contactInfo || 'Not specified';
    }
    ticketAssigneeEl.textContent = ticket.assignedName || 'Unassigned';
    ticketDateEl.textContent = ticket.createdAt ? new Date(ticket.createdAt).toLocaleString() : 'Recent';
    ticketSolutionEl.textContent = ticket.suggestedSolution || 'No automated solution available.';

    if (user.role === 'STAFF' || user.role === 'IT_STAFF' || user.role === 'ADMIN') {
      if (staffActionControls) {
        staffActionControls.style.display = 'block';
        if (statusSelect) statusSelect.value = ticket.status;
      }
      if (resolutionSection && ticket.status !== 'RESOLVED' && ticket.status !== 'CLOSED') {
        resolutionSection.style.display = 'block';
      }
    }

    if (ticket.resolution) {
      resolutionDisplay.style.display = 'block';
      resolutionContent.textContent = ticket.resolution;
      if (resolutionSection) resolutionSection.style.display = 'none';
    } else {
      resolutionDisplay.style.display = 'none';
    }

    renderMessages(ticket.messages || []);
  }

  function renderMessages(messages) {
    if (messages.length === 0) {
      chatContainer.innerHTML = `
        <div class="table-empty" style="padding: 24px;">
          No messages yet. Start the conversation below.
        </div>
      `;
      return;
    }

    chatContainer.innerHTML = messages.map(msg => {
      const isMe = msg.senderId === user.id;
      const isSystem = msg.message && (msg.message.startsWith('[Technician') || msg.message.startsWith('⚠️ [IT Technician'));

      if (isSystem) {
        return `<div class="system-event">${escapeHtml(msg.message.replace('⚠️ ', ''))}</div>`;
      }

      const timeStr = msg.createdAt ? new Date(msg.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : '';

      return `
        <div class="chat-bubble ${isMe ? 'sent' : 'received'}">
          <div class="chat-meta">
            <strong>${escapeHtml(msg.senderName || 'User')}</strong>
            <span class="tabular">${timeStr}</span>
          </div>
          <div>${escapeHtml(msg.message)}</div>
        </div>
      `;
    }).join('');

    chatContainer.scrollTop = chatContainer.scrollHeight;
  }

  messageForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const text = messageInput.value.trim();
    if (!text) return;

    messageInput.value = '';
    await API.addMessage(ticketId, user.id, user.name, text);
    await loadTicketData();
  });

  if (resolutionForm) {
    resolutionForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const text = resolutionText.value.trim();
      if (!text) {
        showTicketAlert('Please enter resolution notes before closing.', false);
        return;
      }

      await API.resolveTicket(ticketId, user.id, text);
      showTicketAlert('Incident marked as resolved.');
      await loadTicketData();
    });
  }

  if (updateStatusBtn) {
    updateStatusBtn.addEventListener('click', async () => {
      const newStatus = statusSelect.value;
      await API.updateTicketStatus(ticketId, newStatus, user.id, user.name);
      showTicketAlert(`Status updated to ${formatStatusLabel(newStatus)}.`);
      await loadTicketData();
    });
  }

  const contactAdminForm = document.getElementById('contact-admin-form');
  if (contactAdminForm) {
    contactAdminForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const subject = document.getElementById('enquiry-subject').value.trim();
      const message = document.getElementById('enquiry-message').value.trim();
      const idEl = document.getElementById('enquiry-employee-id');
      const employeeIdCode = idEl ? idEl.value.trim() : (user.employeeIdCode || '');
      const btn = document.getElementById('enquiry-submit-btn');
      const feedback = document.getElementById('enquiry-feedback');

      btn.disabled = true;
      btn.textContent = 'Sending...';

      await API.sendAdminEnquiry({
        senderId: user.id,
        senderName: user.name,
        senderEmail: user.email,
        senderRole: user.role,
        employeeIdCode,
        subject: `[Incident #${ticketId}] ${subject}`,
        message
      });

      btn.disabled = false;
      btn.textContent = 'Send enquiry';

      if (feedback) {
        feedback.textContent = 'Message sent to administrator. Please wait for a response.';
        feedback.className = 'alert-banner is-visible is-success';
      }

      setTimeout(() => {
        contactAdminForm.reset();
        closeContactAdminModal();
        showTicketAlert('Enquiry delivered to the administrator mailbox.', true);
      }, 1200);
    });
  }

  function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  await loadTicketData();
});
