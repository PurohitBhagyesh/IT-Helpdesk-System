import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { getHomePath } from '../components/Layout';

const DEPARTMENTS = [
  'IT Operations',
  'Engineering',
  'Network & Infrastructure',
  'Security & Compliance',
  'Finance & Operations',
  'Human Resources'
];

export function LoginPage({ onLogin }) {
  const navigate = useNavigate();

  // Top portal mode: 'workforce' (Employee / IT Staff) or 'admin'
  const [portal, setPortal] = useState('workforce');
  // Toggle on Administrator tab: false = Admin sign in, true = Enroll your company
  const [enrollingCompany, setEnrollingCompany] = useState(false);

  // Sign-in fields
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  // Enroll company (Admin registration) fields
  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regDept, setRegDept] = useState('IT Operations');
  const [regCompany, setRegCompany] = useState('');

  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  function switchPortal(nextPortal) {
    setPortal(nextPortal);
    setEnrollingCompany(false);
    setEmail('');
    setPassword('');
    setError('');
  }

  function openEnrollCompany() {
    setEnrollingCompany(true);
    setError('');
  }

  function backToAdminSignIn() {
    setEnrollingCompany(false);
    setError('');
  }

  function fillDemo(demoEmail, demoPass) {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  }

  function validateStrongPassword(pw) {
    if (pw.length < 8) {
      return 'Password must be at least 8 characters long.';
    }
    if (!/[A-Z]/.test(pw)) {
      return 'Password must include at least 1 uppercase letter.';
    }
    if (!/[a-z]/.test(pw)) {
      return 'Password must include at least 1 lowercase letter.';
    }
    return '';
  }

  async function handleSignIn(e) {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const res = await api.login(email, password);
      if (portal === 'admin' && res.user.role !== 'ADMIN') {
        setError('Access restricted to verified administrators.');
        setLoading(false);
        return;
      }
      onLogin(res.user);
      navigate(getHomePath(res.user.role));
    } catch (err) {
      setError(err.message || 'Invalid email or password.');
    } finally {
      setLoading(false);
    }
  }

  async function handleEnrollSubmit(e) {
    e.preventDefault();
    setError('');

    const pwError = validateStrongPassword(regPassword);
    if (pwError) {
      setError(pwError);
      return;
    }

    setLoading(true);
    try {
      const res = await api.register({
        name: regUsername,
        email: regEmail,
        password: regPassword,
        role: 'ADMIN',
        department: regDept,
        companyName: regCompany
      });
      onLogin(res.user);
      navigate(getHomePath(res.user.role));
    } catch (err) {
      setError(err.message || 'Company enrollment failed.');
    } finally {
      setLoading(false);
    }
  }

  const showEnrollForm = portal === 'admin' && enrollingCompany;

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
          {/* Primary Portal Switcher: Workforce vs Administrator */}
          <div className="segmented segmented-full" role="tablist" aria-label="Portal role">
            <button
              type="button"
              className={`segmented-tab ${portal === 'workforce' ? 'active' : ''}`}
              onClick={() => switchPortal('workforce')}
            >
              Workforce
            </button>
            <button
              type="button"
              className={`segmented-tab ${portal === 'admin' ? 'active' : ''}`}
              onClick={() => switchPortal('admin')}
            >
              Administrator
            </button>
          </div>

          {error && <div className="alert-banner is-error">{error}</div>}

          {!showEnrollForm ? (
            <div>
              <div style={{ marginBottom: 20 }}>
                <h2 style={{ fontSize: 20, marginBottom: 4 }}>
                  {portal === 'admin' ? 'Administrator sign in' : 'Workforce sign in'}
                </h2>
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  {portal === 'admin'
                    ? 'Access analytics, user provisioning, and the enquiry mailbox'
                    : 'Sign in with your employee or IT technician account'}
                </p>
              </div>

              <form onSubmit={handleSignIn}>
                <div className="form-group">
                  <label htmlFor="login-email">Corporate email</label>
                  <input
                    id="login-email"
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder={portal === 'admin' ? 'admin@helpdesk.com' : 'name@company.com'}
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
                  {loading ? 'Signing in...' : (portal === 'admin' ? 'Sign in to admin console' : 'Sign in')}
                </button>
              </form>

              {portal === 'admin' && (
                <div style={{ marginTop: 12 }}>
                  <button
                    type="button"
                    className="btn btn-secondary btn-block"
                    onClick={openEnrollCompany}
                  >
                    Enroll your company
                  </button>
                </div>
              )}

              <div className="demo-section">
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Demo accounts</div>
                <div className="demo-chips">
                  {portal === 'admin' ? (
                    <button type="button" className="demo-chip" onClick={() => fillDemo('admin@helpdesk.com', 'admin123')}>
                      System Admin (admin@helpdesk.com)
                    </button>
                  ) : (
                    <>
                      <button type="button" className="demo-chip" onClick={() => fillDemo('john.doe@company.com', 'employee123')}>
                        John Doe (Employee)
                      </button>
                      <button type="button" className="demo-chip" onClick={() => fillDemo('alex.staff@helpdesk.com', 'staff123')}>
                        Alex Support (IT Staff)
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          ) : (
            <div>
              <div style={{ marginBottom: 20 }}>
                <h2 style={{ fontSize: 20, marginBottom: 4 }}>Enroll your company</h2>
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  Register your organization and administrator account
                </p>
              </div>

              <form onSubmit={handleEnrollSubmit}>
                <div className="form-group">
                  <label htmlFor="reg-username">Username</label>
                  <input
                    id="reg-username"
                    type="text"
                    className="form-control"
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    placeholder="bhagyesh.admin"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="reg-company">Organization name</label>
                  <input
                    id="reg-company"
                    type="text"
                    className="form-control"
                    value={regCompany}
                    onChange={(e) => setRegCompany(e.target.value)}
                    placeholder="Acme Global Technologies"
                    required
                  />
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label htmlFor="reg-email">Corporate email</label>
                    <input
                      id="reg-email"
                      type="email"
                      className="form-control"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      placeholder="admin@company.com"
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="reg-dept">Department</label>
                    <select
                      id="reg-dept"
                      className="form-control"
                      value={regDept}
                      onChange={(e) => setRegDept(e.target.value)}
                      required
                    >
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="reg-password">Password</label>
                  <input
                    id="reg-password"
                    type="password"
                    className="form-control"
                    minLength={8}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
                    placeholder="Min 8 chars, 1 uppercase, 1 lowercase"
                    required
                  />
                  <span style={{ display: 'block', marginTop: 6, fontSize: 12, color: 'var(--text-muted)' }}>
                    Minimum 8 characters with at least 1 uppercase and 1 lowercase letter
                  </span>
                </div>

                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                    {loading ? 'Enrolling company...' : 'Enroll company'}
                  </button>
                  <button type="button" className="btn btn-ghost btn-block" onClick={backToAdminSignIn}>
                    Back to admin sign in
                  </button>
                </div>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
