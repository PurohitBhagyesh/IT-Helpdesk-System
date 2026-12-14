import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { PriorityBadge, StatusBadge } from '../components/StatusBadge';

export function EmployeePage({ user }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [alert, setAlert] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');

  async function loadTickets() {
    setError('');
    try {
      const list = await api.getTickets(user.id);
      setTickets(list);
    } catch (err) {
      setError(err.message || 'Unable to load your tickets.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTickets();
  }, [user.id]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setAlert('');
    setSubmitting(true);
    try {
      const created = await api.createTicket({
        title: title.trim(),
        description: description.trim(),
        contactInfo: contactInfo.trim(),
        employeeId: user.id,
        employeeName: user.name
      });
      setTitle('');
      setDescription('');
      setContactInfo('');
      setAlert(`Ticket #${created.ticketNumber} submitted (${created.category} · ${created.priority} priority) and added to the support queue.`);
      await loadTickets();
    } catch (err) {
      setError(err.message || 'Failed to submit ticket.');
    } finally {
      setSubmitting(false);
    }
  }

  const total = tickets.length;
  const openCount = tickets.filter((t) => t.status === 'OPEN').length;
  const progressCount = tickets.filter((t) => t.status === 'IN_PROGRESS').length;
  const resolvedCount = tickets.filter((t) => t.status === 'RESOLVED' || t.status === 'CLOSED').length;

  const filteredTickets = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tickets.filter((t) => {
      if (statusFilter === 'RESOLVED') {
        if (t.status !== 'RESOLVED' && t.status !== 'CLOSED') return false;
      } else if (statusFilter !== 'ALL' && t.status !== statusFilter) {
        return false;
      }
      if (!q) return true;
      return (
        String(t.ticketNumber).includes(q) ||
        t.title.toLowerCase().includes(q) ||
        (t.category || '').toLowerCase().includes(q) ||
        (t.assignedName || '').toLowerCase().includes(q)
      );
    });
  }, [tickets, search, statusFilter]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Incident Desk</h2>
          <p className="page-subtitle">Submit IT support requests and track assigned technicians in real time.</p>
        </div>
      </div>

      {alert && <div className="alert-banner is-success" role="status">{alert}</div>}
      {error && <div className="alert-banner is-error" role="alert">{error}</div>}

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <div className="stat-card h-100">
            <div className="stat-label">Total reported</div>
            <div className="stat-value">{loading ? '—' : total}</div>
            <div className="stat-note">Your tickets</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="stat-card h-100">
            <div className="stat-label">Open</div>
            <div className="stat-value">{loading ? '—' : openCount}</div>
            <div className="stat-note">Awaiting technician</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="stat-card h-100">
            <div className="stat-label">In progress</div>
            <div className="stat-value">{loading ? '—' : progressCount}</div>
            <div className="stat-note">Under investigation</div>
          </div>
        </div>
        <div className="col-6 col-lg-3">
          <div className="stat-card h-100">
            <div className="stat-label">Resolved</div>
            <div className="stat-value">{loading ? '—' : resolvedCount}</div>
            <div className="stat-note">Completed</div>
          </div>
        </div>
      </div>

      <div className="card mb-4">
        <div className="card-header">
          <div>
            <h3>Report an incident</h3>
            <p className="card-subtitle">Provide issue details so rule-based triage can classify and route it to IT staff</p>
          </div>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="ticket-form-grid">
            <div className="ticket-form-col">
              <div className="form-group">
                <label htmlFor="ticket-title">Issue summary<span className="req-star">*</span></label>
                <input
                  id="ticket-title"
                  className="form-control"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Wi-Fi dropping in Room 2B"
                  required
                />
              </div>

              <div className="form-group" style={{ marginBottom: 0 }}>
                <label htmlFor="ticket-contact">Contact phone or desk location</label>
                <input
                  id="ticket-contact"
                  className="form-control"
                  value={contactInfo}
                  onChange={(e) => setContactInfo(e.target.value)}
                  placeholder="Ext. 402 / Desk 304"
                />
              </div>
            </div>

            <div className="ticket-form-col">
              <label htmlFor="ticket-desc">Description<span className="req-star">*</span></label>
              <textarea
                id="ticket-desc"
                className="form-control"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Include symptoms, error codes, or steps attempted"
                required
              />
            </div>
          </div>

          <div className="form-actions-bar">
            <span style={{ fontSize: 12.5, color: 'var(--text-secondary)' }}>
              Automated keyword triage assigns category, priority, and initial troubleshooting steps upon submission.
            </span>
            <button type="submit" className="btn btn-primary" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit support ticket'}
            </button>
          </div>
        </form>
      </div>

      <div className="card card-flush">
        <div className="card-header">
          <div>
            <h3>My incident history</h3>
            <p className="card-subtitle">Track live status, assigned technician, and resolution notes</p>
          </div>
          <span className="meta-tag">{filteredTickets.length} of {tickets.length} tickets</span>
        </div>

        <div className="filter-bar">
          <input
            type="search"
            className="form-control filter-search"
            placeholder="Search by #ID, summary, or technician..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search my tickets"
          />
          <div className="filter-pills" role="group" aria-label="Filter by status">
            {[
              { id: 'ALL', label: 'All' },
              { id: 'OPEN', label: 'Open' },
              { id: 'IN_PROGRESS', label: 'In progress' },
              { id: 'RESOLVED', label: 'Resolved' }
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                className={`filter-pill ${statusFilter === f.id ? 'active' : ''}`}
                onClick={() => setStatusFilter(f.id)}
              >
                {f.label}
              </button>
            ))}
          </div>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Summary</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Status</th>
                <th>Assigned technician</th>
                <th>Submitted</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [1, 2, 3].map((n) => (
                  <tr key={n}>
                    <td colSpan="8"><div className="skeleton skeleton-line" /></td>
                  </tr>
                ))
              ) : filteredTickets.length === 0 ? (
                <tr>
                  <td colSpan="8">
                    <div className="empty-state">
                      <div className="empty-state-title">
                        {tickets.length === 0 ? 'No tickets submitted yet' : 'No matching tickets'}
                      </div>
                      <div className="empty-state-desc">
                        {tickets.length === 0
                          ? 'Use the form above to report a hardware, software, network, or access issue.'
                          : 'Try adjusting your search query or status filter.'}
                      </div>
                      {tickets.length > 0 && (
                        <button
                          type="button"
                          className="btn btn-secondary btn-sm"
                          onClick={() => { setSearch(''); setStatusFilter('ALL'); }}
                        >
                          Clear filters
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ) : (
                filteredTickets.map((t) => (
                  <tr key={t._id}>
                    <td><span className="code-chip">#{t.ticketNumber}</span></td>
                    <td>
                      <Link to={`/tickets/${t._id}`} style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                        {t.title}
                      </Link>
                    </td>
                    <td><span className="meta-tag">{t.category}</span></td>
                    <td><PriorityBadge priority={t.priority} /></td>
                    <td><StatusBadge status={t.status} /></td>
                    <td style={{ color: t.assignedTo ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                      {t.assignedName || 'Unassigned'}
                    </td>
                    <td className="tabular" style={{ color: 'var(--text-muted)' }}>
                      {new Date(t.createdAt).toLocaleDateString()}
                    </td>
                    <td className="text-right">
                      <Link to={`/tickets/${t._id}`} className="btn btn-secondary btn-sm">Open</Link>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
