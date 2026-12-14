import { useEffect, useRef, useState } from 'react';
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
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [contactOpen, setContactOpen] = useState(false);
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [empCode, setEmpCode] = useState(user?.employeeIdCode || '');
  const [feedback, setFeedback] = useState('');
  const [enquiryError, setEnquiryError] = useState('');
  const [sending, setSending] = useState(false);
  const [myEnquiries, setMyEnquiries] = useState([]);
  const accountMenuRef = useRef(null);
  const accountMenuButtonRef = useRef(null);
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

  useEffect(() => {
    if (!accountMenuOpen) return undefined;

    function handlePointerDown(event) {
      if (!accountMenuRef.current?.contains(event.target)) {
        setAccountMenuOpen(false);
      }
    }

    function handleKeyDown(event) {
      if (event.key === 'Escape') {
        setAccountMenuOpen(false);
        accountMenuButtonRef.current?.focus();
      }
    }

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [accountMenuOpen]);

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
            <div className="account-menu-wrap" ref={accountMenuRef}>
              <button
                ref={accountMenuButtonRef}
                type="button"
                className="account-menu-toggle"
                aria-label={accountMenuOpen ? 'Close account menu' : 'Open account menu'}
                aria-expanded={accountMenuOpen}
                aria-controls="account-menu"
                onClick={() => setAccountMenuOpen((open) => !open)}
              >
                <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
                  <path d="M4 6h16M4 12h16M4 18h16" />
                </svg>
              </button>

              <div id="account-menu" className="account-menu" hidden={!accountMenuOpen}>
                <div className="account-menu-heading">
                  <strong>{user.name}</strong>
                  <span>
                    {user.role === 'ADMIN' ? 'Administrator' : (user.role === 'IT_STAFF' ? 'IT Technician' : 'Employee')}
                    {' · '}
                    {user.employeeIdCode || user.role}
                  </span>
                </div>
                {user.role !== 'ADMIN' && (
                  <button
                    type="button"
                    className="account-menu-item"
                    onClick={() => {
                      setAccountMenuOpen(false);
                      setEmpCode(user.employeeIdCode || '');
                      setEnquiryError('');
                      setFeedback('');
                      setContactOpen(true);
                    }}
                  >
                    Contact administrator
                  </button>
                )}
                <button
                  type="button"
                  className="account-menu-item"
                  onClick={() => {
                    setAccountMenuOpen(false);
                    onLogout();
                    navigate('/');
                  }}
                >
                  Sign out
                </button>
              </div>
            </div>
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
        </Modal>
      )}
    </div>
  );
}
