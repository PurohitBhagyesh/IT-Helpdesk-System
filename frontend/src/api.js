import { idbGetCollection, idbSetCollection } from './localDb.js';

const API_BASE = import.meta.env?.VITE_API_URL || '/api';

// Static-host fallback (used automatically when deployed to Vercel without a live backend)
const KEYWORD_RULES = {
  NETWORK: ['wifi', 'wi-fi', 'internet', 'router', 'network', 'connection', 'vpn', 'dns', 'ethernet', 'ip', 'slow', 'bandwidth'],
  HARDWARE: ['laptop', 'keyboard', 'mouse', 'monitor', 'printer', 'screen', 'battery', 'charger', 'display', 'power', 'device', 'macbook', 'pc', 'hardware'],
  SOFTWARE: ['application', 'software', 'crash', 'error', 'install', 'update', 'browser', 'chrome', 'freeze', 'bug', 'app', 'excel', 'slack', 'outlook'],
  ACCESS: ['password', 'login', 'account', 'permission', 'access', 'username', 'locked', 'credential', 'auth', 'sign in', 'reset', 'mfa', '2fa']
};

const SOLUTIONS = {
  NETWORK: 'Verify your Wi-Fi or Ethernet adapter is enabled, toggle Airplane Mode, or check the nearest router/access point.',
  HARDWARE: 'Check power and display cables, verify battery delivery, and perform a 15-second hard power reset.',
  SOFTWARE: 'Restart the affected application, clear browser cache, and check for pending updates.',
  ACCESS: 'Verify Caps Lock and account email format, or request a directory credential reset.'
};

const DEMO_ADMIN = {
  id: 'u1',
  name: 'System Administrator',
  email: 'admin@helpdesk.com',
  password: 'admin123',
  role: 'ADMIN',
  department: 'IT Operations',
  companyName: 'Acme Global Technologies',
  employeeIdCode: 'ADM-001'
};

function includeDemoAdmin(users) {
  if (users.some(u => String(u.email || '').toLowerCase() === DEMO_ADMIN.email)) return users;
  return [DEMO_ADMIN, ...users];
}

function classifyLocally(description = '') {
  const lower = String(description).toLowerCase();
  const scores = { NETWORK: 0, HARDWARE: 0, SOFTWARE: 0, ACCESS: 0 };
  for (const [cat, keywords] of Object.entries(KEYWORD_RULES)) {
    for (const kw of keywords) {
      if (lower.includes(kw)) scores[cat] += 2;
    }
  }
  let category = 'SOFTWARE';
  let max = 0;
  for (const [cat, score] of Object.entries(scores)) {
    if (score > max) {
      max = score;
      category = cat;
    }
  }
  const high = ['urgent', 'emergency', 'outage', 'security', 'critical', 'black', 'stopped', 'broken', 'production', 'cannot work', 'down'];
  const low = ['password', 'how to', 'inquiry', 'general', 'minor', 'feature', 'access request'];
  const priority = high.some(k => lower.includes(k)) ? 'HIGH' : (low.some(k => lower.includes(k)) ? 'LOW' : 'MEDIUM');
  return { category, priority, suggestedSolution: SOLUTIONS[category] };
}

async function getSeedUsers() {
  const fromDb = await idbGetCollection('users');
  if (fromDb && fromDb.length > 0) {
    const users = includeDemoAdmin(fromDb);
    localStorage.setItem('mern_demo_users', JSON.stringify(users));
    await idbSetCollection('users', users);
    return users;
  }
  const stored = localStorage.getItem('mern_demo_users');
  if (stored) {
    const parsed = includeDemoAdmin(JSON.parse(stored));
    localStorage.setItem('mern_demo_users', JSON.stringify(parsed));
    await idbSetCollection('users', parsed);
    return parsed;
  }
  const seed = [
    DEMO_ADMIN,
    { id: 'u2', name: 'Alex Support', email: 'alex.staff@helpdesk.com', password: 'staff123', role: 'IT_STAFF', department: 'IT Support Team', companyName: 'Acme Global Technologies', employeeIdCode: 'TECH-201', experience: '5 Years' },
    { id: 'u3', name: 'Sarah Engineer', email: 'sarah.staff@helpdesk.com', password: 'staff123', role: 'IT_STAFF', department: 'Network Operations', companyName: 'Acme Global Technologies', employeeIdCode: 'TECH-202', experience: '7 Years' },
    { id: 'u4', name: 'John Doe', email: 'john.doe@company.com', password: 'employee123', role: 'EMPLOYEE', department: 'Engineering', companyName: 'Acme Global Technologies', employeeIdCode: 'EMP-101' },
    { id: 'u5', name: 'Emily Davis', email: 'emily.davis@company.com', password: 'employee123', role: 'EMPLOYEE', department: 'Finance Operations', companyName: 'Acme Global Technologies', employeeIdCode: 'EMP-102' }
  ];
  await saveUsers(seed);
  return seed;
}

async function saveUsers(users) {
  localStorage.setItem('mern_demo_users', JSON.stringify(users));
  await idbSetCollection('users', users);
}

async function getSeedTickets() {
  const fromDb = await idbGetCollection('tickets');
  if (fromDb) {
    localStorage.setItem('mern_demo_tickets', JSON.stringify(fromDb));
    return fromDb;
  }
  const stored = localStorage.getItem('mern_demo_tickets');
  if (stored) {
    const parsed = JSON.parse(stored);
    await idbSetCollection('tickets', parsed);
    return parsed;
  }
  const now = Date.now();
  const seed = [
    {
      _id: 't101',
      ticketNumber: 101,
      title: 'Wi-Fi disconnects frequently in Conference Room B',
      description: 'My laptop keeps dropping the office Wi-Fi network connection whenever I move to meeting room 2B.',
      category: 'NETWORK',
      priority: 'MEDIUM',
      status: 'OPEN',
      contactInfo: 'Ext. 204 / 2nd Floor Room 2B',
      suggestedSolution: SOLUTIONS.NETWORK,
      employeeId: 'u4',
      employeeName: 'John Doe',
      assignedTo: null,
      assignedName: 'Unassigned',
      createdAt: new Date(now - 3600000 * 4).toISOString(),
      messages: []
    },
    {
      _id: 't102',
      ticketNumber: 102,
      title: 'Laptop screen remains black on startup',
      description: 'Pressing the power button turns on the keyboard backlight, but the monitor stays completely dark.',
      category: 'HARDWARE',
      priority: 'HIGH',
      status: 'IN_PROGRESS',
      contactInfo: 'Ext. 318 / 3rd Floor Desk 304',
      suggestedSolution: SOLUTIONS.HARDWARE,
      employeeId: 'u5',
      employeeName: 'Emily Davis',
      assignedTo: 'u2',
      assignedName: 'Alex Support',
      createdAt: new Date(now - 3600000 * 8).toISOString(),
      messages: [
        { _id: 'm1', senderId: 'u5', senderName: 'Emily Davis', message: 'I held the power button for 15 seconds, but the display is still blank.', createdAt: new Date(now - 3600000 * 7).toISOString() },
        { _id: 'm2', senderId: 'u2', senderName: 'Alex Support', message: 'Thanks Emily. I am bringing an external HDMI monitor to Desk 304 to test.', createdAt: new Date(now - 3600000 * 6).toISOString() }
      ]
    },
    {
      _id: 't103',
      ticketNumber: 103,
      title: 'Forgot company intranet password',
      description: 'Locked out of the internal portal after three failed login attempts this morning.',
      category: 'ACCESS',
      priority: 'LOW',
      status: 'RESOLVED',
      contactInfo: 'Ext. 204',
      suggestedSolution: SOLUTIONS.ACCESS,
      resolution: 'Reset corporate directory credentials and verified portal sign-in with user.',
      employeeId: 'u4',
      employeeName: 'John Doe',
      assignedTo: 'u3',
      assignedName: 'Sarah Engineer',
      createdAt: new Date(now - 3600000 * 24).toISOString(),
      messages: []
    }
  ];
  await saveTickets(seed);
  return seed;
}

async function saveTickets(tickets) {
  localStorage.setItem('mern_demo_tickets', JSON.stringify(tickets));
  await idbSetCollection('tickets', tickets);
}

async function getLocalEnquiries() {
  const fromDb = await idbGetCollection('enquiries');
  if (fromDb) {
    localStorage.setItem('mern_demo_enquiries', JSON.stringify(fromDb));
    return fromDb;
  }
  const stored = JSON.parse(localStorage.getItem('mern_demo_enquiries') || '[]');
  if (stored.length > 0) await idbSetCollection('enquiries', stored);
  return stored;
}

async function saveLocalEnquiries(list) {
  localStorage.setItem('mern_demo_enquiries', JSON.stringify(list));
  await idbSetCollection('enquiries', list);
}

async function request(path, options = {}) {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
    ...options
  });
  const contentType = res.headers.get('content-type') || '';
  if (!contentType.includes('application/json')) {
    throw new Error('BACKEND_UNAVAILABLE');
  }
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.message || 'Request failed');
  }
  return data;
}

export const api = {
  async login(email, password) {
    try {
      return await request('/auth/login', { method: 'POST', body: JSON.stringify({ email, password }) });
    } catch (err) {
      if (err.message !== 'BACKEND_UNAVAILABLE' && !err.message.includes('Failed to fetch')) throw err;
      const users = await getSeedUsers();
      const match = users.find(u => u.email.toLowerCase() === email.toLowerCase() && u.password === password);
      if (!match) throw new Error('Invalid email or password.');
      const { password: _pw, ...safe } = match;
      return { success: true, user: safe };
    }
  },

  async register(payload) {
    try {
      return await request('/auth/register', { method: 'POST', body: JSON.stringify(payload) });
    } catch (err) {
      if (err.message !== 'BACKEND_UNAVAILABLE' && !err.message.includes('Failed to fetch')) throw err;
      const users = await getSeedUsers();
      const email = String(payload.email || '').toLowerCase().trim();
      const pw = String(payload.password || '');
      if (pw.length < 8 || !/[A-Z]/.test(pw) || !/[a-z]/.test(pw)) {
        throw new Error('Password must be at least 8 characters and include 1 uppercase and 1 lowercase letter.');
      }
      if (users.some(u => u.email.toLowerCase() === email)) {
        throw new Error('An account with this email already exists.');
      }
      const role = ['EMPLOYEE', 'IT_STAFF', 'ADMIN'].includes(payload.role) ? payload.role : 'EMPLOYEE';
      const prefix = role === 'ADMIN' ? 'ADM' : (role === 'IT_STAFF' ? 'TECH' : 'EMP');
      const created = {
        id: 'u' + Date.now(),
        name: String(payload.name || '').trim(),
        email,
        password: payload.password,
        role,
        department: payload.department || (role === 'ADMIN' ? 'IT Operations' : 'General'),
        companyName: payload.companyName || 'Acme Global Technologies',
        employeeIdCode: `${prefix}-${Math.floor(100 + Math.random() * 900)}`
      };
      users.unshift(created);
      await saveUsers(users);
      const { password: _pw, ...safe } = created;
      return { success: true, user: safe };
    }
  },

  async analyzeProblem(description) {
    try {
      return await request('/tickets/analyze', { method: 'POST', body: JSON.stringify({ description }) });
    } catch {
      return classifyLocally(description);
    }
  },

  async getTickets(employeeId) {
    try {
      return await request(employeeId ? `/tickets?employeeId=${employeeId}` : '/tickets');
    } catch {
      const list = await getSeedTickets();
      return employeeId ? list.filter(t => t.employeeId === employeeId) : list;
    }
  },

  async getTicketById(id) {
    try {
      return await request(`/tickets/${id}`);
    } catch {
      return (await getSeedTickets()).find(t => t._id === id || String(t.ticketNumber) === String(id));
    }
  },

  async createTicket(payload) {
    try {
      return await request('/tickets', { method: 'POST', body: JSON.stringify(payload) });
    } catch {
      const list = await getSeedTickets();
      const nextNum = list.reduce((m, t) => Math.max(m, t.ticketNumber || 100), 100) + 1;
      const analysis = classifyLocally(payload.description);
      const item = {
        _id: 't' + Date.now(),
        ticketNumber: nextNum,
        ...payload,
        ...analysis,
        status: 'OPEN',
        assignedTo: null,
        assignedName: 'Unassigned',
        createdAt: new Date().toISOString(),
        messages: []
      };
      list.unshift(item);
      await saveTickets(list);
      return item;
    }
  },

  async updateTicketStatus(id, status, staffId) {
    try {
      return await request(`/tickets/${id}/status`, { method: 'PUT', body: JSON.stringify({ status, staffId }) });
    } catch {
      const list = await getSeedTickets();
      const t = list.find(x => x._id === id);
      if (t) {
        t.status = status;
        if (staffId) {
          const staff = (await getSeedUsers()).find(u => u.id === staffId);
          if (staff) {
            t.assignedTo = staff.id;
            t.assignedName = staff.name;
          }
        }
        await saveTickets(list);
      }
      return t;
    }
  },

  async rejectTicket(id, staffId, reason) {
    try {
      return await request(`/tickets/${id}/reject`, { method: 'POST', body: JSON.stringify({ staffId, reason }) });
    } catch {
      const list = await getSeedTickets();
      const t = list.find(x => x._id === id);
      if (t) {
        const staff = (await getSeedUsers()).find(u => u.id === staffId);
        t.assignedTo = null;
        t.assignedName = 'Unassigned';
        t.status = 'OPEN';
        t.messages.push({
          _id: 'm' + Date.now(),
          isSystem: true,
          senderName: staff ? staff.name : 'IT Technician',
          message: `[Technician re-route]: ${staff ? staff.name : 'IT Technician'} returned this ticket to the queue. Reason: ${reason}`,
          createdAt: new Date().toISOString()
        });
        await saveTickets(list);
      }
      return t;
    }
  },

  async addMessage(id, senderId, senderName, message) {
    try {
      return await request(`/tickets/${id}/messages`, {
        method: 'POST',
        body: JSON.stringify({ senderId, senderName, message })
      });
    } catch {
      const list = await getSeedTickets();
      const t = list.find(x => x._id === id);
      if (t) {
        t.messages.push({ _id: 'm' + Date.now(), senderId, senderName, message, createdAt: new Date().toISOString() });
        await saveTickets(list);
      }
      return t;
    }
  },

  async resolveTicket(id, resolution) {
    try {
      return await request(`/tickets/${id}/resolve`, { method: 'POST', body: JSON.stringify({ resolution }) });
    } catch {
      const list = await getSeedTickets();
      const t = list.find(x => x._id === id);
      if (t) {
        t.status = 'RESOLVED';
        t.resolution = resolution;
        await saveTickets(list);
      }
      return t;
    }
  },

  async getAdminStats() {
    try {
      return await request('/admin/stats');
    } catch {
      const list = await getSeedTickets();
      const categories = { NETWORK: 0, HARDWARE: 0, SOFTWARE: 0, ACCESS: 0 };
      const priorities = { LOW: 0, MEDIUM: 0, HIGH: 0 };
      list.forEach(t => {
        if (categories[t.category] !== undefined) categories[t.category] += 1;
        if (priorities[t.priority] !== undefined) priorities[t.priority] += 1;
      });
      return {
        total: list.length,
        open: list.filter(t => t.status === 'OPEN').length,
        inProgress: list.filter(t => t.status === 'IN_PROGRESS').length,
        resolved: list.filter(t => t.status === 'RESOLVED' || t.status === 'CLOSED').length,
        categories,
        priorities
      };
    }
  },

  async getUsers() {
    try {
      return await request('/users');
    } catch {
      return (await getSeedUsers()).map(({ password: _p, ...u }) => u);
    }
  },

  async createUser(payload) {
    try {
      return await request('/users', { method: 'POST', body: JSON.stringify(payload) });
    } catch {
      const users = await getSeedUsers();
      const created = { ...payload, id: 'u' + Date.now(), companyName: 'Acme Global Technologies' };
      users.unshift(created);
      await saveUsers(users);
      const { password: _p, ...safe } = created;
      return { success: true, user: safe };
    }
  },

  async updateUser(id, payload) {
    try {
      return await request(`/users/${id}`, { method: 'PUT', body: JSON.stringify(payload) });
    } catch {
      const users = await getSeedUsers();
      const idx = users.findIndex(u => u.id === id);
      if (idx !== -1) {
        if (users[idx].role === 'ADMIN') throw new Error('Administrator accounts cannot be edited.');
        users[idx] = { ...users[idx], ...payload };
        await saveUsers(users);
      }
      return { success: true, user: users[idx] };
    }
  },

  async deleteUser(id) {
    try {
      return await request(`/users/${id}`, { method: 'DELETE' });
    } catch {
      const allUsers = await getSeedUsers();
      const target = allUsers.find(u => u.id === id);
      if (target?.role === 'ADMIN') throw new Error('Administrator accounts cannot be deleted.');
      const users = allUsers.filter(u => u.id !== id);
      await saveUsers(users);
      return { success: true };
    }
  },

  async getEnquiries() {
    try {
      return await request('/enquiries');
    } catch {
      return await getLocalEnquiries();
    }
  },

  async createEnquiry(payload) {
    try {
      return await request('/enquiries', { method: 'POST', body: JSON.stringify(payload) });
    } catch {
      const list = await getLocalEnquiries();
      const item = { _id: 'e' + Date.now(), ...payload, status: 'PENDING', createdAt: new Date().toISOString() };
      list.unshift(item);
      await saveLocalEnquiries(list);
      return item;
    }
  },

  async updateEnquiryStatus(id, status) {
    try {
      return await request(`/enquiries/${id}/status`, { method: 'PUT', body: JSON.stringify({ status }) });
    } catch {
      const list = await getLocalEnquiries();
      const item = list.find(e => e._id === id);
      if (item) {
        item.status = status;
        await saveLocalEnquiries(list);
      }
      return item;
    }
  }
};
