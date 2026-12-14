import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { getHomePath } from '../components/Layout';

export function LoginPage({ onLogin }) {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.login(email, password);
      onLogin(res.user);
      navigate(getHomePath(res.user.role));
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  }

  function fillDemo(demoEmail, demoPass) {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  }

  return (
    <div className="auth-split">
      <div className="auth-left">
        <div className="brand">
          <div className="brand-mark" aria-hidden="true">
            <svg className="icon" viewBox="0 0 24 24">
              <path d="M12 2L2 7l10 5 10-5-10-5z" />
              <path d="M2 17l10 5 10-5" />
              <path d="M2 12l10 5 10-5" />
            </svg>
          </div>
          <span>Helpdesk</span>
        </div>

        <div>
          <div style={{ maxWidth: 560 }}>
            <h1 style={{ marginBottom: 16 }}>IT incident intake and rule-based triage for internal teams</h1>
            <p style={{ fontSize: 16, lineHeight: 1.6 }}>
              MERN Stack edition built with MongoDB, Express.js, React.js, and Node.js. Employees submit technical faults, automated rules classify category and priority, and technicians resolve tickets in a shared thread.
            </p>
          </div>

          <div className="preview-window" aria-label="Sample triage queue">
            <div className="preview-bar">
              <span>Triage Queue</span>
              <span className="mono">MongoDB collection</span>
            </div>
            <div>
              <div className="preview-row">
                <span className="code-chip">#101</span>
                <span>Wi-Fi disconnects in Conference Room B</span>
                <span className="meta-tag">NETWORK</span>
                <span className="status-badge badge-open"><span className="status-dot" />Open</span>
              </div>
              <div className="preview-row">
                <span className="code-chip">#102</span>
                <span>Laptop screen remains black on startup</span>
                <span className="meta-tag">HARDWARE</span>
                <span className="status-badge badge-inprogress"><span className="status-dot" />In progress</span>
              </div>
              <div className="preview-row">
                <span className="code-chip">#103</span>
                <span>Forgot company intranet password</span>
                <span className="meta-tag">ACCESS</span>
                <span className="status-badge badge-resolved"><span className="status-dot" />Resolved</span>
              </div>
            </div>
          </div>
        </div>

        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          GTU DI05000011 Skill-Based Training Mini Project — MERN Stack
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-card">
          <div style={{ marginBottom: 20 }}>
            <h2 style={{ fontSize: 20, marginBottom: 4 }}>Sign in</h2>
            <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
              Enter your corporate credentials or select a seeded demo account
            </p>
          </div>

          {error && <div className="alert-banner is-error">{error}</div>}

          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label htmlFor="login-email">Corporate email</label>
              <input
                id="login-email"
                type="email"
                className="form-control"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="name@company.com"
                required
              />
            </div>

            <div className="form-group">
              <label htmlFor="login-password">Password</label>
              <input
                id="login-password"
                type="password"
                className="form-control"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter password"
                required
              />
            </div>

            <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
            </button>
          </form>

          <div className="demo-section">
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Demo accounts</div>
            <div className="demo-chips">
              <button type="button" className="demo-chip" onClick={() => fillDemo('john.doe@company.com', 'employee123')}>
                John Doe (Employee)
              </button>
              <button type="button" className="demo-chip" onClick={() => fillDemo('alex.staff@helpdesk.com', 'staff123')}>
                Alex Support (IT Staff)
              </button>
              <button type="button" className="demo-chip" onClick={() => fillDemo('admin@helpdesk.com', 'admin123')}>
                Administrator
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
