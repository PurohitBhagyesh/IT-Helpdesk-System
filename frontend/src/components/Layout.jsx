import { useEffect, useState } from 'react';
import { Link, Outlet, useLocation, useNavigate } from 'react-router-dom';
import { api } from '../api';
import { BrandLogo } from './BrandLogo';
import { Modal } from './Modal';

export function getHomePath(role) {
  if (role === 'ADMIN') return '/admin';
  if (role === 'IT_STAFF') return '/staff';
  return '/employee';
}

export function Layout({ user, onLogout }) {
  const navigate = useNavigate();
  const location = useLocation();
  const [contactOpen, setContactOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [empCode, setEmpCode] = useState(user?.employeeIdCode || '');
  const [feedback, setFeedback] = useState('');
  const [enquiryError, setEnquiryError] = useState('');
  const [sending, setSending] = useState(false);
  const [myEnquiries, setMyEnquiries] = useState([]);
  const [dismissedIds, setDismissedIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('dismissed_marked_enquiries') || '[]');
    } catch {
      return [];
    }
  });

  async function loadMyEnquiries() {
    if (!user || user.role === 'ADMIN') return;
    try {
      const all = await api.getEnquiries();
      const mine = (all || []).filter(
        (item) =>
          item.senderId === user.id ||
          (item.senderEmail && user.email && item.senderEmail.toLowerCase() === user.email.toLowerCase())
      );
      setMyEnquiries(mine);
    } catch {
      // Ignore silent background check errors
    }
  }

  useEffect(() => {
    loadMyEnquiries();
  }, [user?.id, location.pathname, contactOpen]);

  function dismissNotification(id) {
    const next = [...dismissedIds, id];
    setDismissedIds(next);
    localStorage.setItem('dismissed_marked_enquiries', JSON.stringify(next));
  }

  const markedNotifications = myEnquiries.filter(
    (e) => (e.status === 'MARKED' || e.status === 'RESOLVED') && !dismissedIds.includes(e._id)
  );

  async function handleSendEnquiry(e) {
    e.preventDefault();
    setEnquiryError('');
    setFeedback('');
    if (!subject.trim() || !message.trim()) {
      setEnquiryError('Subject and message are required.');
      return;
    }
    setSending(true);
    try {
      await api.createEnquiry({
        senderId: user.id,
        senderName: user.name,
        senderEmail: user.email,
        senderRole: user.role,
        employeeIdCode: empCode || user.employeeIdCode || 'ID',
        subject: subject.trim(),
        message: message.trim()
      });
      setFeedback('Message sent to administrator.');
      await loadMyEnquiries();
      setTimeout(() => {
        setFeedback('');
        setSubject('');
        setMessage('');
        setContactOpen(false);
      }, 900);
    } catch (err) {
      setEnquiryError(err.message || 'Failed to send enquiry. Please try again.');
    } finally {
      setSending(false);
    }
  }

  return (
    <div>
      <nav className="navbar">
        <div className="navbar-inner">
          <Link to={getHomePath(user.role)} className="brand">
            <BrandLogo subtitle={user.companyName} />
          </Link>

          <div className="nav-actions">
            {user.role !== 'ADMIN' && (
              <button
                type="button"
                className="btn btn-secondary btn-sm"
                onClick={() => {
                  setEmpCode(user.employeeIdCode || '');
                  setEnquiryError('');
                  setFeedback('');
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

      <main className="app-shell">
        {markedNotifications.map((n) => (
          <div
            key={n._id}
            className="alert-banner is-success"
            role="status"
            style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}
          >
            <span>
              Your message <strong>&ldquo;{n.subject}&rdquo;</strong> was marked by the administrator.
            </span>
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => dismissNotification(n._id)}
            >
              Dismiss
            </button>
          </div>
        ))}
        <div className="page-enter" key={location.pathname}>
          <Outlet />
        </div>
      </main>

      {contactOpen && (
        <Modal
          title="Contact administrator"
          subtitle="Send an enquiry to the administrator mailbox"
          onClose={() => setContactOpen(false)}
        >
          <form onSubmit={handleSendEnquiry}>
            <div className="form-group">
              <label>Sender</label>
              <input className="form-control" value={`${user.name} (${user.email})`} readOnly />
            </div>
            <div className="form-group">
              <label htmlFor="enquiry-code">ID code<span className="req-star">*</span></label>
              <input
                id="enquiry-code"
                className="form-control mono"
                value={empCode}
                onChange={(e) => setEmpCode(e.target.value)}
                placeholder="EMP-101"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="enquiry-subject">Subject<span className="req-star">*</span></label>
              <input
                id="enquiry-subject"
                className="form-control"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Subject"
                required
              />
            </div>
            <div className="form-group">
              <label htmlFor="enquiry-message">Message<span className="req-star">*</span></label>
              <textarea
                id="enquiry-message"
                className="form-control"
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Message"
                required
              />
            </div>

            {feedback && <div className="alert-banner is-success" role="status">{feedback}</div>}
            {enquiryError && <div className="alert-banner is-error" role="alert">{enquiryError}</div>}

            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setContactOpen(false)}>
                Cancel
              </button>
              <button type="submit" className="btn btn-primary" disabled={sending}>
                {sending ? 'Sending...' : 'Send enquiry'}
              </button>
            </div>
          </form>

          {myEnquiries.length > 0 && (
            <div style={{ marginTop: 20, paddingTop: 16, borderTop: '1px solid var(--border-hairline)' }}>
              <div style={{ fontSize: 12.5, fontWeight: 600, color: 'var(--text-secondary)', marginBottom: 10 }}>
                Your sent messages
              </div>
              <div className="meta-list">
                {myEnquiries.slice(0, 5).map((item) => {
                  const isMarked = item.status === 'MARKED' || item.status === 'RESOLVED';
                  return (
                    <div key={item._id} className="meta-row">
                      <span style={{ color: 'var(--text-primary)' }}>{item.subject}</span>
                      <span className={`status-badge ${isMarked ? 'badge-resolved' : 'badge-inprogress'}`}>
                        {isMarked ? 'Marked' : 'Pending'}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}
