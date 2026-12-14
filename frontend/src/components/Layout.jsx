import { useState } from 'react';
import { Link, Outlet, useNavigate } from 'react-router-dom';
import { api } from '../api';

export function getHomePath(role) {
  if (role === 'ADMIN') return '/admin';
  if (role === 'IT_STAFF') return '/staff';
  return '/employee';
}

export function Layout({ user, onLogout }) {
  const navigate = useNavigate();
  const [contactOpen, setContactOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [empCode, setEmpCode] = useState(user?.employeeIdCode || '');
  const [feedback, setFeedback] = useState('');

  async function handleSendEnquiry(e) {
    e.preventDefault();
    await api.createEnquiry({
      senderId: user.id,
      senderName: user.name,
      senderEmail: user.email,
      senderRole: user.role,
      employeeIdCode: empCode || user.employeeIdCode || 'ID',
      subject,
      message
    });
    setFeedback('Message sent to administrator.');
    setTimeout(() => {
      setFeedback('');
      setSubject('');
      setMessage('');
      setContactOpen(false);
    }, 1000);
  }

  return (
    <div>
      {/* Master Page Top Navigation */}
      <nav className="navbar">
        <div className="navbar-inner">
          <Link to={getHomePath(user.role)} className="brand">
            <div className="brand-mark" aria-hidden="true">
              <svg className="icon" viewBox="0 0 24 24">
                <path d="M12 2L2 7l10 5 10-5-10-5z" />
                <path d="M2 17l10 5 10-5" />
                <path d="M2 12l10 5 10-5" />
              </svg>
            </div>
            <span>{user.companyName || 'Helpdesk'}</span>
          </Link>

          <div className="nav-actions">
            {user.role !== 'ADMIN' && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setEmpCode(user.employeeIdCode || '');
                  setContactOpen(true);
                }}
              >
                <svg className="icon" viewBox="0 0 24 24">
                  <path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z" />
                  <polyline points="22,6 12,13 2,6" />
                </svg>
                Contact admin
              </button>
            )}

            <div className="user-pill">
              <div className="user-avatar">{(user.name || 'U').charAt(0).toUpperCase()}</div>
              <span>{user.name}</span>
              <span className="user-code">{user.employeeIdCode || user.role}</span>
            </div>

            <button
              type="button"
              className="btn btn-ghost btn-sm"
              onClick={() => {
                onLogout();
                navigate('/');
              }}
            >
              Sign out
            </button>
          </div>
        </div>
      </nav>

      {/* Child Route View (Bootstrap Responsive Container) */}
      <main className="container-xl app-shell px-4">
        <Outlet />
      </main>

      {/* Shared Contact Admin Modal */}
      {contactOpen && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-dialog">
            <div className="modal-header">
              <div>
                <h3>Contact administrator</h3>
                <p className="card-subtitle">Send an enquiry to the administrator mailbox</p>
              </div>
              <button type="button" className="modal-close" onClick={() => setContactOpen(false)} aria-label="Close">
                <svg className="icon" viewBox="0 0 24 24">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            <form onSubmit={handleSendEnquiry}>
              <div className="form-group">
                <label>Sender</label>
                <input className="form-control" value={`${user.name} (${user.email})`} readOnly />
              </div>
              <div className="form-group">
                <label>ID code</label>
                <input
                  className="form-control mono"
                  value={empCode}
                  onChange={(e) => setEmpCode(e.target.value)}
                  placeholder="EMP-101"
                  required
                />
              </div>
              <div className="form-group">
                <label>Subject</label>
                <input
                  className="form-control"
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  placeholder="Hardware request or escalation"
                  required
                />
              </div>
              <div className="form-group">
                <label>Message</label>
                <textarea
                  className="form-control"
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Provide details for the administrator"
                  required
                />
              </div>

              {feedback && <div className="alert-banner is-success">{feedback}</div>}

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setContactOpen(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary">
                  Send enquiry
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
