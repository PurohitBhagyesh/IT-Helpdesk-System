import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { api } from '../api';
import { getHomePath } from '../components/Layout';
import { PriorityBadge, StatusBadge } from '../components/StatusBadge';

export function TicketDetailsPage({ user }) {
  const { id } = useParams();
  const [ticket, setTicket] = useState(null);
  const [messageText, setMessageText] = useState('');
  const [statusValue, setStatusValue] = useState('OPEN');
  const [resolutionText, setResolutionText] = useState('');
  const [alert, setAlert] = useState('');

  async function loadTicket() {
    const data = await api.getTicketById(id);
    setTicket(data);
    setStatusValue(data.status);
  }

  useEffect(() => {
    loadTicket();
  }, [id]);

  async function handleSendMessage(e) {
    e.preventDefault();
    if (!messageText.trim()) return;
    await api.addMessage(ticket._id, user.id, user.name, messageText);
    setMessageText('');
    await loadTicket();
  }

  async function handleUpdateStatus() {
    await api.updateTicketStatus(ticket._id, statusValue, user.id);
    setAlert(`Status updated to ${statusValue.replace('_', ' ')}.`);
    await loadTicket();
  }

  async function handleResolve(e) {
    e.preventDefault();
    await api.resolveTicket(ticket._id, resolutionText);
    setResolutionText('');
    setAlert('Incident marked as resolved.');
    await loadTicket();
  }

  if (!ticket) {
    return <p style={{ color: 'var(--text-muted)' }}>Loading incident...</p>;
  }

  const canManage = user.role === 'IT_STAFF' || user.role === 'ADMIN';

  return (
    <div>
      <div style={{ marginBottom: 16 }}>
        <Link to={getHomePath(user.role)} style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 13 }}>
          <svg className="icon" viewBox="0 0 24 24">
            <polyline points="15 18 9 12 15 6" />
          </svg>
          Back to workspace
        </Link>
      </div>

      {alert && <div className="alert-banner is-success">{alert}</div>}

      <div className="page-header">
        <div>
          <div className="page-meta">
            <span>Incident</span>
            <span className="code-chip">#{ticket.ticketNumber}</span>
          </div>
          <h2>{ticket.title}</h2>
        </div>
        <div style={{ display: 'flex', gap: 8 }}>
          <PriorityBadge priority={ticket.priority} />
          <StatusBadge status={ticket.status} />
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
                <h3>Automated triage analysis</h3>
                <p className="card-subtitle">Automated category and initial troubleshooting steps</p>
              </div>
              <span className="meta-tag">{ticket.category}</span>
            </div>
            <div className="triage-output" style={{ minHeight: 'auto' }}>{ticket.suggestedSolution}</div>
          </div>

          {ticket.resolution && (
            <div className="card" style={{ borderLeft: '3px solid var(--status-positive)' }}>
              <h3 style={{ color: 'var(--status-positive)', marginBottom: 8 }}>Final technical resolution</h3>
              <p style={{ color: 'var(--text-primary)', whiteSpace: 'pre-line' }}>{ticket.resolution}</p>
            </div>
          )}

          <div className="card">
            <div className="card-header" style={{ marginBottom: 16 }}>
              <div>
                <h3>Support thread</h3>
                <p className="card-subtitle">Messages stored in MongoDB ticket document</p>
              </div>
            </div>

            <div className="chat-container">
              {(!ticket.messages || ticket.messages.length === 0) ? (
                <div className="table-empty" style={{ padding: 24 }}>No messages yet.</div>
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

            <form onSubmit={handleSendMessage} style={{ display: 'flex', gap: 8 }}>
              <input
                className="form-control"
                value={messageText}
                onChange={(e) => setMessageText(e.target.value)}
                placeholder="Write a message"
                required
              />
              <button type="submit" className="btn btn-primary">Send message</button>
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

          {canManage && (
            <div className="card">
              <div className="card-header" style={{ marginBottom: 16 }}>
                <h3>Update status</h3>
              </div>
              <div className="form-group">
                <label>Incident status</label>
                <select className="form-control" value={statusValue} onChange={(e) => setStatusValue(e.target.value)}>
                  <option value="OPEN">Open</option>
                  <option value="IN_PROGRESS">In progress</option>
                  <option value="RESOLVED">Resolved</option>
                  <option value="CLOSED">Closed</option>
                </select>
              </div>
              <button type="button" className="btn btn-secondary btn-block" onClick={handleUpdateStatus}>
                Save status
              </button>
            </div>
          )}

          {canManage && ticket.status !== 'RESOLVED' && ticket.status !== 'CLOSED' && (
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
                    required
                  />
                </div>
                <button type="submit" className="btn btn-positive btn-block">
                  Resolve and close incident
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
