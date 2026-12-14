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

const DEMO_ACCOUNTS = {
  employee: {
    key: 'employee',
    label: 'John Doe',
    roleLabel: 'Employee',
    email: 'john.doe@company.com',
    pass: 'employee123',
    description: 'Opens the Employee Incident Desk to submit tickets and track technician replies.'
  },
  staff: {
    key: 'staff',
    label: 'Alex Support',
    roleLabel: 'IT Staff',
    email: 'alex.staff@helpdesk.com',
    pass: 'staff123',
    description: 'Opens the IT Support Queue to claim unassigned tickets, re-route, and log resolutions.'
  },
  admin: {
    key: 'admin',
    label: 'System Admin',
    roleLabel: 'Administrator',
    email: 'admin@helpdesk.com',
    pass: 'admin123',
    description: 'Opens the Admin Console with KPI charts, user provisioning, and enquiry mailbox.'
  }
};

function EyeIcon({ open }) {
  if (open) {
    return (
      <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-6.94" />
        <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a21.78 21.78 0 0 1-2.16 3.19" />
        <line x1="1" y1="1" x2="23" y2="23" />
      </svg>
    );
  }
  return (
    <svg className="icon" viewBox="0 0 24 24" aria-hidden="true">
      <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

export function LoginPage({ onLogin }) {
  const navigate = useNavigate();

  const [portal, setPortal] = useState('employees');
  const [enrollingCompany, setEnrollingCompany] = useState(false);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [selectedDemo, setSelectedDemo] = useState(null);
  const [fieldErrors, setFieldErrors] = useState({});

  const [regUsername, setRegUsername] = useState('');
  const [regEmail, setRegEmail] = useState('');
  const [regPassword, setRegPassword] = useState('');
  const [regConfirmPassword, setRegConfirmPassword] = useState('');
  const [showRegPassword, setShowRegPassword] = useState(false);
  const [showRegConfirm, setShowRegConfirm] = useState(false);
  const [regDept, setRegDept] = useState('');
  const [regCompany, setRegCompany] = useState('');
  const [regErrors, setRegErrors] = useState({});

  const [error, setError] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [loading, setLoading] = useState(false);

  function switchPortal(nextPortal) {
    setPortal(nextPortal);
    setEnrollingCompany(false);
    setEmail('');
    setPassword('');
    setSelectedDemo(null);
    setFieldErrors({});
    setError('');
    setSuccessMsg('');
  }

  function openEnrollCompany() {
    setPortal('admin');
    setEnrollingCompany(true);
    setSelectedDemo(null);
    setRegErrors({});
    setError('');
    setSuccessMsg('');
  }

  function backToAdminSignIn() {
    setEnrollingCompany(false);
    setRegErrors({});
    setError('');
    setSuccessMsg('');
  }

  function fillDemo(demo) {
    setEmail(demo.email);
    setPassword(demo.pass);
    setSelectedDemo(demo);
    setFieldErrors({});
    setError('');
  }

  const pwChecks = {
    length: regPassword.length >= 8,
    upper: /[A-Z]/.test(regPassword),
    lower: /[a-z]/.test(regPassword)
  };

  function validateSignIn() {
    const errs = {};
    const trimmed = email.trim();
    if (!trimmed) {
      errs.email = 'Corporate email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)) {
      errs.email = 'Enter a valid email address.';
    }
    if (!password) {
      errs.password = 'Password is required.';
    }
    setFieldErrors(errs);
    return Object.keys(errs).length === 0;
  }

  function validateEnroll() {
    const errs = {};
    if (!regUsername.trim()) errs.username = 'Full name or username is required.';
    if (!regCompany.trim()) errs.company = 'Organization name is required.';
    const trimmedEmail = regEmail.trim();
    if (!trimmedEmail) {
      errs.email = 'Corporate email is required.';
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedEmail)) {
      errs.email = 'Enter a valid corporate email address.';
    }
    if (!regDept) errs.dept = 'Please select a primary department.';
    if (!pwChecks.length || !pwChecks.upper || !pwChecks.lower) {
      errs.password = 'Password must be 8+ characters with 1 uppercase and 1 lowercase letter.';
    }
    if (!regConfirmPassword) {
      errs.confirmPassword = 'Please confirm your password.';
    } else if (regConfirmPassword !== regPassword) {
      errs.confirmPassword = 'Passwords do not match.';
    }
    setRegErrors(errs);
    return Object.keys(errs).length === 0;
  }

  async function handleSignIn(e) {
    e.preventDefault();
    setError('');
    setSuccessMsg('');
    if (!validateSignIn()) return;

    setLoading(true);
    try {
      const res = await api.login(email.trim(), password);
      if (portal === 'admin' && res.user.role !== 'ADMIN') {
        setError('Access restricted to verified administrators. Use the Employee & IT Staff tab for employee or technician accounts.');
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
    setSuccessMsg('');
    if (!validateEnroll()) return;

    setLoading(true);
    try {
      const res = await api.register({
        name: regUsername.trim(),
        email: regEmail.trim(),
        password: regPassword,
        role: 'ADMIN',
        department: regDept,
        companyName: regCompany.trim()
      });
      setSuccessMsg(`Organization "${regCompany.trim()}" enrolled. Signing in to Admin Console...`);
      setTimeout(() => {
        onLogin(res.user);
        navigate(getHomePath(res.user.role));
      }, 650);
    } catch (err) {
      setError(err.message || 'Failed to enroll company.');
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
              <strong>Automated triage</strong>
              <span>Rule-based keyword classification assigns category, priority, and initial fix steps</span>
            </div>
            <div className="auth-summary-row">
              <strong>Technician workflow</strong>
              <span>Claim open issues, message reporters directly, re-route, and log resolved fixes</span>
            </div>
            <div className="auth-summary-row">
              <strong>Operations analytics</strong>
              <span>Track incident volume, category share, and priority distribution with live charts</span>
            </div>
            <div className="auth-summary-row">
              <strong>Team administration</strong>
              <span>Enroll organizations, provision user accounts, and resolve admin enquiries</span>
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
              role="tab"
              aria-selected={portal === 'employees'}
              className={`segmented-tab ${portal === 'employees' ? 'active' : ''}`}
              onClick={() => switchPortal('employees')}
            >
              Employee &amp; IT Staff
            </button>
            <button
              type="button"
              role="tab"
              aria-selected={portal === 'admin'}
              className={`segmented-tab ${portal === 'admin' ? 'active' : ''}`}
              onClick={() => switchPortal('admin')}
            >
              Admin
            </button>
          </div>

          {error && <div className="alert-banner is-error" role="alert">{error}</div>}
          {successMsg && <div className="alert-banner is-success" role="status">{successMsg}</div>}

          {!showEnrollForm ? (
            <div className="auth-panel-enter" key={`${portal}-signin`}>
              <div style={{ marginBottom: 20 }}>
                <h2 style={{ fontSize: 20, marginBottom: 4 }}>
                  {portal === 'admin' ? 'Admin sign in' : 'Employee & IT Staff sign in'}
                </h2>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  {portal === 'admin'
                    ? 'Access analytics, user provisioning, and the enquiry mailbox'
                    : 'Sign in with your corporate employee or IT technician account'}
                </p>
              </div>

              <form onSubmit={handleSignIn} noValidate>
                <div className="form-group">
                  <label htmlFor="login-email">Corporate email<span className="req-star">*</span></label>
                  <input
                    id="login-email"
                    type="email"
                    autoComplete="email"
                    className={`form-control ${fieldErrors.email ? 'is-invalid' : ''}`}
                    value={email}
                    onChange={(e) => {
                      setEmail(e.target.value);
                      if (fieldErrors.email) setFieldErrors((prev) => ({ ...prev, email: '' }));
                    }}
                    placeholder="name@company.com"
                    aria-invalid={Boolean(fieldErrors.email)}
                    aria-describedby={fieldErrors.email ? 'login-email-err' : undefined}
                  />
                  {fieldErrors.email && (
                    <div id="login-email-err" className="field-error" role="alert">{fieldErrors.email}</div>
                  )}
                </div>

                <div className="form-group">
                  <label htmlFor="login-password">Password<span className="req-star">*</span></label>
                  <div className="password-wrap">
                    <input
                      id="login-password"
                      type={showPassword ? 'text' : 'password'}
                      autoComplete="current-password"
                      className={`form-control ${fieldErrors.password ? 'is-invalid' : ''}`}
                      value={password}
                      onChange={(e) => {
                        setPassword(e.target.value);
                        if (fieldErrors.password) setFieldErrors((prev) => ({ ...prev, password: '' }));
                      }}
                      placeholder="Enter your password"
                      aria-invalid={Boolean(fieldErrors.password)}
                      aria-describedby={fieldErrors.password ? 'login-password-err' : undefined}
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={showPassword ? 'Hide password' : 'Show password'}
                    >
                      <EyeIcon open={showPassword} />
                    </button>
                  </div>
                  {fieldErrors.password && (
                    <div id="login-password-err" className="field-error" role="alert">{fieldErrors.password}</div>
                  )}
                </div>

                <button type="submit" className="btn btn-primary btn-block" disabled={loading}>
                  {loading ? 'Signing in...' : (portal === 'admin' ? 'Sign in to Admin Console' : 'Sign in')}
                </button>
              </form>

              <div className="demo-section">
                <div style={{ fontSize: 12, color: 'var(--text-secondary)', fontWeight: 500 }}>
                  Demo accounts (click to auto-fill)
                </div>
                <div className="demo-chips">
                  {portal === 'admin' ? (
                    <button
                      type="button"
                      className={`demo-chip ${selectedDemo?.key === 'admin' ? 'is-selected' : ''}`}
                      onClick={() => fillDemo(DEMO_ACCOUNTS.admin)}
                    >
                      System Admin · Administrator
                    </button>
                  ) : (
                    <>
                      <button
                        type="button"
                        className={`demo-chip ${selectedDemo?.key === 'employee' ? 'is-selected' : ''}`}
                        onClick={() => fillDemo(DEMO_ACCOUNTS.employee)}
                      >
                        John Doe · Employee
                      </button>
                      <button
                        type="button"
                        className={`demo-chip ${selectedDemo?.key === 'staff' ? 'is-selected' : ''}`}
                        onClick={() => fillDemo(DEMO_ACCOUNTS.staff)}
                      >
                        Alex Support · IT Staff
                      </button>
                    </>
                  )}
                </div>

                {selectedDemo && (
                  <div className="demo-hint" role="status">
                    <strong>{selectedDemo.label} ({selectedDemo.roleLabel})</strong> selected. {selectedDemo.description}
                  </div>
                )}
              </div>

              <div className="auth-enroll-cta">
                <span>Setting up a new organization?</span>
                <button type="button" className="auth-enroll-link" onClick={openEnrollCompany}>
                  Enroll your company →
                </button>
              </div>
            </div>
          ) : (
            <div className="auth-panel-enter" key="admin-enroll">
              <div style={{ marginBottom: 20 }}>
                <h2 style={{ fontSize: 20, marginBottom: 4 }}>Enroll your company</h2>
                <p style={{ fontSize: 13, color: 'var(--text-secondary)' }}>
                  Register your organization and primary administrator account
                </p>
              </div>

              <form onSubmit={handleEnrollSubmit} noValidate>
                <div className="form-group">
                  <label htmlFor="reg-username">Administrator name<span className="req-star">*</span></label>
                  <input
                    id="reg-username"
                    type="text"
                    autoComplete="name"
                    className={`form-control ${regErrors.username ? 'is-invalid' : ''}`}
                    value={regUsername}
                    onChange={(e) => {
                      setRegUsername(e.target.value);
                      if (regErrors.username) setRegErrors((prev) => ({ ...prev, username: '' }));
                    }}
                    placeholder="Alex Morgan"
                    aria-invalid={Boolean(regErrors.username)}
                  />
                  {regErrors.username && <div className="field-error" role="alert">{regErrors.username}</div>}
                </div>

                <div className="form-group">
                  <label htmlFor="reg-company">Organization name<span className="req-star">*</span></label>
                  <input
                    id="reg-company"
                    type="text"
                    autoComplete="organization"
                    className={`form-control ${regErrors.company ? 'is-invalid' : ''}`}
                    value={regCompany}
                    onChange={(e) => {
                      setRegCompany(e.target.value);
                      if (regErrors.company) setRegErrors((prev) => ({ ...prev, company: '' }));
                    }}
                    placeholder="Acme Global Technologies"
                    aria-invalid={Boolean(regErrors.company)}
                  />
                  {regErrors.company && <div className="field-error" role="alert">{regErrors.company}</div>}
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label htmlFor="reg-email">Corporate email<span className="req-star">*</span></label>
                    <input
                      id="reg-email"
                      type="email"
                      autoComplete="email"
                      className={`form-control ${regErrors.email ? 'is-invalid' : ''}`}
                      value={regEmail}
                      onChange={(e) => {
                        setRegEmail(e.target.value);
                        if (regErrors.email) setRegErrors((prev) => ({ ...prev, email: '' }));
                      }}
                      placeholder="admin@company.com"
                      aria-invalid={Boolean(regErrors.email)}
                    />
                    {regErrors.email && <div className="field-error" role="alert">{regErrors.email}</div>}
                  </div>
                  <div className="form-group">
                    <label htmlFor="reg-dept">Department<span className="req-star">*</span></label>
                    <select
                      id="reg-dept"
                      className={`form-control ${regErrors.dept ? 'is-invalid' : ''}`}
                      value={regDept}
                      onChange={(e) => {
                        setRegDept(e.target.value);
                        if (regErrors.dept) setRegErrors((prev) => ({ ...prev, dept: '' }));
                      }}
                      aria-invalid={Boolean(regErrors.dept)}
                    >
                      <option value="">Select department...</option>
                      {DEPARTMENTS.map((dept) => (
                        <option key={dept} value={dept}>{dept}</option>
                      ))}
                    </select>
                    {regErrors.dept && <div className="field-error" role="alert">{regErrors.dept}</div>}
                  </div>
                </div>

                <div className="form-group">
                  <label htmlFor="reg-password">Password<span className="req-star">*</span></label>
                  <div className="password-wrap">
                    <input
                      id="reg-password"
                      type={showRegPassword ? 'text' : 'password'}
                      autoComplete="new-password"
                      className={`form-control ${regErrors.password ? 'is-invalid' : ''}`}
                      value={regPassword}
                      onChange={(e) => {
                        setRegPassword(e.target.value);
                        if (regErrors.password) setRegErrors((prev) => ({ ...prev, password: '' }));
                      }}
                      placeholder="Create a strong password"
                      aria-invalid={Boolean(regErrors.password)}
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowRegPassword((v) => !v)}
                      aria-label={showRegPassword ? 'Hide password' : 'Show password'}
                    >
                      <EyeIcon open={showRegPassword} />
                    </button>
                  </div>
                  <div className="pw-rules" aria-live="polite">
                    <span className={`pw-rule ${pwChecks.length ? 'is-met' : ''}`}>
                      <span className="pw-rule-dot" aria-hidden="true" /> 8+ characters
                    </span>
                    <span className={`pw-rule ${pwChecks.upper ? 'is-met' : ''}`}>
                      <span className="pw-rule-dot" aria-hidden="true" /> 1 uppercase
                    </span>
                    <span className={`pw-rule ${pwChecks.lower ? 'is-met' : ''}`}>
                      <span className="pw-rule-dot" aria-hidden="true" /> 1 lowercase
                    </span>
                  </div>
                  {regErrors.password && <div className="field-error" role="alert">{regErrors.password}</div>}
                </div>

                <div className="form-group">
                  <label htmlFor="reg-confirm-password">Confirm password<span className="req-star">*</span></label>
                  <div className="password-wrap">
                    <input
                      id="reg-confirm-password"
                      type={showRegConfirm ? 'text' : 'password'}
                      autoComplete="new-password"
                      className={`form-control ${regErrors.confirmPassword ? 'is-invalid' : ''}`}
                      value={regConfirmPassword}
                      onChange={(e) => {
                        setRegConfirmPassword(e.target.value);
                        if (regErrors.confirmPassword) setRegErrors((prev) => ({ ...prev, confirmPassword: '' }));
                      }}
                      placeholder="Re-enter your password"
                      aria-invalid={Boolean(regErrors.confirmPassword)}
                    />
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowRegConfirm((v) => !v)}
                      aria-label={showRegConfirm ? 'Hide confirm password' : 'Show confirm password'}
                    >
                      <EyeIcon open={showRegConfirm} />
                    </button>
                  </div>
                  {regErrors.confirmPassword && (
                    <div className="field-error" role="alert">{regErrors.confirmPassword}</div>
                  )}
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
