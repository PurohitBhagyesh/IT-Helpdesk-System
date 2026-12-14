import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { api } from '../api';
import { BrandLogo } from '../components/BrandLogo';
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

  const [portal, setPortal] = useState('employees');
  const [enrollingCompany, setEnrollingCompany] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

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
          <BrandLogo size="lg" />
        </div>

        <div className="auth-left-body">
          <div style={{ maxWidth: 560 }}>
            <h1 className="auth-hero-title">Reliable IT support and incident management</h1>
            <p className="auth-hero-subtitle">
              Log technical problems in seconds, connect with IT technicians, and track every resolution from open to closed.
            </p>
          </div>

          <div className="auth-summary-list">
            <div className="auth-summary-row">
              <strong>Ticket intake</strong>
              <span>Submit hardware, software, network, and access requests in seconds</span>
            </div>
            <div className="auth-summary-row">
              <strong>Technician workflow</strong>
              <span>Claim open issues, message reporters directly, and log resolved fixes</span>
            </div>
            <div className="auth-summary-row">
              <strong>Operations analytics</strong>
              <span>Track incident volume, category share, and priority distribution live</span>
            </div>
            <div className="auth-summary-row">
              <strong>Team administration</strong>
              <span>Enroll organizations, manage user accounts, and resolve admin enquiries</span>
            </div>
          </div>
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-mobile-brand">
          <div className="brand">
            <BrandLogo size="lg" />
          </div>
        </div>
        <div className="auth-card">
          <div className="segmented segmented-full" role="tablist" aria-label="Portal role">
            <button
              type="button"
              className={`segmented-tab ${portal === 'employees' ? 'active' : ''}`}
              onClick={() => switchPortal('employees')}
            >
              Employees
            </button>
            <button
              type="button"
              className={`segmented-tab ${portal === 'admin' ? 'active' : ''}`}
              onClick={() => switchPortal('admin')}
            >
              Admin
            </button>
          </div>

          {error && <div className="alert-banner is-error">{error}</div>}

          {!showEnrollForm ? (
            <div className="auth-panel-enter" key={`${portal}-signin`}>
              <div style={{ marginBottom: 20 }}>
                <h2 style={{ fontSize: 20, marginBottom: 4 }}>
                  {portal === 'admin' ? 'Admin sign in' : 'Employees sign in'}
                </h2>
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  {portal === 'admin'
                    ? 'Access analytics, user provisioning, and the enquiry mailbox'
                    : 'Sign in with your employee or IT technician account'}
                </p>
              </div>

              <form onSubmit={handleSignIn}>
                <div className="form-group">
                  <label htmlFor="login-email">Corporate email<span className="req-star">*</span></label>
                  <input
                    id="login-email"
                    type="email"
                    className="form-control"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="login-password">Password<span className="req-star">*</span></label>
                  <input
                    id="login-password"
                    type="password"
                    className="form-control"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                  {loading ? 'Signing in...' : (portal === 'admin' ? 'Sign in to admin dashboard' : 'Sign in')}
                </button>
              </form>

              {portal === 'admin' && (
                <>
                  <div className="auth-or-divider">
                    <span>or</span>
                  </div>
                  <button
                    type="button"
                    className="btn btn-secondary btn-block"
                    onClick={openEnrollCompany}
                  >
                    Enroll your company
                  </button>
                </>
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
            <div className="auth-panel-enter" key="admin-enroll">
              <div style={{ marginBottom: 20 }}>
                <h2 style={{ fontSize: 20, marginBottom: 4 }}>Enroll your company</h2>
                <p style={{ fontSize: 13, color: 'var(--text-muted)' }}>
                  Register your organization and admin account
                </p>
              </div>

              <form onSubmit={handleEnrollSubmit}>
                <div className="form-group">
                  <label htmlFor="reg-username">Username<span className="req-star">*</span></label>
                  <input
                    id="reg-username"
                    type="text"
                    className="form-control"
                    value={regUsername}
                    onChange={(e) => setRegUsername(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="reg-company">Organization name<span className="req-star">*</span></label>
                  <input
                    id="reg-company"
                    type="text"
                    className="form-control"
                    value={regCompany}
                    onChange={(e) => setRegCompany(e.target.value)}
                    required
                  />
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label htmlFor="reg-email">Corporate email<span className="req-star">*</span></label>
                    <input
                      id="reg-email"
                      type="email"
                      className="form-control"
                      value={regEmail}
                      onChange={(e) => setRegEmail(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label htmlFor="reg-dept">Department<span className="req-star">*</span></label>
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
                  <label htmlFor="reg-password">Password<span className="req-star">*</span></label>
                  <input
                    id="reg-password"
                    type="password"
                    className="form-control"
                    minLength={8}
                    value={regPassword}
                    onChange={(e) => setRegPassword(e.target.value)}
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
