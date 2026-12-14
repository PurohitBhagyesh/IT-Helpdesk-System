import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { PriorityBadge, StatusBadge } from '../components/StatusBadge';

export function EmployeePage({ user }) {
  const [tickets, setTickets] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [contactInfo, setContactInfo] = useState('');
  const [analysis, setAnalysis] = useState({
    category: 'Ready',
    priority: 'LOW',
    suggestedSolution: 'Type a problem description to inspect automated classification and troubleshooting steps.'
  });
  const [alert, setAlert] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function loadTickets() {
    const list = await api.getTickets(user.id);
    setTickets(list);
  }

  useEffect(() => {
    loadTickets();
  }, [user.id]);

  useEffect(() => {
    const text = description.trim();
    if (text.length < 5) {
      setAnalysis({
        category: 'Ready',
        priority: 'LOW',
        suggestedSolution: 'Type a problem description to inspect automated classification and troubleshooting steps.'
      });
      return;
    }
    const timer = setTimeout(async () => {
      try {
        const res = await api.analyzeProblem(text);
        setAnalysis(res);
      } catch (_err) {}
    }, 200);
    return () => clearTimeout(timer);
  }, [description]);

  async function handleSubmit(e) {
    e.preventDefault();
    setSubmitting(true);
    try {
      const created = await api.createTicket({
        title,
        description,
        contactInfo,
        employeeId: user.id,
        employeeName: user.name
      });
      setTitle('');
      setDescription('');
      setContactInfo('');
      setAlert(`Ticket #${created.ticketNumber} submitted and added to the triage queue.`);
      await loadTickets();
    } finally {
      setSubmitting(false);
    }
  }

  const total = tickets.length;
  const openCount = tickets.filter((t) => t.status === 'OPEN').length;
  const progressCount = tickets.filter((t) => t.status === 'IN_PROGRESS').length;
  const resolvedCount = tickets.filter((t) => t.status === 'RESOLVED' || t.status === 'CLOSED').length;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-meta">{user.companyName}</div>
          <h2>Incident Desk</h2>
          <p className="page-subtitle">Submit IT problems for rule-based triage and track assigned technicians.</p>
        </div>
      </div>

      {alert && <div className="alert-banner is-success">{alert}</div>}

      <div className="row g-3 mb-4">
        <div className="col-12 col-sm-6 col-lg-3">
          <div className="stat-card h-100">
            <div className="stat-label">Total reported</div>
            <div className="stat-value">{total}</div>
            <div className="stat-note">Your tickets</div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-lg-3">
          <div className="stat-card h-100">
            <div className="stat-label">Open</div>
            <div className="stat-value is-accent">{openCount}</div>
            <div className="stat-note">Awaiting technician</div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-lg-3">
          <div className="stat-card h-100">
            <div className="stat-label">In progress</div>
            <div className="stat-value">{progressCount}</div>
            <div className="stat-note">Under investigation</div>
          </div>
        </div>
        <div className="col-12 col-sm-6 col-lg-3">
          <div className="stat-card h-100">
            <div className="stat-label">Resolved</div>
            <div className="stat-value">{resolvedCount}</div>
            <div className="stat-note">Completed</div>
          </div>
        </div>
      </div>

      <div className="row g-4 mb-4 align-items-start">
        <div className="col-12 col-lg-7">
          <div className="card">
          <div className="card-header">
            <div>
              <h3>Report an incident</h3>
              <p className="card-subtitle">Describe the issue to classify category and priority</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="ticket-title">Issue summary</label>
              <input
                id="ticket-title"
                className="form-control"
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Wi-Fi dropping in Room 2B"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="ticket-desc">Description</label>
              <textarea
                id="ticket-desc"
                className="form-control"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Include symptoms, error codes, or steps attempted"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="ticket-contact">Contact phone or desk location</label>
              <input
                id="ticket-contact"
                className="form-control"
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
                placeholder="Ext. 402 / Desk 304"
              />
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={submitting}>
              {submitting ? 'Submitting...' : 'Submit support ticket'}
            </button>
          </form>
          </div>
        </div>

        <div className="col-12 col-lg-5">
          <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="card-header" style={{ marginBottom: 0 }}>
              <div>
                <h3>Live triage preview</h3>
                <p className="card-subtitle">Rule-based keyword classification</p>
              </div>
              <span className="status-badge badge-open"><span className="status-dot" />Ready</span>
            </div>

            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
              <span className="meta-tag">Category: {analysis.category}</span>
              <PriorityBadge priority={analysis.category === 'Ready' ? 'Auto' : analysis.priority} />
            </div>

            <div>
              <label>Suggested troubleshooting</label>
              <div className="triage-output">{analysis.suggestedSolution}</div>
            </div>
          </div>
        </div>
      </div>

      <div className="card card-flush">
        <div className="card-header">
          <div>
            <h3>My incident history</h3>
            <p className="card-subtitle">Submitted tickets stored in MongoDB</p>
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
              {tickets.length === 0 ? (
                <tr>
                  <td colSpan="8" className="table-empty">No tickets submitted yet.</td>
                </tr>
              ) : (
                tickets.map((t) => (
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
