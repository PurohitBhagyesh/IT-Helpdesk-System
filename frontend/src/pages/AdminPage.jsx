import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../api';
import { Modal } from '../components/Modal';
import { PieChart } from '../components/PieChart';
import { PriorityBadge, StatusBadge } from '../components/StatusBadge';

const CATEGORY_COLORS = {
  NETWORK: '#fafafa',
  HARDWARE: '#b4b4bd',
  SOFTWARE: '#71717a',
  ACCESS: '#3f3f46'
};

const CATEGORY_LABELS = {
  NETWORK: 'Network',
  HARDWARE: 'Hardware',
  SOFTWARE: 'Software',
  ACCESS: 'Access'
};

const PRIORITY_COLORS = {
  HIGH: '#fafafa',
  MEDIUM: '#a1a1aa',
  LOW: '#3f3f46'
};

const PRIORITY_LABELS = {
  HIGH: 'High',
  MEDIUM: 'Medium',
  LOW: 'Low'
};

export function AdminPage({ user }) {
  const [tab, setTab] = useState('analytics');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [stats, setStats] = useState({ total: 0, open: 0, inProgress: 0, resolved: 0, categories: {}, priorities: {} });
  const [tickets, setTickets] = useState([]);
  const [users, setUsers] = useState([]);
  const [enquiries, setEnquiries] = useState([]);
  const [alert, setAlert] = useState('');

  // Filters
  const [ticketSearch, setTicketSearch] = useState('');
  const [ticketStatus, setTicketStatus] = useState('ALL');
  const [userSearch, setUserSearch] = useState('');
  const [userRoleFilter, setUserRoleFilter] = useState('ALL');
  const [enquiryFilter, setEnquiryFilter] = useState('ALL');

  // Provision form state
  const [provisioning, setProvisioning] = useState(false);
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
  const [savingUser, setSavingUser] = useState(false);
  const [selectedEnquiry, setSelectedEnquiry] = useState(null);

  async function refreshAll() {
    setError('');
    try {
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
    } catch (err) {
      setError(err.message || 'Unable to load operations data.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    refreshAll();
  }, [tab]);

  async function handleProvision(e) {
    e.preventDefault();
    setError('');
    setAlert('');
    setProvisioning(true);
    try {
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
    } catch (err) {
      setError(err.message || 'Failed to create account.');
    } finally {
      setProvisioning(false);
    }
  }

  async function handleSaveUser(e) {
    e.preventDefault();
    if (editingUser.role === 'ADMIN') {
      setError('Administrator accounts cannot be edited.');
      return;
    }
    setError('');
    setSavingUser(true);
    try {
      await api.updateUser(editingUser.id, editingUser);
      setAlert(`Updated profile for ${editingUser.name}.`);
      setEditingUser(null);
      await refreshAll();
    } catch (err) {
      setError(err.message || 'Failed to update user.');
    } finally {
      setSavingUser(false);
    }
  }

  async function handleDeleteUser(id, name) {
    if (!window.confirm(`Delete account for ${name}?`)) return;
    setError('');
    try {
      await api.deleteUser(id);
      setAlert(`Deleted account for ${name}.`);
      setEditingUser(null);
      await refreshAll();
    } catch (err) {
      setError(err.message || 'Failed to delete user.');
    }
  }

  async function handleMarkEnquiry(id) {
    setError('');
    try {
      const updated = await api.updateEnquiryStatus(id, 'MARKED');
      setAlert('Enquiry marked.');
      if (selectedEnquiry && selectedEnquiry._id === id) {
        setSelectedEnquiry(updated || { ...selectedEnquiry, status: 'MARKED' });
      }
      await refreshAll();
    } catch (err) {
      setError(err.message || 'Failed to mark enquiry.');
    }
  }

  const rate = stats.total > 0 ? Math.round((stats.resolved / stats.total) * 100) : 0;
  const pendingEnquiries = enquiries.filter((e) => e.status === 'PENDING').length;

  const filteredTickets = useMemo(() => {
    const q = ticketSearch.trim().toLowerCase();
    return tickets.filter((t) => {
      if (ticketStatus === 'RESOLVED') {
        if (t.status !== 'RESOLVED' && t.status !== 'CLOSED') return false;
      } else if (ticketStatus !== 'ALL' && t.status !== ticketStatus) {
        return false;
      }
      if (!q) return true;
      return (
        String(t.ticketNumber).includes(q) ||
        t.title.toLowerCase().includes(q) ||
        (t.employeeName || '').toLowerCase().includes(q) ||
        (t.assignedName || '').toLowerCase().includes(q)
      );
    });
  }, [tickets, ticketSearch, ticketStatus]);

  const filteredUsers = useMemo(() => {
    const q = userSearch.trim().toLowerCase();
    return users.filter((u) => {
      if (userRoleFilter !== 'ALL' && u.role !== userRoleFilter) return false;
      if (!q) return true;
      return (
        (u.name || '').toLowerCase().includes(q) ||
        (u.email || '').toLowerCase().includes(q) ||
        (u.department || '').toLowerCase().includes(q) ||
        (u.employeeIdCode || '').toLowerCase().includes(q)
      );
    });
  }, [users, userSearch, userRoleFilter]);

  const filteredEnquiries = useMemo(() => {
    if (enquiryFilter === 'ALL') return enquiries;
    if (enquiryFilter === 'MARKED') {
      return enquiries.filter((e) => e.status === 'MARKED' || e.status === 'RESOLVED');
    }
    return enquiries.filter((e) => e.status === enquiryFilter);
  }, [enquiries, enquiryFilter]);

  return (
    <div>
      <div className="page-header">
        <div>
          <h2>Admin Dashboard</h2>
          <p className="page-subtitle">Monitor incident metrics, manage team accounts, and resolve incoming enquiries.</p>
        </div>

        <div className="segmented" role="tablist" aria-label="Admin sections">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'analytics'}
            className={`segmented-tab ${tab === 'analytics' ? 'active' : ''}`}
            onClick={() => setTab('analytics')}
          >
            Analytics
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'users'}
            className={`segmented-tab ${tab === 'users' ? 'active' : ''}`}
            onClick={() => setTab('users')}
          >
            Users
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'enquiries'}
            className={`segmented-tab ${tab === 'enquiries' ? 'active' : ''}`}
            onClick={() => setTab('enquiries')}
          >
            Mailbox {pendingEnquiries > 0 && <span className="code-chip" style={{ height: 20, padding: '0 6px' }}>{pendingEnquiries}</span>}
          </button>
        </div>
      </div>

      {alert && <div className="alert-banner is-success" role="status">{alert}</div>}
      {error && <div className="alert-banner is-error" role="alert">{error}</div>}

      {tab === 'analytics' && (
        <div className="page-enter" key="tab-analytics">
          <div className="kpi-grid-5">
            <div className="stat-card">
              <div className="stat-label">Total incidents</div>
              <div className="stat-value">{loading ? '—' : stats.total}</div>
              <div className="stat-note">All logged tickets</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Open</div>
              <div className="stat-value">{loading ? '—' : stats.open}</div>
              <div className="stat-note">Awaiting triage</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">In progress</div>
              <div className="stat-value">{loading ? '—' : stats.inProgress}</div>
              <div className="stat-note">Active with IT staff</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Resolved</div>
              <div className="stat-value">{loading ? '—' : stats.resolved}</div>
              <div className="stat-note">Completed</div>
            </div>
            <div className="stat-card">
              <div className="stat-label">Resolution rate</div>
              <div className="stat-value">{loading ? '—' : `${rate}%`}</div>
              <div className="stat-note">Resolved of total</div>
            </div>
          </div>

          <div className="row g-4 mb-4">
            <div className="col-12 col-lg-6">
              <div className="card h-100">
                <div className="card-header">
                  <div>
                    <h3>Incidents by category</h3>
                    <p className="card-subtitle">Share across support domains</p>
                  </div>
                  <span className="meta-tag">Distribution</span>
                </div>
                <PieChart data={stats.categories} colors={CATEGORY_COLORS} labels={CATEGORY_LABELS} />
              </div>
            </div>

            <div className="col-12 col-lg-6">
              <div className="card h-100">
                <div className="card-header">
                  <div>
                    <h3>Priority breakdown</h3>
                    <p className="card-subtitle">Share across severity levels</p>
                  </div>
                  <span className="meta-tag">Severity</span>
                </div>
                <PieChart data={stats.priorities} colors={PRIORITY_COLORS} labels={PRIORITY_LABELS} />
              </div>
            </div>
          </div>

          <div className="card card-flush">
            <div className="card-header">
              <div>
                <h3>Organization incident ledger</h3>
                <p className="card-subtitle">All submitted tickets across the organization</p>
              </div>
              <span className="meta-tag">{filteredTickets.length} of {tickets.length} tickets</span>
            </div>

            <div className="filter-bar">
              <input
                type="search"
                className="form-control filter-search"
                placeholder="Search by #ID, summary, reporter, or assignee..."
                value={ticketSearch}
                onChange={(e) => setTicketSearch(e.target.value)}
                aria-label="Search organization tickets"
              />
              <div className="filter-pills" role="group" aria-label="Filter tickets by status">
                {[
                  { id: 'ALL', label: 'All' },
                  { id: 'OPEN', label: 'Open' },
                  { id: 'IN_PROGRESS', label: 'In progress' },
                  { id: 'RESOLVED', label: 'Resolved' }
                ].map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    className={`filter-pill ${ticketStatus === f.id ? 'active' : ''}`}
                    onClick={() => setTicketStatus(f.id)}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="table-responsive">
              <table className="data-table mailbox-table">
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
                  {loading ? (
                    [1, 2, 3].map((n) => (
                      <tr key={n}><td colSpan="8"><div className="skeleton skeleton-line" /></td></tr>
                    ))
                  ) : filteredTickets.length === 0 ? (
                    <tr>
                      <td colSpan="8">
                        <div className="empty-state">
                          <div className="empty-state-title">No matching incidents</div>
                          <div className="empty-state-desc">Try clearing your search or status filter.</div>
                        </div>
                      </td>
                    </tr>
                  ) : (
                    filteredTickets.map((t) => (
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
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === 'users' && (
        <div className="page-enter" key="tab-users">
          <div className="row g-4 align-items-start">
            <div className="col-12 col-xl-4">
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
                      <label htmlFor="prov-name">Name<span className="req-star">*</span></label>
                      <input id="prov-name" className="form-control" value={provForm.name} onChange={(e) => setProvForm({ ...provForm, name: e.target.value })} required />
                    </div>
                    <div className="form-group">
                      <label htmlFor="prov-code">ID code<span className="req-star">*</span></label>
                      <input id="prov-code" className="form-control mono" value={provForm.employeeIdCode} onChange={(e) => setProvForm({ ...provForm, employeeIdCode: e.target.value })} required />
                    </div>
                  </div>

                  <div className="form-row-2">
                    <div className="form-group">
                      <label htmlFor="prov-email">Email<span className="req-star">*</span></label>
                      <input id="prov-email" type="email" className="form-control" value={provForm.email} onChange={(e) => setProvForm({ ...provForm, email: e.target.value })} required />
                    </div>
                    <div className="form-group">
                      <label htmlFor="prov-pass">Password<span className="req-star">*</span></label>
                      <input id="prov-pass" type="password" className="form-control" minLength={6} value={provForm.password} onChange={(e) => setProvForm({ ...provForm, password: e.target.value })} required />
                    </div>
                  </div>

                  <div className="form-row-2">
                    <div className="form-group">
                      <label htmlFor="prov-dept">Department<span className="req-star">*</span></label>
                      <input id="prov-dept" className="form-control" value={provForm.department} onChange={(e) => setProvForm({ ...provForm, department: e.target.value })} required />
                    </div>
                    <div className="form-group">
                      <label htmlFor="prov-phone">Phone</label>
                      <input id="prov-phone" className="form-control" value={provForm.phone} onChange={(e) => setProvForm({ ...provForm, phone: e.target.value })} />
                    </div>
                  </div>

                  <button type="submit" className="btn btn-primary btn-block" disabled={provisioning}>
                    {provisioning ? 'Creating account...' : 'Create account'}
                  </button>
                </form>
              </div>
            </div>

            <div className="col-12 col-xl-8">
              <div className="card card-flush">
                <div className="card-header">
                  <div>
                    <h3>User directory</h3>
                    <p className="card-subtitle">Manage organization users, roles, and access</p>
                  </div>
                  <span className="meta-tag">{filteredUsers.length} of {users.length} accounts</span>
                </div>

                <div className="filter-bar">
                  <input
                    type="search"
                    className="form-control filter-search"
                    placeholder="Search name, email, or code..."
                    value={userSearch}
                    onChange={(e) => setUserSearch(e.target.value)}
                    aria-label="Search user directory"
                  />
                  <div className="filter-pills" role="group" aria-label="Filter users by role">
                    {[
                      { id: 'ALL', label: 'All' },
                      { id: 'EMPLOYEE', label: 'Employee' },
                      { id: 'IT_STAFF', label: 'IT Staff' },
                      { id: 'ADMIN', label: 'Admin' }
                    ].map((f) => (
                      <button
                        key={f.id}
                        type="button"
                        className={`filter-pill ${userRoleFilter === f.id ? 'active' : ''}`}
                        onClick={() => setUserRoleFilter(f.id)}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="table-responsive">
                  <table className="data-table user-directory-table">
                    <thead>
                      <tr>
                        <th>Code</th>
                        <th>User</th>
                        <th>Role</th>
                        <th>Department</th>
                        <th className="text-right">Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {filteredUsers.length === 0 ? (
                        <tr>
                          <td colSpan="5">
                            <div className="empty-state">
                              <div className="empty-state-title">No matching users</div>
                              <div className="empty-state-desc">Adjust your search or role filter.</div>
                            </div>
                          </td>
                        </tr>
                      ) : (
                        filteredUsers.map((u) => {
                          const roleLabel = u.role === 'IT_STAFF' ? 'IT Staff' : (u.role === 'ADMIN' ? 'Admin' : 'Employee');
                          return (
                            <tr key={u.id}>
                              <td style={{ whiteSpace: 'nowrap' }}><span className="code-chip">{u.employeeIdCode || 'ID'}</span></td>
                              <td>
                                <div className="user-cell-name">{u.name}</div>
                                <div className="mono user-cell-email">{u.email}</div>
                              </td>
                              <td style={{ whiteSpace: 'nowrap' }}><span className="meta-tag">{roleLabel}</span></td>
                              <td>{u.department || 'General'}</td>
                              <td className="text-right">
                                <div className="flex-end">
                                  {u.role !== 'ADMIN' && (
                                    <>
                                      <button type="button" className="btn btn-secondary btn-sm" onClick={() => setEditingUser({ ...u })}>
                                        Edit
                                      </button>
                                      {u.id !== user.id && (
                                        <button
                                          type="button"
                                          className="btn btn-danger btn-sm"
                                          onClick={() => handleDeleteUser(u.id, u.name)}
                                        >
                                          Delete
                                        </button>
                                      )}
                                    </>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {tab === 'enquiries' && (
        <div className="card card-flush page-enter" key="tab-enquiries">
          <div className="card-header">
            <div>
              <h3>Administrator mailbox</h3>
              <p className="card-subtitle">Direct enquiries from employees and technicians</p>
            </div>
            <span className="meta-tag">{filteredEnquiries.length} of {enquiries.length} enquiries</span>
          </div>

          <div className="filter-bar">
            <div className="filter-pills" role="group" aria-label="Filter enquiries">
              {[
                { id: 'ALL', label: 'All' },
                { id: 'PENDING', label: 'Pending' },
                { id: 'MARKED', label: 'Marked' }
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  className={`filter-pill ${enquiryFilter === f.id ? 'active' : ''}`}
                  onClick={() => setEnquiryFilter(f.id)}
                >
                  {f.label}
                </button>
              ))}
            </div>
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
                {filteredEnquiries.length === 0 ? (
                  <tr>
                    <td colSpan="6">
                      <div className="empty-state">
                        <div className="empty-state-title">No enquiries found</div>
                        <div className="empty-state-desc">Enquiries sent from the Contact Admin modal appear here.</div>
                      </div>
                    </td>
                  </tr>
                ) : (
                  filteredEnquiries.map((e) => {
                    const isMarked = e.status === 'MARKED' || e.status === 'RESOLVED';
                    return (
                      <tr key={e._id}>
                        <td><span className="code-chip mailbox-code-chip">{e.employeeIdCode || 'ID'}</span></td>
                        <td>
                          <div style={{ fontWeight: 500 }}>{e.senderName}</div>
                          <div className="mono" style={{ fontSize: 12, color: 'var(--text-muted)' }}>{e.senderEmail}</div>
                        </td>
                        <td style={{ fontWeight: 500 }}>
                          <button
                            type="button"
                            onClick={() => setSelectedEnquiry(e)}
                            style={{
                              background: 'none',
                              border: 'none',
                              padding: 0,
                              color: 'var(--text-primary)',
                              fontWeight: 500,
                              textAlign: 'left',
                              cursor: 'pointer'
                            }}
                          >
                            {e.subject}
                          </button>
                        </td>
                        <td style={{ color: 'var(--text-secondary)', maxWidth: 280 }}>
                          <div style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {e.message}
                          </div>
                        </td>
                        <td>
                          <span className={`status-badge ${isMarked ? 'badge-resolved' : 'badge-inprogress'}`}>
                            {isMarked ? 'Marked' : 'Pending'}
                          </span>
                        </td>
                        <td className="text-right">
                          <div className="flex-end">
                            <button type="button" className="btn btn-secondary btn-sm" onClick={() => setSelectedEnquiry(e)}>
                              View
                            </button>
                            {!isMarked ? (
                              <button type="button" className="btn btn-primary btn-sm" onClick={() => handleMarkEnquiry(e._id)}>
                                Mark
                              </button>
                            ) : (
                              <span style={{ color: 'var(--text-muted)', fontSize: 12, alignSelf: 'center', padding: '0 4px' }}>Marked</span>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {selectedEnquiry && (
        <Modal
          title={selectedEnquiry.subject}
          subtitle={`From ${selectedEnquiry.senderName} (${selectedEnquiry.senderEmail})`}
          onClose={() => setSelectedEnquiry(null)}
        >
          <div className="meta-list" style={{ marginBottom: 18 }}>
            <div className="meta-row"><span>ID code</span><strong className="mono">{selectedEnquiry.employeeIdCode || 'ID'}</strong></div>
            <div className="meta-row"><span>Role</span><strong>{selectedEnquiry.senderRole || 'EMPLOYEE'}</strong></div>
            <div className="meta-row">
              <span>Status</span>
              <span className={`status-badge ${(selectedEnquiry.status === 'MARKED' || selectedEnquiry.status === 'RESOLVED') ? 'badge-resolved' : 'badge-inprogress'}`}>
                {(selectedEnquiry.status === 'MARKED' || selectedEnquiry.status === 'RESOLVED') ? 'Marked' : 'Pending'}
              </span>
            </div>
            {selectedEnquiry.createdAt && (
              <div className="meta-row"><span>Sent</span><strong className="tabular">{new Date(selectedEnquiry.createdAt).toLocaleString()}</strong></div>
            )}
          </div>

          <div className="form-group" style={{ marginBottom: 0 }}>
            <label>Full message</label>
            <div className="triage-output" style={{ whiteSpace: 'pre-line', color: 'var(--text-primary)' }}>
              {selectedEnquiry.message}
            </div>
          </div>

          <div className="modal-footer">
            <button type="button" className="btn btn-secondary" onClick={() => setSelectedEnquiry(null)}>Close</button>
            {selectedEnquiry.status === 'PENDING' && (
              <button type="button" className="btn btn-primary" onClick={() => handleMarkEnquiry(selectedEnquiry._id)}>
                Mark
              </button>
            )}
          </div>
        </Modal>
      )}

      {editingUser && (
        <Modal
          title={`Edit ${editingUser.name}`}
          subtitle={editingUser.email}
          onClose={() => setEditingUser(null)}
        >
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
                </select>
              </div>
              <div className="form-group">
                <label>Department</label>
                <input className="form-control" value={editingUser.department || ''} onChange={(e) => setEditingUser({ ...editingUser, department: e.target.value })} />
              </div>
            </div>

            <div className="modal-footer" style={{ justifyContent: 'space-between' }}>
              {editingUser.id !== user.id && editingUser.role !== 'ADMIN' ? (
                <button type="button" className="btn btn-danger btn-sm" onClick={() => handleDeleteUser(editingUser.id, editingUser.name)}>
                  Delete account
                </button>
              ) : <span />}
              <div style={{ display: 'flex', gap: 8 }}>
                <button type="button" className="btn btn-secondary" onClick={() => setEditingUser(null)}>Cancel</button>
                <button type="submit" className="btn btn-primary" disabled={savingUser}>
                  {savingUser ? 'Saving...' : 'Save changes'}
                </button>
              </div>
            </div>
          </form>
        </Modal>
      )}
    </div>
  );
}
