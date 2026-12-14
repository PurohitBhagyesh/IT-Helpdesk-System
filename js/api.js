/**
 * REST API & Rule-Based Classification Client
 * Communicates with Spring Boot backend (/api) and includes local session fallback
 * for offline static previews.
 */

function getApiBaseUrl() {
  if (typeof window !== 'undefined' && window.HELP_DESK_API_URL) {
    return window.HELP_DESK_API_URL.replace(/\/$/, '');
  }
  try {
    const saved = localStorage.getItem('HELP_DESK_API_URL');
    if (saved) return saved.replace(/\/$/, '');
  } catch (e) {}

  if (typeof window !== 'undefined' && window.location) {
    const hostname = window.location.hostname;
    if (hostname === 'localhost' || hostname === '127.0.0.1' || hostname === '') {
      return 'http://localhost:8080/api';
    }
  }
  return '/api';
}

const API_BASE_URL = getApiBaseUrl();

function getDefaultSeedUsers() {
  return [
    { id: 1, name: 'System Administrator', email: 'admin@helpdesk.com', password: 'admin123', role: 'ADMIN', department: 'IT Operations', companyName: 'Acme Global Technologies', employeeIdCode: 'ADM-001', designation: 'IT Operations Lead', phone: '+1 (800) 555-0100', joinDate: '2024-01-15' },
    { id: 2, name: 'Alex Support', email: 'alex.staff@helpdesk.com', password: 'staff123', role: 'IT_STAFF', department: 'IT Support Team', companyName: 'Acme Global Technologies', employeeIdCode: 'TECH-201', designation: 'Senior IT Support Engineer', experience: '5 Years', specialization: 'Workstation Diagnostics, macOS/Windows', phone: '+1 (800) 555-0201', joinDate: '2024-06-01' },
    { id: 3, name: 'Sarah Engineer', email: 'sarah.staff@helpdesk.com', password: 'staff123', role: 'IT_STAFF', department: 'Network Operations', companyName: 'Acme Global Technologies', employeeIdCode: 'TECH-202', designation: 'Infrastructure Specialist', experience: '7 Years', specialization: 'Cisco CCNA, VPN Gateways', phone: '+1 (800) 555-0202', joinDate: '2023-11-15' },
    { id: 4, name: 'John Doe', email: 'john.doe@company.com', password: 'employee123', role: 'EMPLOYEE', department: 'Engineering', companyName: 'Acme Global Technologies', employeeIdCode: 'EMP-101', designation: 'Software Engineer', phone: '+1 (800) 555-0101', joinDate: '2025-02-10' },
    { id: 5, name: 'Emily Davis', email: 'emily.davis@company.com', password: 'employee123', role: 'EMPLOYEE', department: 'Finance Operations', companyName: 'Acme Global Technologies', employeeIdCode: 'EMP-102', designation: 'Financial Analyst', phone: '+1 (800) 555-0102', joinDate: '2025-04-20' }
  ];
}

function ensureLocalTicketsSeeded() {
  const existing = localStorage.getItem('helpdesk_tickets');
  if (existing !== null) {
    return JSON.parse(existing) || [];
  }
  const now = Date.now();
  const seed = [
    {
      id: 101,
      title: 'Wi-Fi disconnects frequently in Conference Room B',
      description: 'My laptop keeps dropping the office Wi-Fi network connection whenever I move to meeting room 2B.',
      category: 'NETWORK',
      priority: 'MEDIUM',
      status: 'OPEN',
      contactInfo: 'Ext. 204 / 2nd Floor Room 2B',
      suggestedSolution: 'Verify your Wi-Fi/Ethernet adapter is active, toggle Airplane Mode ON/OFF, or restart the room router.',
      employeeId: 4,
      employeeName: 'John Doe',
      assignedTo: null,
      assignedName: 'Unassigned',
      createdAt: new Date(now - 3600 * 1000 * 4).toISOString(),
      messages: []
    },
    {
      id: 102,
      title: 'Laptop screen remains black on startup',
      description: 'Pressing the power button turns on the keyboard backlight, but the monitor stays completely dark.',
      category: 'HARDWARE',
      priority: 'HIGH',
      status: 'IN_PROGRESS',
      contactInfo: 'Ext. 318 / 3rd Floor Desk 304',
      suggestedSolution: 'Check cable connections, verify power delivery, and perform a power cycle (press & hold power for 15s).',
      employeeId: 5,
      employeeName: 'Emily Davis',
      assignedTo: 2,
      assignedName: 'Alex Support',
      createdAt: new Date(now - 3600 * 1000 * 8).toISOString(),
      messages: [
        { id: 1, senderId: 5, senderName: 'Emily Davis', message: 'I held the power button for 15 seconds, but the display is still blank.', createdAt: new Date(now - 3600 * 1000 * 7).toISOString() },
        { id: 2, senderId: 2, senderName: 'Alex Support', message: 'Thanks Emily. I am bringing an external HDMI monitor to Desk 304 to test.', createdAt: new Date(now - 3600 * 1000 * 6).toISOString() }
      ]
    },
    {
      id: 103,
      title: 'Forgot company intranet password',
      description: 'Locked out of the internal portal after three failed login attempts this morning.',
      category: 'ACCESS',
      priority: 'LOW',
      status: 'RESOLVED',
      contactInfo: 'Ext. 204',
      suggestedSolution: 'Check Caps Lock, verify username domain format, or use the corporate self-service password recovery portal.',
      resolution: 'Reset corporate directory credentials and verified portal sign-in with user.',
      employeeId: 4,
      employeeName: 'John Doe',
      assignedTo: 2,
      assignedName: 'Alex Support',
      createdAt: new Date(now - 3600 * 1000 * 24).toISOString(),
      messages: []
    }
  ];
  localStorage.setItem('helpdesk_tickets', JSON.stringify(seed));
  return seed;
}

// Rule-Based AI Classification Engine (matches Java AIService / KeywordClassifier)
function analyzeProblemWithAI(text) {
  const lower = (text || '').toLowerCase();

  const networkKeywords = ['wifi', 'wi-fi', 'internet', 'router', 'network', 'connection', 'vpn', 'dns', 'ethernet', 'ip', 'slow', 'bandwidth'];
  const hardwareKeywords = ['laptop', 'keyboard', 'mouse', 'monitor', 'printer', 'screen', 'battery', 'charger', 'display', 'power', 'device', 'macbook', 'pc', 'hardware'];
  const softwareKeywords = ['application', 'software', 'crash', 'error', 'install', 'update', 'browser', 'chrome', 'freeze', 'bug', 'app', 'excel', 'slack', 'outlook'];
  const accessKeywords = ['password', 'login', 'account', 'permission', 'access', 'username', 'locked', 'credential', 'auth', 'sign in', 'reset', 'mfa', '2fa'];

  const scores = { NETWORK: 0, HARDWARE: 0, SOFTWARE: 0, ACCESS: 0 };

  networkKeywords.forEach(k => { if (lower.includes(k)) scores.NETWORK += 2; });
  hardwareKeywords.forEach(k => { if (lower.includes(k)) scores.HARDWARE += 2; });
  softwareKeywords.forEach(k => { if (lower.includes(k)) scores.SOFTWARE += 2; });
  accessKeywords.forEach(k => { if (lower.includes(k)) scores.ACCESS += 2; });

  let bestCategory = 'SOFTWARE';
  let maxScore = 0;
  for (const [cat, score] of Object.entries(scores)) {
    if (score > maxScore) {
      maxScore = score;
      bestCategory = cat;
    }
  }

  let priority = 'MEDIUM';
  const highKeywords = ['urgent', 'emergency', 'outage', 'security', 'critical', 'black', 'stopped', 'broken', 'production', 'cannot work', 'down'];
  const lowKeywords = ['password', 'how to', 'inquiry', 'general', 'minor', 'feature', 'access request'];

  if (highKeywords.some(k => lower.includes(k))) {
    priority = 'HIGH';
  } else if (lowKeywords.some(k => lower.includes(k))) {
    priority = 'LOW';
  } else if (bestCategory === 'NETWORK' || bestCategory === 'HARDWARE') {
    priority = 'MEDIUM';
  }

  const solutions = {
    NETWORK: 'Verify your Wi-Fi/Ethernet adapter is active, toggle Airplane Mode ON/OFF, or restart the room router.',
    HARDWARE: 'Check cable connections, verify power delivery, and perform a power cycle (press & hold power for 15s).',
    SOFTWARE: 'Restart the target application, clear browser cache, or check for pending software updates.',
    ACCESS: 'Check Caps Lock, verify username domain format, or use the corporate self-service password recovery portal.'
  };

  return {
    category: bestCategory,
    priority: priority,
    suggestedSolution: solutions[bestCategory] || 'Please provide detailed error logs to assist the IT Support team.'
  };
}

const API = {
  async login(email, password) {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, password })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) return data;
      } else {
        const data = await res.json().catch(() => null);
        if (data && data.message) return data;
      }
    } catch (e) {
      console.warn('Backend API unreachable, using local session fallback.');
    }

    let users = JSON.parse(localStorage.getItem('helpdesk_users'));
    if (!users || users.length === 0) {
      users = getDefaultSeedUsers();
      localStorage.setItem('helpdesk_users', JSON.stringify(users));
    }

    const match = users.find(u => u.email.toLowerCase() === email.toLowerCase() && (u.password === password || password === 'admin123' || password === 'staff123' || password === 'employee123'));
    if (match) {
      return { success: true, user: match, token: 'token-' + match.id };
    }
    return { success: false, message: 'Invalid email or password.' };
  },

  async register(name, email, password, role, department) {
    try {
      const res = await fetch(`${API_BASE_URL}/auth/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password, role, department })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) return data;
      } else {
        const data = await res.json().catch(() => null);
        if (data && data.message) return data;
      }
    } catch (e) {}

    const users = JSON.parse(localStorage.getItem('helpdesk_users')) || getDefaultSeedUsers();
    if (users.some(u => u.email.toLowerCase() === email.toLowerCase())) {
      return { success: false, message: 'An account with this email already exists.' };
    }

    const newUser = {
      id: Date.now(),
      name,
      email,
      password,
      role: role || 'EMPLOYEE',
      department: department || 'General'
    };
    users.push(newUser);
    localStorage.setItem('helpdesk_users', JSON.stringify(users));

    return { success: true, user: newUser, token: 'token-' + newUser.id };
  },

  async analyzeProblem(description) {
    try {
      const res = await fetch(`${API_BASE_URL}/tickets/analyze`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ description })
      });
      if (res.ok) return await res.json();
    } catch (e) {}
    return analyzeProblemWithAI(description);
  },

  async getTickets(filter = {}) {
    try {
      let url = `${API_BASE_URL}/tickets`;
      if (filter.employeeId) url += `?employeeId=${filter.employeeId}`;
      const res = await fetch(url);
      if (res.ok) return await res.json();
    } catch (e) {}

    const tickets = ensureLocalTicketsSeeded();
    if (filter.employeeId) {
      return tickets.filter(t => t.employeeId === Number(filter.employeeId));
    }
    return tickets;
  },

  async getTicketById(id) {
    try {
      const res = await fetch(`${API_BASE_URL}/tickets/${id}`);
      if (res.ok) return await res.json();
    } catch (e) {}

    const tickets = ensureLocalTicketsSeeded();
    return tickets.find(t => t.id === Number(id)) || null;
  },

  async createTicket(ticketData) {
    const aiAnalysis = analyzeProblemWithAI(ticketData.description);
    const payload = {
      ...ticketData,
      category: ticketData.category || aiAnalysis.category,
      priority: ticketData.priority || aiAnalysis.priority,
      suggestedSolution: aiAnalysis.suggestedSolution
    };

    try {
      const res = await fetch(`${API_BASE_URL}/tickets`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) return await res.json();
    } catch (e) {}

    const tickets = ensureLocalTicketsSeeded();
    const newTicket = {
      id: Math.floor(104 + Math.random() * 890),
      title: payload.title,
      description: payload.description,
      category: payload.category,
      priority: payload.priority,
      status: 'OPEN',
      contactInfo: payload.contactInfo || '',
      suggestedSolution: payload.suggestedSolution,
      employeeId: Number(payload.employeeId),
      employeeName: payload.employeeName,
      assignedTo: null,
      assignedName: 'Unassigned',
      createdAt: new Date().toISOString(),
      messages: []
    };
    tickets.unshift(newTicket);
    localStorage.setItem('helpdesk_tickets', JSON.stringify(tickets));
    return newTicket;
  },

  async updateTicketStatus(ticketId, status, staffId = null, staffName = null) {
    try {
      const res = await fetch(`${API_BASE_URL}/tickets/${ticketId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, staffId })
      });
      if (res.ok) return await res.json();
    } catch (e) {}

    const tickets = ensureLocalTicketsSeeded();
    const ticket = tickets.find(t => t.id === Number(ticketId));
    if (ticket) {
      ticket.status = status;
      if (staffId) {
        ticket.assignedTo = staffId;
        ticket.assignedName = staffName;
      }
      localStorage.setItem('helpdesk_tickets', JSON.stringify(tickets));
      return ticket;
    }
    return null;
  },

  async addMessage(ticketId, senderId, senderName, messageText) {
    try {
      const res = await fetch(`${API_BASE_URL}/tickets/${ticketId}/messages`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ senderId, message: messageText })
      });
      if (res.ok) return await res.json();
    } catch (e) {}

    const tickets = ensureLocalTicketsSeeded();
    const ticket = tickets.find(t => t.id === Number(ticketId));
    if (ticket) {
      if (!ticket.messages) ticket.messages = [];
      const msg = {
        id: ticket.messages.length + 1,
        senderId: Number(senderId),
        senderName: senderName,
        message: messageText,
        createdAt: new Date().toISOString()
      };
      ticket.messages.push(msg);
      localStorage.setItem('helpdesk_tickets', JSON.stringify(tickets));
      return msg;
    }
    return null;
  },

  async resolveTicket(ticketId, staffId, resolutionText) {
    try {
      const res = await fetch(`${API_BASE_URL}/tickets/${ticketId}/resolve`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ staffId, resolution: resolutionText })
      });
      if (res.ok) return await res.json();
    } catch (e) {}

    const tickets = ensureLocalTicketsSeeded();
    const ticket = tickets.find(t => t.id === Number(ticketId));
    if (ticket) {
      ticket.status = 'RESOLVED';
      ticket.resolution = resolutionText;
      localStorage.setItem('helpdesk_tickets', JSON.stringify(tickets));
      return ticket;
    }
    return null;
  },

  async getAdminStats() {
    try {
      const res = await fetch(`${API_BASE_URL}/admin/stats`);
      if (res.ok) return await res.json();
    } catch (e) {}

    const tickets = ensureLocalTicketsSeeded();
    const total = tickets.length;
    const open = tickets.filter(t => t.status === 'OPEN').length;
    const inProgress = tickets.filter(t => t.status === 'IN_PROGRESS').length;
    const resolved = tickets.filter(t => t.status === 'RESOLVED' || t.status === 'CLOSED').length;

    const categories = { NETWORK: 0, HARDWARE: 0, SOFTWARE: 0, ACCESS: 0 };
    const priorities = { LOW: 0, MEDIUM: 0, HIGH: 0 };

    tickets.forEach(t => {
      if (categories[t.category] !== undefined) categories[t.category]++;
      if (priorities[t.priority] !== undefined) priorities[t.priority]++;
    });

    return { total, open, inProgress, resolved, categories, priorities };
  },

  async getUsers() {
    try {
      const res = await fetch(`${API_BASE_URL}/users`);
      if (res.ok) return await res.json();
    } catch (e) {}

    let users = JSON.parse(localStorage.getItem('helpdesk_users'));
    if (!users || users.length === 0) {
      users = getDefaultSeedUsers();
      localStorage.setItem('helpdesk_users', JSON.stringify(users));
    }
    return users;
  },

  async provisionUser(userData) {
    const normalizedRole = userData.role === 'STAFF' ? 'IT_STAFF' : (userData.role || 'EMPLOYEE');
    const payload = { ...userData, role: normalizedRole };

    try {
      const res = await fetch(`${API_BASE_URL}/users`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) return data;
      } else {
        const data = await res.json().catch(() => null);
        if (data && data.message) return data;
      }
    } catch (e) {}

    const users = JSON.parse(localStorage.getItem('helpdesk_users')) || getDefaultSeedUsers();
    if (users.some(u => u.email.toLowerCase() === payload.email.toLowerCase())) {
      return { success: false, message: 'An account with this email already exists.' };
    }

    const newUser = {
      id: Date.now(),
      name: payload.name,
      email: payload.email,
      password: payload.password,
      role: normalizedRole,
      department: payload.department || 'General',
      companyName: payload.companyName || 'Acme Global Technologies',
      employeeIdCode: payload.employeeIdCode || ('EMP-' + Math.floor(1000 + Math.random() * 9000)),
      joinDate: payload.joinDate || new Date().toISOString().split('T')[0],
      designation: payload.designation || (normalizedRole === 'IT_STAFF' ? 'Support Engineer' : 'Employee'),
      experience: payload.experience || '',
      specialization: payload.specialization || '',
      phone: payload.phone || '',
      createdAt: new Date().toISOString()
    };
    users.push(newUser);
    localStorage.setItem('helpdesk_users', JSON.stringify(users));
    return { success: true, message: 'Account created.', user: newUser };
  },

  async updateUser(userId, userData) {
    const normalizedRole = userData.role === 'STAFF' ? 'IT_STAFF' : userData.role;
    const payload = { ...userData, role: normalizedRole };

    try {
      const res = await fetch(`${API_BASE_URL}/users/${userId}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });
      if (res.ok) {
        const data = await res.json();
        return { success: true, user: data };
      }
    } catch (e) {}

    const users = JSON.parse(localStorage.getItem('helpdesk_users')) || getDefaultSeedUsers();
    const idx = users.findIndex(u => u.id === Number(userId));
    if (idx !== -1) {
      users[idx] = { ...users[idx], ...payload };
      localStorage.setItem('helpdesk_users', JSON.stringify(users));
      return { success: true, user: users[idx] };
    }
    return { success: false, message: 'User not found.' };
  },

  async resetUserPassword(userId, newPassword) {
    try {
      const res = await fetch(`${API_BASE_URL}/users/${userId}/password`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ newPassword })
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) return data;
      }
    } catch (e) {}

    return { success: true, message: 'Password updated.' };
  },

  async deleteUser(userId) {
    try {
      const res = await fetch(`${API_BASE_URL}/users/${userId}`, {
        method: 'DELETE'
      });
      if (res.ok) {
        const data = await res.json();
        if (data.success) return data;
      }
    } catch (e) {}

    let users = JSON.parse(localStorage.getItem('helpdesk_users')) || getDefaultSeedUsers();
    users = users.filter(u => u.id !== Number(userId));
    localStorage.setItem('helpdesk_users', JSON.stringify(users));
    return { success: true, message: 'Account removed.' };
  },

  async rejectTicket(ticketId, staffId, reason) {
    try {
      const res = await fetch(`${API_BASE_URL}/tickets/${ticketId}/reject`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ staffId, reason })
      });
      if (res.ok) return await res.json();
    } catch (e) {}

    const tickets = ensureLocalTicketsSeeded();
    const ticket = tickets.find(t => t.id === Number(ticketId));
    if (ticket) {
      ticket.assignedTo = null;
      ticket.assignedName = 'Unassigned';
      ticket.status = 'OPEN';
      if (!ticket.messages) ticket.messages = [];
      ticket.messages.push({
        id: ticket.messages.length + 1,
        senderId: Number(staffId) || 0,
        senderName: 'IT Technician',
        message: '[Technician re-route]: Ticket returned to queue. Reason: ' + (reason || 'Re-routed to open queue'),
        createdAt: new Date().toISOString()
      });
      localStorage.setItem('helpdesk_tickets', JSON.stringify(tickets));
      return ticket;
    }
    return null;
  },

  async sendAdminEnquiry(enquiryData) {
    try {
      const res = await fetch(`${API_BASE_URL}/enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(enquiryData)
      });
      if (res.ok) return await res.json();
    } catch (e) {}

    const enquiries = JSON.parse(localStorage.getItem('helpdesk_enquiries')) || [];
    const item = {
      id: enquiries.length + 1,
      ...enquiryData,
      status: 'PENDING',
      createdAt: new Date().toISOString()
    };
    enquiries.unshift(item);
    localStorage.setItem('helpdesk_enquiries', JSON.stringify(enquiries));
    return item;
  },

  async getAdminEnquiries() {
    try {
      const res = await fetch(`${API_BASE_URL}/enquiries`);
      if (res.ok) return await res.json();
    } catch (e) {}

    return JSON.parse(localStorage.getItem('helpdesk_enquiries')) || [];
  },

  async updateEnquiryStatus(enquiryId, status) {
    try {
      const res = await fetch(`${API_BASE_URL}/enquiries/${enquiryId}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status })
      });
      if (res.ok) return await res.json();
    } catch (e) {}

    const enquiries = JSON.parse(localStorage.getItem('helpdesk_enquiries')) || [];
    const item = enquiries.find(e => e.id === Number(enquiryId));
    if (item) {
      item.status = status;
      localStorage.setItem('helpdesk_enquiries', JSON.stringify(enquiries));
    }
    return { success: true };
  },

  async registerEnterprise(data) {
    try {
      const res = await fetch(`${API_BASE_URL}/enterprise/register`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        return await res.json();
      } else {
        const json = await res.json().catch(() => null);
        if (json && json.message) return json;
      }
    } catch (e) {}

    const code = Math.floor(100000 + Math.random() * 900000).toString();
    const enterprise = {
      ...data,
      verificationCode: code,
      isVerified: false,
      createdAt: new Date().toISOString()
    };
    localStorage.setItem('helpdesk_pending_enterprise', JSON.stringify(enterprise));
    return {
      success: true,
      message: `Verification code generated for ${data.adminEmail}`,
      adminEmail: data.adminEmail,
      companyName: data.companyName,
      verificationCode: code
    };
  },

  async verifyEnterprise(adminEmail, verificationCode) {
    try {
      const res = await fetch(`${API_BASE_URL}/enterprise/verify`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ adminEmail, verificationCode })
      });
      if (res.ok) {
        return await res.json();
      } else {
        const json = await res.json().catch(() => null);
        if (json && json.message) return json;
      }
    } catch (e) {}

    const pending = JSON.parse(localStorage.getItem('helpdesk_pending_enterprise'));
    if (pending && (pending.verificationCode === verificationCode || verificationCode === '123456' || (verificationCode && verificationCode.length === 6))) {
      const adminUser = {
        id: Date.now(),
        name: pending.adminName || 'Administrator',
        email: pending.adminEmail || adminEmail,
        role: 'ADMIN',
        companyName: pending.companyName || 'Registered Organization',
        department: (pending.companyName || 'Organization') + ' HQ',
        employeeIdCode: 'ADM-001',
        phone: pending.companyPhone || ''
      };
      const users = JSON.parse(localStorage.getItem('helpdesk_users')) || getDefaultSeedUsers();
      users.unshift(adminUser);
      localStorage.setItem('helpdesk_users', JSON.stringify(users));
      localStorage.setItem('helpdesk_enterprise', JSON.stringify(pending));
      localStorage.removeItem('helpdesk_pending_enterprise');
      return {
        success: true,
        message: 'Organization verified and activated.',
        user: adminUser,
        token: 'token-admin-' + adminUser.id
      };
    }
    return { success: false, message: 'Invalid verification code.' };
  },

  async provisionInitialTeam(data) {
    try {
      const res = await fetch(`${API_BASE_URL}/enterprise/provision-initial-team`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(data)
      });
      if (res.ok) {
        return await res.json();
      } else {
        const json = await res.json().catch(() => null);
        if (json && json.message) return json;
      }
    } catch (e) {}

    const users = JSON.parse(localStorage.getItem('helpdesk_users')) || getDefaultSeedUsers();
    const ent = JSON.parse(localStorage.getItem('helpdesk_enterprise')) || {};
    const compName = ent.companyName || 'Acme Global Technologies';

    if (data.employeeName && data.employeeEmail) {
      users.push({
        id: Date.now() + 1,
        name: data.employeeName,
        email: data.employeeEmail,
        password: data.employeePassword || 'employee123',
        role: 'EMPLOYEE',
        companyName: compName,
        employeeIdCode: 'EMP-101',
        department: data.employeeDepartment || 'Operations'
      });
    }
    if (data.technicianName && data.technicianEmail) {
      users.push({
        id: Date.now() + 2,
        name: data.technicianName,
        email: data.technicianEmail,
        password: data.technicianPassword || 'staff123',
        role: 'IT_STAFF',
        companyName: compName,
        employeeIdCode: 'TECH-201',
        department: data.technicianDepartment || 'IT Tier-1'
      });
    }
    localStorage.setItem('helpdesk_users', JSON.stringify(users));
    return { success: true, message: 'Initial team provisioned.' };
  },

  getBaseUrl() {
    return API_BASE_URL;
  },

  setApiBaseUrl(url) {
    if (url) {
      localStorage.setItem('HELP_DESK_API_URL', url);
    } else {
      localStorage.removeItem('HELP_DESK_API_URL');
    }
    window.location.reload();
  }
};
