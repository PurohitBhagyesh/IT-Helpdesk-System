import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { PriorityBadge, StatusBadge } from '../components/StatusBadge';

export function StaffPage({ user }) {
  const [tickets, setTickets] = useState([]);
  const [alert, setAlert] = useState('');
  const [rejectTarget, setRejectTarget] = useState(null);
  const [reason, setReason] = useState('Hardware specialty required - Re-routing to Tier-2 technician');

  async function loadTickets() {
    const all = await api.getTickets();
    setTickets(all);
  }

  useEffect(() => {
    loadTickets();
  }, []);

  async function handleAccept(ticketId, ticketNumber) {
    await api.updateTicketStatus(ticketId, 'IN_PROGRESS', user.id);
    setAlert(`Ticket #${ticketNumber} assigned to you.`);
    await loadTickets();
  }

  async function handleConfirmReject(e) {
    e.preventDefault();
    if (!rejectTarget) return;
    await api.rejectTicket(rejectTarget._id, user.id, reason);
    setAlert(`Ticket #${rejectTarget.ticketNumber} returned to the open queue.`);
    setRejectTarget(null);
    await loadTickets();
  }

  const unassigned = tickets.filter((t) => !t.assignedTo && t.status === 'OPEN');
  const assigned = tickets.filter((t) => t.assignedTo === user.id);
  const resolvedCount = tickets.filter((t) => t.status === 'RESOLVED' || t.status === 'CLOSED').length;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-meta">{user.companyName}</div>
          <h2>Support Queue</h2>
          <p className="page-subtitle">Claim incoming triage tickets, manage assigned work, or re-route to the queue.</p>
        </div>
      </div>

      {alert && <div className="alert-banner is-success">{alert}</div>}

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <div className="stat-card h-100">
            <div className="stat-label">Unassigned queue</div>
            <div className="stat-value is-accent">{unassigned.length}</div>
            <div className="stat-note">Ready to claim</div>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="stat-card h-100">
            <div className="stat-label">Assigned to me</div>
            <div className="stat-value">{assigned.length}</div>
            <div className="stat-note">Your active workload</div>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="stat-card h-100">
            <div className="stat-label">Resolved</div>
            <div className="stat-value">{resolvedCount}</div>
            <div className="stat-note">Total resolved</div>
          </div>
        </div>
      </div>

      <div className="card card-flush" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <div>
            <h3>Incoming triage queue</h3>
            <p className="card-subtitle">Open incidents awaiting technician ownership</p>
          </div>
          <span className="status-badge badge-open"><span className="status-dot" />Open queue</span>
        </div>

        <div className="table-responsive">
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Summary</th>
                <th>Category</th>
                <th>Priority</th>
                <th>Reporter</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {unassigned.length === 0 ? (
                <tr><td colSpan="6" className="table-empty">No unassigned open tickets in the queue.</td></tr>
              ) : (
                unassigned.map((t) => (
                  <tr key={t._id}>
                    <td><span className="code-chip">#{t.ticketNumber}</span></td>
                    <td>
                      <Link to={`/tickets/${t._id}`} style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                        {t.title}
                      </Link>
                    </td>
                    <td><span className="meta-tag">{t.category}</span></td>
                    <td><PriorityBadge priority={t.priority} /></td>
                    <td>{t.employeeName}</td>
                    <td className="text-right">
                      <div className="flex-end">
                        <button type="button" className="btn btn-primary btn-sm" onClick={() => handleAccept(t._id, t.ticketNumber)}>
                          Accept
                        </button>
                        <button type="button" className="btn btn-danger btn-sm" onClick={() => setRejectTarget(t)}>
                          Decline
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <div className="card card-flush">
        <div className="card-header">
          <div>
            <h3>My assigned incidents</h3>
            <p className="card-subtitle">Active tickets owned by you</p>
          </div>
          <span className="status-badge badge-inprogress"><span className="status-dot" />Active</span>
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
                <th>Reporter</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {assigned.length === 0 ? (
                <tr><td colSpan="7" className="table-empty">No incidents assigned to you yet.</td></tr>
              ) : (
                assigned.map((t) => (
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
                    <td>{t.employeeName}</td>
                    <td className="text-right">
                      <div className="flex-end">
                        <Link to={`/tickets/${t._id}`} className="btn btn-secondary btn-sm">Open thread</Link>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={() => setRejectTarget(t)}>
                          Re-route
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {rejectTarget && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-dialog">
            <div className="modal-header">
              <div>
                <h3>Re-route incident #{rejectTarget.ticketNumber}</h3>
                <p className="card-subtitle">{rejectTarget.title}</p>
              </div>
              <button type="button" className="modal-close" onClick={() => setRejectTarget(null)} aria-label="Close">
                <svg className="icon" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
              </button>
            </div>

            <form onSubmit={handleConfirmReject}>
              <div className="form-group">
                <label>Reason</label>
                <select className="form-control" value={reason} onChange={(e) => setReason(e.target.value)}>
                  <option value="Hardware specialty required - Re-routing to Tier-2 technician">Hardware specialty required - Re-routing to Tier-2 technician</option>
                  <option value="Network infrastructure access required">Network infrastructure access required</option>
                  <option value="Security clearance required">Security clearance required</option>
                  <option value="Technician workload at capacity">Technician workload at capacity</option>
                </select>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setRejectTarget(null)}>Cancel</button>
                <button type="submit" className="btn btn-danger">Confirm re-route</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
