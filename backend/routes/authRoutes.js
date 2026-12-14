const express = require('express');
const User = require('../models/User');
const { hashPassword } = require('../utils/aiClassifier');

const router = express.Router();

router.post('/login', async (req, res) => {
  try {
    const email = String(req.body.email || '').toLowerCase().trim();
    const password = String(req.body.password || '');

    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password are required.' });
    }

    const user = await User.findOne({ email });
    if (!user || user.passwordHash !== hashPassword(password)) {
      return res.status(401).json({ success: false, message: 'Invalid email or password.' });
    }

    res.json({ success: true, message: 'Login successful', user: user.toSafeJSON() });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Authentication error.' });
  }
});

router.post('/register', async (req, res) => {
  try {
    const name = String(req.body.name || '').trim();
    const email = String(req.body.email || '').toLowerCase().trim();
    const password = String(req.body.password || '');
    const requestedRole = String(req.body.role || 'EMPLOYEE').toUpperCase();
    const role = ['EMPLOYEE', 'IT_STAFF', 'ADMIN'].includes(requestedRole) ? requestedRole : 'EMPLOYEE';
    const department = String(req.body.department || (role === 'ADMIN' ? 'IT Operations' : 'General')).trim();
    const companyName = String(req.body.companyName || 'Acme Global Technologies').trim();

    if (!name || !email || password.length < 8 || !/[A-Z]/.test(password) || !/[a-z]/.test(password)) {
      return res.status(400).json({
        success: false,
        message: 'Username, email, and a password with 8+ characters, 1 uppercase, and 1 lowercase letter are required.'
      });
    }

    const existing = await User.findOne({ email });
    if (existing) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    const prefix = role === 'ADMIN' ? 'ADM' : (role === 'IT_STAFF' ? 'TECH' : 'EMP');
    const employeeIdCode = `${prefix}-${Math.floor(100 + Math.random() * 900)}`;

    const user = await User.create({
      name,
      email,
      passwordHash: hashPassword(password),
      role,
      department,
      companyName,
      employeeIdCode
    });

    res.status(201).json({ success: true, message: 'Account created.', user: user.toSafeJSON() });
  } catch (err) {
    res.status(500).json({ success: false, message: 'Registration failed.' });
  }
});

module.exports = router;
