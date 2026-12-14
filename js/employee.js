/**
 * Employee Workspace Controller
 */

function openContactAdminModal() {
  const user = Auth.getUser();
  if (user) {
    document.getElementById('enquiry-sender-name').value = `${user.name} (${user.email})`;
    document.getElementById('enquiry-employee-id').value = user.employeeIdCode || ('EMP-' + user.id);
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

function toggleEditEmployeeId() {
  const input = document.getElementById('enquiry-employee-id');
  if (input) {
    input.focus();
    input.select();
  }
}

document.addEventListener('DOMContentLoaded', async () => {
  const user = Auth.requireAuth(['EMPLOYEE', 'ADMIN']);
  if (!user) return;

  const companyName = user.companyName || 'Acme Global Technologies';
  const companyNav = document.getElementById('nav-company-name');
  const companyTag = document.getElementById('employee-company-tag');
  const welcomeTitle = document.getElementById('employee-welcome-title');
  const userCodeBadge = document.getElementById('navbar-user-code');

  if (companyNav) companyNav.textContent = `${companyName} Helpdesk`;
  if (companyTag) companyTag.textContent = companyName;
  if (welcomeTitle) welcomeTitle.textContent = 'Incident Desk';
  if (userCodeBadge) userCodeBadge.textContent = user.employeeIdCode || `EMP-${user.id}`;

  const problemTitleInput = document.getElementById('problem-title');
  const problemDescInput = document.getElementById('problem-desc');
  const problemContactInput = document.getElementById('problem-contact');
  const submitTicketForm = document.getElementById('create-ticket-form');
  const ticketsTableBody = document.getElementById('my-tickets-tbody');
  const employeeAlert = document.getElementById('employee-alert');

  const aiCategoryEl = document.getElementById('ai-category');
  const aiPriorityEl = document.getElementById('ai-priority');
  const aiSolutionEl = document.getElementById('ai-solution');

  const totalCountEl = document.getElementById('stat-total');
  const openCountEl = document.getElementById('stat-open');
  const progressCountEl = document.getElementById('stat-progress');
  const resolvedCountEl = document.getElementById('stat-resolved');

  function showEmployeeAlert(msg, isSuccess = true) {
    if (!employeeAlert) return;
    employeeAlert.textContent = msg;
    employeeAlert.className = 'alert-banner is-visible ' + (isSuccess ? 'is-success' : 'is-error');
    setTimeout(() => {
      employeeAlert.className = 'alert-banner';
    }, 4500);
  }

  let typingTimer;
  problemDescInput.addEventListener('input', () => {
    clearTimeout(typingTimer);
    const text = problemDescInput.value.trim();

    if (text.length < 5) {
      aiCategoryEl.textContent = 'Ready';
      aiPriorityEl.textContent = 'Auto';
      aiPriorityEl.className = 'status-badge priority-low';
      aiSolutionEl.textContent = 'Start typing a problem description to inspect automated category, priority, and initial troubleshooting steps.';
      return;
    }

    typingTimer = setTimeout(async () => {
      const analysis = await API.analyzeProblem(text);
      aiCategoryEl.textContent = analysis.category;
      aiPriorityEl.textContent = analysis.priority;
      aiSolutionEl.textContent = analysis.suggestedSolution;
      aiPriorityEl.className = 'status-badge ' + (
        analysis.priority === 'HIGH' ? 'priority-high' :
        analysis.priority === 'MEDIUM' ? 'priority-medium' : 'priority-low'
      );
    }, 220);
  });

  function formatStatusLabel(status) {
    if (status === 'IN_PROGRESS') return 'In progress';
    if (status === 'RESOLVED') return 'Resolved';
    if (status === 'CLOSED') return 'Closed';
    return 'Open';
  }

  async function loadMyTickets() {
    const tickets = await API.getTickets({ employeeId: user.id });

    const total = tickets.length;
    const open = tickets.filter(t => t.status === 'OPEN').length;
    const inProgress = tickets.filter(t => t.status === 'IN_PROGRESS').length;
    const resolved = tickets.filter(t => t.status === 'RESOLVED' || t.status === 'CLOSED').length;

    totalCountEl.textContent = total;
    openCountEl.textContent = open;
    progressCountEl.textContent = inProgress;
    resolvedCountEl.textContent = resolved;

    if (tickets.length === 0) {
      ticketsTableBody.innerHTML = `
        <tr>
          <td colspan="8" class="table-empty">
            No tickets submitted yet. Use the form above to report your first incident.
          </td>
        </tr>
      `;
      return;
    }

    ticketsTableBody.innerHTML = tickets.map(ticket => {
      const statusSlug = ticket.status.toLowerCase().replace('_', '');
      const assignee = ticket.assignedTo && ticket.assignedName ? ticket.assignedName : 'Unassigned';
      const dateStr = ticket.createdAt ? new Date(ticket.createdAt).toLocaleDateString() : 'Today';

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
          <td style="color: ${ticket.assignedTo ? 'var(--text-primary)' : 'var(--text-muted)'};">
            ${escapeHtml(assignee)}
          </td>
          <td class="tabular" style="color: var(--text-muted);">${dateStr}</td>
          <td class="text-right">
            <a href="ticket-details.html?id=${ticket.id}" class="btn btn-secondary btn-sm">
              Open
            </a>
          </td>
        </tr>
      `;
    }).join('');
  }

  submitTicketForm.addEventListener('submit', async (e) => {
    e.preventDefault();
    const title = problemTitleInput.value.trim();
    const description = problemDescInput.value.trim();
    const contactInfo = problemContactInput ? problemContactInput.value.trim() : '';

    if (!title || !description) {
      showEmployeeAlert('Please provide both an issue summary and description.', false);
      return;
    }

    const submitBtn = document.getElementById('submit-btn');
    submitBtn.disabled = true;
    submitBtn.textContent = 'Submitting...';

    const newTicket = await API.createTicket({
      title,
      description,
      contactInfo,
      employeeId: user.id,
      employeeName: user.name
    });

    submitBtn.disabled = false;
    submitBtn.textContent = 'Submit support ticket';

    submitTicketForm.reset();
    aiCategoryEl.textContent = 'Ready';
    aiPriorityEl.textContent = 'Auto';
    aiPriorityEl.className = 'status-badge priority-low';
    aiSolutionEl.textContent = 'Start typing a problem description to inspect automated category, priority, and initial troubleshooting steps.';

    showEmployeeAlert(`Ticket #${newTicket.id} submitted and added to the triage queue.`, true);
    await loadMyTickets();
  });

  const contactAdminForm = document.getElementById('contact-admin-form');
  if (contactAdminForm) {
    contactAdminForm.addEventListener('submit', async (e) => {
      e.preventDefault();
      const subject = document.getElementById('enquiry-subject').value.trim();
      const message = document.getElementById('enquiry-message').value.trim();
      const employeeIdCode = document.getElementById('enquiry-employee-id').value.trim();
      const submitBtn = document.getElementById('enquiry-submit-btn');
      const feedback = document.getElementById('enquiry-feedback');

      submitBtn.disabled = true;
      submitBtn.textContent = 'Sending...';

      await API.sendAdminEnquiry({
        senderId: user.id,
        senderName: user.name,
        senderEmail: user.email,
        senderRole: 'EMPLOYEE',
        employeeIdCode,
        subject,
        message
      });

      submitBtn.disabled = false;
      submitBtn.textContent = 'Send enquiry';

      feedback.textContent = 'Message sent to administrator. Please wait for a response.';
      feedback.className = 'alert-banner is-visible is-success';

      setTimeout(() => {
        contactAdminForm.reset();
        closeContactAdminModal();
        showEmployeeAlert('Enquiry delivered to the administrator mailbox.', true);
      }, 1400);
    });
  }

  function escapeHtml(text) {
    if (!text) return '';
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
  }

  await loadMyTickets();
});
