import { useEffect, useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { getHomePath } from '../components/Layout';
import { PriorityBadge, StatusBadge } from '../components/StatusBadge';

export function TicketDetailsPage({ user }) {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [messageText, setMessageText] = useState('');
  const [statusValue, setStatusValue] = useState('OPEN');
  const [resolutionText, setResolutionText] = useState('');
  const [alert, setAlert] = useState('');
  const [busyAction, setBusyAction] = useState('');

  async function loadTicket() {
    setError('');
    try {
      const data = await api.getTicketById(id);
      setTicket(data);
      setStatusValue(data.status);
    } catch (err) {
      setError(err.message || 'Unable to load ticket details.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadTicket();
  }, [id]);

  async function handleSendMessage(e) {
    e.preventDefault();
    if (!messageText.trim()) return;
    setError('');
    setBusyAction('message');
    try {
      await api.addMessage(ticket._id, user.id, user.name, messageText.trim());
      setMessageText('');
      await loadTicket();
    } catch (err) {
      setError(err.message || 'Failed to send message.');
    } finally {
      setBusyAction('');
    }
  }

  async function handleUpdateStatus() {
    setError('');
    setBusyAction('status');
    try {
      await api.updateTicketStatus(ticket._id, statusValue, user.id);
      setAlert(`Status updated to ${statusValue.replace('_', ' ')}.`);
      await loadTicket();
    } catch (err) {
      setError(err.message || 'Failed to update status.');
    } finally {
      setBusyAction('');
    }
  }

  async function handleResolve(e) {
    e.preventDefault();
    setError('');
    setBusyAction('resolve');
    try {
      await api.resolveTicket(ticket._id, resolutionText.trim());
      setResolutionText('');
      setAlert('Incident marked as resolved.');
      await loadTicket();
    } catch (err) {
      setError(err.message || 'Failed to resolve ticket.');
    } finally {
      setBusyAction('');
    }
  }

  const timeline = useMemo(() => {
    if (!ticket) return [];
    const events = [
      {
        id: 'created',
        title: `Submitted by ${ticket.employeeName}`,
        detail: `Classified as ${ticket.category} (${ticket.priority} priority)`,
        time: ticket.createdAt,
        kind: 'normal'
      }
    ];

    if (ticket.assignedTo) {
      events.push({
        id: 'assigned',
        title: `Assigned to ${ticket.assignedName || 'IT Staff'}`,
        detail: 'Technician took ownership of the incident',
        time: ticket.updatedAt || ticket.createdAt,
        kind: 'normal'
      });
    }

    (ticket.messages || []).forEach((m, idx) => {
      if (m.isSystem) {
        events.push({
          id: m._id || `sys-${idx}`,
          title: 'Queue update',
          detail: m.message,
          time: m.createdAt,
          kind: 'system'
        });
      }
    });

    if (ticket.status === 'RESOLVED' || ticket.status === 'CLOSED' || ticket.resolution) {
      events.push({
        id: 'resolved',
        title: 'Incident resolved',
        detail: ticket.resolution || 'Marked as completed',
        time: ticket.updatedAt || ticket.createdAt,
        kind: 'resolved'
      });
    }

    return events;
  }, [ticket]);

  if (loading) {
    return (
      <div className="stack-md">
        <div className="skeleton skeleton-line" style={{ width: 140 }} />
        <div className="skeleton skeleton-line" style={{ height: 32, width: '60%' }} />
        <div className="card">
          <div className="skeleton skeleton-line" style={{ marginBottom: 12 }} />
          <div className="skeleton skeleton-line" style={{ width: '80%' }} />
        </div>
      </div>
    );
  }

  if (!ticket) {
    return (
      <div>
        <div style={{ marginBottom: 16 }}>
          <Link to={getHomePath(user.role)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
            <svg className="icon" viewBox="0 0 24 24"><polyline points="15 18 9 12 15 6" /></svg>
            Back to workspace
          </Link>
        </div>
        <div className="card">
          <div className="empty-state">
            <div className="empty-state-title">Incident not found</div>
            <div className="empty-state-desc">{error || 'This ticket may have been removed or is unavailable.'}</div>
          </div>
        </div>
      </div>
    );
  }

  const canManage = user.role === 'IT_STAFF' || user.role === 'ADMIN';
  const isResolved = ticket.status === 'RESOLVED' || ticket.status === 'CLOSED';
  const isInProgress = ticket.status === 'IN_PROGRESS';

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Link to={getHomePath(user.role)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
          <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Back to workspace
        </Link>
      </div>

      {alert && <div className="alert-banner is-success" role="status">{alert}</div>}
      {error && <div className="alert-banner is-error" role="alert">{error}</div>}

      <div className="page-header">
        <div>
          <h2>{ticket.title}</h2>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center', flexWrap: 'wrap' }}>
          <span className="code-chip">#{ticket.ticketNumber}</span>
          <PriorityBadge priority={ticket.priority} />
          <StatusBadge status={ticket.status} />
        </div>
      </div>

      <div className="lifecycle-stepper" aria-label="Ticket lifecycle">
        <div className={`lifecycle-step ${ticket.status === 'OPEN' ? 'is-active' : 'is-done'}`}>
          <span className="lifecycle-num">{ticket.status === 'OPEN' ? '1' : '✓'}</span>
          <div>
            <div className="lifecycle-title">1. Open</div>
            <div className="lifecycle-sub">Logged &amp; auto-triaged</div>
          </div>
        </div>
        <div className={`lifecycle-step ${isInProgress ? 'is-active' : (isResolved ? 'is-done' : '')}`}>
          <span className="lifecycle-num">{isResolved ? '✓' : '2'}</span>
          <div>
            <div className="lifecycle-title">2. In progress</div>
            <div className="lifecycle-sub">{ticket.assignedTo ? `Assigned to ${ticket.assignedName}` : 'Awaiting technician'}</div>
          </div>
        </div>
        <div className={`lifecycle-step ${isResolved ? 'is-done is-active' : ''}`}>
          <span className="lifecycle-num">{isResolved ? '✓' : '3'}</span>
          <div>
            <div className="lifecycle-title">3. Resolved</div>
            <div className="lifecycle-sub">{isResolved ? 'Fix documented' : 'Pending resolution'}</div>
          </div>
        </div>
      </div>

      <div className="row g-4 align-items-start">
        <div className="col-12 col-lg-8">
          <div className="stack-md">
            <div className="card">
              <div className="card-header" style={{ marginBottom: 12 }}>
                <h3>Problem description</h3>
              </div>
              <p style={{ color: 'var(--text-primary)', whiteSpace: 'pre-line' }}>{ticket.description}</p>
            </div>

            <div className="card" style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="card-header" style={{ marginBottom: 0 }}>
                <div>
                  <h3>Rule-based automated triage</h3>
                  <p className="card-subtitle">Keyword classifier output for category, priority, and initial fix steps</p>
                </div>
                <span className="meta-tag">{ticket.category}</span>
              </div>
              <div className="triage-output" style={{ minHeight: 'auto' }}>{ticket.suggestedSolution}</div>
            </div>

            {ticket.resolution && (
              <div className="card" style={{ borderLeft: '3px solid var(--border-strong)' }}>
                <h3 style={{ marginBottom: 8 }}>Final technical resolution</h3>
                <p style={{ color: 'var(--text-primary)', whiteSpace: 'pre-line' }}>{ticket.resolution}</p>
              </div>
            )}

            <div className="card">
              <div className="card-header" style={{ marginBottom: 16 }}>
                <div>
                  <h3>Support thread</h3>
                  <p className="card-subtitle">Direct conversation between reporter and assigned IT staff</p>
                </div>
              </div>

              <div className="chat-container">
                {(!ticket.messages || ticket.messages.length === 0) ? (
                  <div className="table-empty" style={{ padding: 24 }}>No messages yet. Start the conversation below.</div>
                ) : (
                  ticket.messages.map((m, idx) => {
                    if (m.isSystem) {
                      return <div key={m._id || idx} className="system-event">{m.message}</div>;
                    }
                    const isMe = m.senderId === user.id;
                    return (
                      <div key={m._id || idx} className={`chat-bubble ${isMe ? 'sent' : 'received'}`}>
                        <div className="chat-meta">
                          <strong style={{ color: 'var(--text-secondary)' }}>{m.senderName}</strong>
                          <span className="tabular">{new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                        </div>
                        <div>{m.message}</div>
                      </div>
                    );
                  })
                )}
              </div>

              <form onSubmit={handleSendMessage} className="chat-compose-form">
                <input
                  className="form-control"
                  value={messageText}
                  onChange={(e) => setMessageText(e.target.value)}
                  placeholder="Write a message..."
                  aria-label="Message text"
                  required
                />
                <button type="submit" className="btn btn-primary" disabled={busyAction === 'message'}>
                  {busyAction === 'message' ? 'Sending...' : 'Send message'}
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="col-12 col-lg-4">
          <div className="stack-md">
            <div className="card">
              <div className="card-header" style={{ marginBottom: 16 }}>
                <h3>Incident metadata</h3>
              </div>
              <div className="meta-list">
                <div className="meta-row"><span>Reporter</span><strong>{ticket.employeeName}</strong></div>
                <div className="meta-row"><span>Contact / desk</span><strong>{ticket.contactInfo || 'Not specified'}</strong></div>
                <div className="meta-row"><span>Assigned technician</span><strong>{ticket.assignedName || 'Unassigned'}</strong></div>
                <div className="meta-row"><span>Created</span><strong className="tabular">{new Date(ticket.createdAt).toLocaleString()}</strong></div>
              </div>
            </div>

            <div className="card">
              <div className="card-header" style={{ marginBottom: 16 }}>
                <h3>Activity timeline</h3>
              </div>
              <div className="timeline-list">
                {timeline.map((ev) => (
                  <div key={ev.id} className="timeline-item">
                    <span
                      className={`timeline-dot ${ev.kind === 'system' ? 'is-system' : (ev.kind === 'resolved' ? 'is-resolved' : '')}`}
                      aria-hidden="true"
                    />
                    <div>
                      <div style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{ev.title}</div>
                      <div style={{ fontSize: 12.5, color: 'var(--text-secondary)', marginTop: 2 }}>{ev.detail}</div>
                      {ev.time && (
                        <div className="timeline-time" style={{ marginTop: 3 }}>
                          {new Date(ev.time).toLocaleString()}
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {canManage && (
              <div className="card">
                <div className="card-header" style={{ marginBottom: 16 }}>
                  <h3>Update status</h3>
                </div>
                <div className="form-group">
                  <label htmlFor="ticket-status-select">Incident status</label>
                  <select
                    id="ticket-status-select"
                    className="form-control"
                    value={statusValue}
                    onChange={(e) => setStatusValue(e.target.value)}
                  >
                    <option value="OPEN">Open</option>
                    <option value="IN_PROGRESS">In progress</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </div>
                <button
                  type="button"
                  className="btn btn-secondary btn-block"
                  disabled={busyAction === 'status'}
                  onClick={handleUpdateStatus}
                >
                  {busyAction === 'status' ? 'Saving...' : 'Save status'}
                </button>
              </div>
            )}

            {canManage && !isResolved && (
              <div className="card">
                <div className="card-header" style={{ marginBottom: 12 }}>
                  <div>
                    <h3>Resolve ticket</h3>
                    <p className="card-subtitle">Document final technical fix</p>
                  </div>
                </div>
                <form onSubmit={handleResolve}>
                  <div className="form-group">
                    <textarea
                      className="form-control"
                      value={resolutionText}
                      onChange={(e) => setResolutionText(e.target.value)}
                      placeholder="Describe root cause and resolution steps"
                      aria-label="Resolution notes"
                      required
                    />
                  </div>
                  <button type="submit" className="btn btn-positive btn-block" disabled={busyAction === 'resolve'}>
                    {busyAction === 'resolve' ? 'Resolving...' : 'Resolve and close incident'}
                  </button>
                </form>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
