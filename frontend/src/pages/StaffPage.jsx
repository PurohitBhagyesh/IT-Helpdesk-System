import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { PriorityBadge, StatusBadge } from '../components/StatusBadge';
import { Modal } from '../components/Modal';

export function StaffPage({ user }) {
  const [tickets, setTickets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [alert, setAlert] = useState('');
  const [busyId, setBusyId] = useState('');
  const [rejectTarget, setRejectTarget] = useState(null);
  const [reason, setReason] = useState('Hardware specialty required - Re-routing to Tier-2 technician');

  const [search, setSearch] = useState('');
  const [priorityFilter, setPriorityFilter] = useState('ALL');

  async function loadTickets() {
    setError('');
    try {
      const all = await api.getTickets();
      setTickets(all);
    } catch (err) {
      setError(err.message || 'Unable to load support queue.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTickets();
  }, []);

  async function handleAccept(ticketId, ticketNumber) {
    setError('');
    setBusyId(ticketId);
    try {
      await api.updateTicketStatus(ticketId, 'IN_PROGRESS', user.id);
      setAlert(`Ticket #${ticketNumber} claimed and moved to In Progress.`);
      await loadTickets();
    } catch (err) {
      setError(err.message || 'Failed to claim ticket.');
    } finally {
      setBusyId('');
    }
  }

  async function handleConfirmReject(e) {
    e.preventDefault();
    if (!rejectTarget) return;
    setError('');
    setBusyId(rejectTarget._id);
    try {
      await api.rejectTicket(rejectTarget._id, user.id, reason);
      setAlert(`Ticket #${rejectTarget.ticketNumber} returned to the open queue.`);
      setRejectTarget(null);
      await loadTickets();
    } catch (err) {
      setError(err.message || 'Failed to re-route ticket.');
    } finally {
      setBusyId('');
    }
  }

  const unassignedAll = tickets.filter((t) => !t.assignedTo && t.status === 'OPEN');
  const assignedAll = tickets.filter((t) => t.assignedTo === user.id);
  const resolvedCount = tickets.filter((t) => t.status === 'RESOLVED' || t.status === 'CLOSED').length;

  function matchesFilter(t) {
    if (priorityFilter !== 'ALL' && t.priority !== priorityFilter) return false;
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      String(t.ticketNumber).includes(q) ||
      t.title.toLowerCase().includes(q) ||
      (t.category || '').toLowerCase().includes(q) ||
      (t.employeeName || '').toLowerCase().includes(q)
    );
  }

  const unassigned = useMemo(() => unassignedAll.filter(matchesFilter), [unassignedAll, search, priorityFilter]);
  const assigned = useMemo(() => assignedAll.filter(matchesFilter), [assignedAll, search, priorityFilter]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Support Queue</h2>
          <p className="page-subtitle">Claim incoming triage tickets, manage assigned work, or re-route to the queue.</p>
        </div>
      </div>

      {alert && <div className="alert-banner is-success" role="status">{alert}</div>}
      {error && <div className="alert-banner is-error" role="alert">{error}</div>}

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <div className="stat-card h-100">
            <div className="stat-label">Unassigned queue</div>
            <div className="stat-value">{loading ? '—' : unassignedAll.length}</div>
            <div className="stat-note">Ready to claim</div>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="stat-card h-100">
            <div className="stat-label">Assigned to me</div>
            <div className="stat-value">{loading ? '—' : assignedAll.length}</div>
            <div className="stat-note">Your active workload</div>
          </div>
        </div>
        <div className="col-12 col-md-4">
          <div className="stat-card h-100">
            <div className="stat-label">Resolved</div>
            <div className="stat-value">{loading ? '—' : resolvedCount}</div>
            <div className="stat-note">Organization total</div>
          </div>
        </div>
      </div>

      <div className="card card-flush" style={{ marginBottom: 24 }}>
        <div className="card-header">
          <div>
            <h3>Incoming triage queue</h3>
            <p className="card-subtitle">Open incidents awaiting technician ownership</p>
          </div>
          <span className="status-badge badge-open"><span className="status-dot" aria-hidden="true" />{unassignedAll.length} open</span>
        </div>

        <div className="filter-bar">
          <input
            type="search"
            className="form-control filter-search"
            placeholder="Search queues by #ID, summary, or reporter..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            aria-label="Search support queues"
          />
          <div className="filter-pills" role="group" aria-label="Filter by priority">
            {[
              { id: 'ALL', label: 'All priorities' },
              { id: 'HIGH', label: 'High' },
              { id: 'MEDIUM', label: 'Medium' },
              { id: 'LOW', label: 'Low' }
            ].map((f) => (
              <button
                key={f.id}
                type="button"
                className={`filter-pill ${priorityFilter === f.id ? 'active' : ''}`}
                onClick={() => setPriorityFilter(f.id)}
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
                <th>Reporter</th>
                <th className="text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [1, 2].map((n) => (
                  <tr key={n}><td colSpan="6"><div className="skeleton skeleton-line" /></td></tr>
                ))
              ) : unassigned.length === 0 ? (
                <tr>
                  <td colSpan="6">
                    <div className="empty-state">
                      <div className="empty-state-title">
                        {unassignedAll.length === 0 ? 'Queue is clear' : 'No matching unassigned tickets'}
                      </div>
                      <div className="empty-state-desc">
                        {unassignedAll.length === 0
                          ? 'All open incidents have been claimed by IT staff.'
                          : 'Try clearing your search or priority filter.'}
                      </div>
                    </div>
                  </td>
                </tr>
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
                        <button
                          type="button"
                          className="btn btn-primary btn-sm"
                          disabled={busyId === t._id}
                          onClick={() => handleAccept(t._id, t.ticketNumber)}
                        >
                          {busyId === t._id ? 'Claiming...' : 'Accept'}
                        </button>
                        <button
                          type="button"
                          className="btn btn-danger btn-sm"
                          disabled={busyId === t._id}
                          onClick={() => setRejectTarget(t)}
                        >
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
            <p className="card-subtitle">Active and completed tickets owned by you</p>
          </div>
          <span className="status-badge badge-inprogress"><span className="status-dot" aria-hidden="true" />{assignedAll.length} assigned</span>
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
              {loading ? (
                [1, 2].map((n) => (
                  <tr key={n}><td colSpan="7"><div className="skeleton skeleton-line" /></td></tr>
                ))
              ) : assigned.length === 0 ? (
                <tr>
                  <td colSpan="7">
                    <div className="empty-state">
                      <div className="empty-state-title">
                        {assignedAll.length === 0 ? 'No incidents assigned to you yet' : 'No matching assigned tickets'}
                      </div>
                      <div className="empty-state-desc">
                        {assignedAll.length === 0
                          ? 'Claim an open ticket from the incoming triage queue above to begin working on it.'
                          : 'Try adjusting your search or priority filter.'}
                      </div>
                    </div>
                  </td>
                </tr>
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
                        <button
                          type="button"
                          className="btn btn-ghost btn-sm"
                          disabled={busyId === t._id}
                          onClick={() => setRejectTarget(t)}
                        >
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
        <Modal
          title={`Re-route incident #${rejectTarget.ticketNumber}`}
          subtitle={rejectTarget.title}
          onClose={() => setRejectTarget(null)}
        >
          <form onSubmit={handleConfirmReject}>
            <div className="form-group">
              <label htmlFor="reroute-reason">Reason</label>
              <select
                id="reroute-reason"
                className="form-control"
                value={reason}
                onChange={(e) => setReason(e.target.value)}
              >
                <option value="Hardware specialty required - Re-routing to Tier-2 technician">Hardware specialty required - Re-routing to Tier-2 technician</option>
                <option value="Network infrastructure access required">Network infrastructure access required</option>
                <option value="Security clearance required">Security clearance required</option>
                <option value="Technician workload at capacity">Technician workload at capacity</option>
              </select>
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setRejectTarget(null)}>Cancel</button>
              <button type="submit" className="btn btn-danger" disabled={busyId === rejectTarget._id}>
                {busyId === rejectTarget._id ? 'Re-routing...' : 'Confirm re-route'}
              </button>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
