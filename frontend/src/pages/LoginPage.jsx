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
          <BrandLogo />
        </div>

        <div>
          <div style={{ maxWidth: 500 }}>
            <h1 style={{ marginBottom: 14 }}>Internal IT support and incident tracking</h1>
            <p style={{ fontSize: 15, lineHeight: 1.6 }}>
              Report technical issues, route incidents to IT technicians, and track resolution progress in one place.
            </p>
          </div>

          <div className="auth-features">
            <div className="auth-feature-item">
              <svg className="icon" viewBox="0 0 24 24">
                <polyline points="22 12 18 12 15 21 9 3 6 12 2 12" />
              </svg>
              <div>
                <div className="auth-feature-title">Automated incident triage</div>
                <div className="auth-feature-desc">
                  Classifies network, hardware, software, and access issues with initial troubleshooting steps.
                </div>
              </div>
            </div>

            <div className="auth-feature-item">
              <svg className="icon" viewBox="0 0 24 24">
                <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
              </svg>
              <div>
                <div className="auth-feature-title">Support queue and thread</div>
                <div className="auth-feature-desc">
                  Technicians accept or re-route tickets, collaborate directly, and record final resolution notes.
                </div>
              </div>
            </div>

            <div className="auth-feature-item">
              <svg className="icon" viewBox="0 0 24 24">
                <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z" />
              </svg>
              <div>
                <div className="auth-feature-title">Role-based administration</div>
                <div className="auth-feature-desc">
                  Organizations enroll admins to provision employees, manage technicians, and review analytics.
                </div>
              </div>
            </div>
          </div>
        </div>

        <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
          IT Helpdesk
        </div>
      </div>

      <div className="auth-right">
        <div className="auth-mobile-brand">
          <div className="brand">
            <BrandLogo />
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
              Administrator
            </button>
          </div>

          {error && <div className="alert-banner is-error">{error}</div>}

          {!showEnrollForm ? (
            <div className="auth-panel-enter" key={`${portal}-signin`}>
              <div style={{ marginBottom: 20 }}>
                <h2 style={{ fontSize: 20, marginBottom: 4 }}>
                  {portal === 'admin' ? 'Administrator sign in' : 'Employees sign in'}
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
