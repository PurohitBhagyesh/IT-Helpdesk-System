import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { PriorityBadge, StatusBadge } from '../components/StatusBadge';

function DistributionBars({ data, total }) {
  const entries = Object.entries(data || {});
  const maxVal = Math.max(...entries.map(([, count]) => count), 0);

  return (
    <div className="bar-list">
      {entries.map(([label, count]) => {
        const pct = total > 0 ? Math.round((count / total) * 100) : 0;
        const isLead = maxVal > 0 && count === maxVal;
        return (
          <div key={label}>
            <div className="bar-header">
              <span>{label}</span>
              <span className="mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                {count} ({pct}%)
              </span>
            </div>
            <div className="bar-track">
              <div className={`bar-fill ${isLead ? 'is-lead' : ''}`} style={{ width: `${pct}%` }} />
            </div>
          </div>
        );
      })}
    </div>
  );
}

export function AdminPage({ user }) {
  const [tab, setTab] = useState('analytics');
  const [stats, setStats] = useState({ total: 0, open: 0, inProgress: 0, resolved: 0, categories: {}, priorities: {} });
  const [tickets, setTickets] = useState([]);
  const [users, setUsers] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [alert, setAlert] = useState('');

  // Provision form state
  const [provForm, setProvForm] = useState({
    name: '',
    email: '',
    password: '',
    role: 'EMPLOYEE',
    department: '',
    employeeIdCode: 'EMP-1050',
    designation: '',
    experience: '',
    phone: ''
  });

  // Edit user modal state
  const [editingUser, setEditingUser] = useState(null);

  async function refreshAll() {
    const [s, t, u, e] = await Promise.all([
      api.getAdminStats(),
      api.getTickets(),
      api.getUsers(),
      api.getEnquiries()
    ]);
    setStats(s);
    setTickets(t);
    setUsers(u);
    setEnquiries(e);
  }

  useEffect(() => {
    refreshAll();
  }, []);

  async function handleProvision(e) {
    e.preventDefault();
    const res = await api.createUser(provForm);
    setAlert(`Account created for ${res.user.name}.`);
    setProvForm({
      name: '',
      email: '',
      password: '',
      role: 'EMPLOYEE',
      department: '',
      employeeIdCode: 'EMP-' + Math.floor(1000 + Math.random() * 9000),
      designation: '',
      experience: '',
      phone: ''
    });
    await refreshAll();
  }

  async function handleSaveUser(e) {
    e.preventDefault();
    await api.updateUser(editingUser.id, editingUser);
    setAlert(`Updated profile for ${editingUser.name}.`);
    setEditingUser(null);
    await refreshAll();
  }

  async function handleDeleteUser(id, name) {
    if (!window.confirm(`Delete account for ${name}?`)) return;
    await api.deleteUser(id);
    setAlert(`Deleted account for ${name}.`);
    setEditingUser(null);
    await refreshAll();
  }

  async function handleResolveEnquiry(id) {
    await api.updateEnquiryStatus(id, 'RESOLVED');
    setAlert('Enquiry marked as resolved.');
    await refreshAll();
  }

  const rate = stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0;
  const pendingEnquiries = enquiries.filter((e) => e.status === 'PENDING').length;

  return (
    <div>
      <div className="page-header">
        <div>
          <div className="page-meta">{user.companyName}</div>
          <h2>Operations Overview</h2>
          <p className="page-subtitle">Monitor incident metrics, manage team accounts, and resolve incoming enquiries.</p>
        </div>

        <div className="segmented" role="tablist">
          <button type="button" className={`segmented-tab ${tab === 'analytics' ? 'active' : ''}`} onClick={() => setTab('analytics')}>
            Analytics
          </button>
          <button type="button" className={`segmented-tab ${tab === 'users' ? 'active' : ''}`} onClick={() => setTab('users')}>
            Users
          </button>
          <button type="button" className={`segmented-tab ${tab === 'enquiries' ? 'active' : ''}`} onClick={() => setTab('enquiries')}>
            Mailbox {pendingEnquiries > 0 && <span className="code-chip" style={{ height: 20, padding: '0 6px' }}>{pendingEnquiries}</span>}
          </button>
        </div>
      </div>

      {alert && <div className="alert-banner is-success">{alert}</div>}

      {tab === 'analytics' && (
        <div>
          <div className="row g-3 mb-4">
            <div className="col-6 col-lg">
              <div className="stat-card h-100">
                <div className="stat-label">Total incidents</div>
                <div className="stat-value">{stats.total}</div>
                <div className="stat-note">Stored in MongoDB</div>
              </div>
            </div>
            <div className="col-6 col-lg">
              <div className="stat-card h-100">
                <div className="stat-label">Open</div>
                <div className="stat-value is-accent">{stats.open}</div>
                <div className="stat-note">Awaiting triage</div>
              </div>
            </div>
            <div className="col-6 col-lg">
              <div className="stat-card h-100">
                <div className="stat-label">In progress</div>
                <div className="stat-value">{stats.inProgress}</div>
                <div className="stat-note">Active with IT staff</div>
              </div>
            </div>
            <div className="col-6 col-lg">
              <div className="stat-card h-100">
                <div className="stat-label">Resolved</div>
                <div className="stat-value">{stats.resolved}</div>
                <div className="stat-note">Completed</div>
              </div>
            </div>
            <div className="col-12 col-lg">
              <div className="stat-card h-100">
                <div className="stat-label">Resolution rate</div>
                <div className="stat-value">{rate}%</div>
                <div className="stat-note">Resolved of total</div>
              </div>
            </div>
          </div>

          <div className="row g-4 mb-4">
            <div className="col-12 col-lg-8">
              <div className="card h-100">
                <div className="card-header">
                  <div>
                    <h3>Incidents by category</h3>
                    <p className="card-subtitle">Automated classification breakdown</p>
                  </div>
                  <span className="meta-tag">Classification</span>
                </div>
                <DistributionBars data={stats.categories} total={stats.total} />
              </div>
            </div>

            <div className="col-12 col-lg-4">
              <div className="card h-100">
                <div className="card-header">
                  <div>
                    <h3>Priority breakdown</h3>
                    <p className="card-subtitle">Share across severity levels</p>
                  </div>
                </div>
                <DistributionBars data={stats.priorities} total={stats.total} />
              </div>
            </div>
          </div>

          <div className="card card-flush">
            <div className="card-header">
              <div>
                <h3>Organization incident ledger</h3>
                <p className="card-subtitle">All submitted tickets</p>
              </div>
            </div>
            <div className="table-responsive">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>ID</th>
                    <th>Summary</th>
                    <th>Category</th>
                    <th>Priority</th>
                    <th>Status</th>
                    <th>Employee</th>
                    <th>Assignee</th>
                    <th className="text-right">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {tickets.map((t) => (
                    <tr key={t._id}>
                      <td><span className="code-chip">#{t.ticketNumber}</span></td>
                      <td>
                        <Link to={`/tickets/${t._id}`} style={{ color: 'var(--text-primary)', fontWeight: 500 }}>
                          {t.title}
                        </Link>
                      </td>
                      <td><span className="meta-tag">{t.category}</span></td>
                      <td><PriorityBadge priority={t.priority} /></td>
                      <td><StatusBadge status={t.status} /></td>
                      <td>{t.employeeName}</td>
                      <td style={{ color: t.assignedTo ? 'var(--text-primary)' : 'var(--text-muted)' }}>
                        {t.assignedName || 'Unassigned'}
                      </td>
                      <td className="text-right">
                        <Link to={`/tickets/${t._id}`} className="btn btn-secondary btn-sm">Open</Link>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div>
          <div className="row g-4 align-items-start">
            <div className="col-12 col-lg-5">
              <div className="card">
              <div className="card-header">
                <div>
                  <h3>Provision account</h3>
                  <p className="card-subtitle">Create Employee or IT Technician credentials</p>
                </div>
              </div>

              <form onSubmit={handleProvision}>
                <div className="form-group">
                  <label>Role</label>
                  <div className="form-row-2">
                    <button
                      type="button"
                      className={`btn btn-sm ${provForm.role === 'EMPLOYEE' ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setProvForm({ ...provForm, role: 'EMPLOYEE', employeeIdCode: 'EMP-' + Math.floor(1000 + Math.random() * 9000) })}
                    >
                      Employee
                    </button>
                    <button
                      type="button"
                      className={`btn btn-sm ${provForm.role === 'IT_STAFF' ? 'btn-primary' : 'btn-secondary'}`}
                      onClick={() => setProvForm({ ...provForm, role: 'IT_STAFF', employeeIdCode: 'TECH-' + Math.floor(1000 + Math.random() * 9000) })}
                    >
                      IT technician
                    </button>
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label>Name</label>
                    <input className="form-control" value={provForm.name} onChange={(e) => setProvForm({ ...provForm, name: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label>ID code</label>
                    <input className="form-control mono" value={provForm.employeeIdCode} onChange={(e) => setProvForm({ ...provForm, employeeIdCode: e.target.value })} required />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label>Email</label>
                    <input type="email" className="form-control" value={provForm.email} onChange={(e) => setProvForm({ ...provForm, email: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label>Password</label>
                    <input type="password" className="form-control" minLength={6} value={provForm.password} onChange={(e) => setProvForm({ ...provForm, password: e.target.value })} required />
                  </div>
                </div>

                <div className="form-row-2">
                  <div className="form-group">
                    <label>Department</label>
                    <input className="form-control" value={provForm.department} onChange={(e) => setProvForm({ ...provForm, department: e.target.value })} required />
                  </div>
                  <div className="form-group">
                    <label>Phone</label>
                    <input className="form-control" value={provForm.phone} onChange={(e) => setProvForm({ ...provForm, phone: e.target.value })} />
                  </div>
                </div>

                <button type="submit" className="btn btn-primary btn-block">Create account</button>
              </form>
              </div>
            </div>

            <div className="col-12 col-lg-7">
              <div className="card card-flush">
              <div className="card-header">
                <div>
                  <h3>User directory</h3>
                  <p className="card-subtitle">Click Edit to update or delete an account</p>
                </div>
                <span className="meta-tag">{users.length} accounts</span>
              </div>

              <div className="table-responsive">
                <table className="data-table">
                  <thead>
                    <tr>
                      <th>Code</th>
                      <th>Name</th>
                      <th>Role</th>
                      <th>Department</th>
                      <th className="text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {users.map((u) => (
                      <tr key={u.id}>
                        <td><span className="code-chip">{u.employeeIdCode || 'ID'}</span></td>
                        <td>
                          <div style={{ fontWeight: 500 }}>{u.name}</div>
                          <div className="mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>{u.email}</div>
                        </td>
                        <td><span className="meta-tag">{u.role}</span></td>
                        <td>{u.department}</td>
                        <td className="text-right">
                          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingUser({ ...u })}>
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'enquiries' && (
        <div className="card card-flush">
          <div className="card-header">
            <div>
              <h3>Administrator mailbox</h3>
              <p className="card-subtitle">Direct enquiries from employees and technicians</p>
            </div>
            <span className="meta-tag">{enquiries.length} enquiries</span>
          </div>
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Code</th>
                  <th>Sender</th>
                  <th>Subject</th>
                  <th>Message</th>
                  <th>Status</th>
                  <th className="text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {enquiries.length === 0 ? (
                  <tr><td colSpan="6" className="table-empty">No incoming enquiries.</td></tr>
                ) : (
                  enquiries.map((e) => (
                    <tr key={e._id}>
                      <td><span className="code-chip">{e.employeeIdCode || 'ID'}</span></td>
                      <td>
                        <div style={{ fontWeight: 500 }}>{e.senderName}</div>
                        <div className="mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>{e.senderEmail}</div>
                      </td>
                      <td style={{ fontWeight: 500 }}>{e.subject}</td>
                      <td style={{ color: 'var(--text-secondary)' }}>{e.message}</td>
                      <td>
                        <span className={`status-badge ${e.status === 'RESOLVED' ? 'badge-resolved' : 'badge-inprogress'}`}>
                          <span className="status-dot" />{e.status === 'RESOLVED' ? 'Resolved' : 'Pending'}
                        </span>
                      </td>
                      <td className="text-right">
                        {e.status === 'PENDING' ? (
                          <button type="button" className="btn btn-primary btn-sm" onClick={() => handleResolveEnquiry(e._id)}>
                            Resolve
                          </button>
                        ) : (
                          <span style={{ color: 'var(--status-positive)', fontSize: 12 }}>Resolved</span>
                        )}
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {editingUser && (
        <div className="modal-overlay" role="dialog" aria-modal="true">
          <div className="modal-dialog">
            <div className="modal-header">
              <div>
                <h3>Edit {editingUser.name}</h3>
                <p className="card-subtitle">{editingUser.email}</p>
              </div>
              <button type="button" className="modal-close" onClick={() => setEditingUser(null)} aria-label="Close">
                <svg className="icon" viewBox="0 0 24 24"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
              </button>
            </div>

            <form onSubmit={handleSaveUser}>
              <div className="form-row-2">
                <div className="form-group">
                  <label>Name</label>
                  <input className="form-control" value={editingUser.name} onChange={(e) => setEditingUser({ ...editingUser, name: e.target.value })} required />
                </div>
                <div className="form-group">
                  <label>ID code</label>
                  <input className="form-control mono" value={editingUser.employeeIdCode || ''} onChange={(e) => setEditingUser({ ...editingUser, employeeIdCode: e.target.value })} />
                </div>
              </div>
              <div className="form-row-2">
                <div className="form-group">
                  <label>Role</label>
                  <select className="form-control" value={editingUser.role} onChange={(e) => setEditingUser({ ...editingUser, role: e.target.value })}>
                    <option value="EMPLOYEE">Employee</option>
                    <option value="IT_STAFF">IT technician</option>
                    <option value="ADMIN">Administrator</option>
                  </select>
                </div>
                <div className="form-group">
                  <label>Department</label>
                  <input className="form-control" value={editingUser.department || ''} onChange={(e) => setEditingUser({ ...editingUser, department: e.target.value })} />
                </div>
              </div>

              <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
                {editingUser.id !== user.id ? (
                  <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteUser(editingUser.id, editingUser.name)}>
                    Delete account
                  </button>
                ) : <span />}
                <div style={{ display: 'flex', gap: 8 }}>
                  <button type="button" className="btn btn-secondary" onClick={() => setEditingUser(null)}>Cancel</button>
                  <button type="submit" className="btn btn-primary">Save changes</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
