const express = require('express');
const User = require('../models/User');
const { hashPassword } = require('../utils/aiClassifier');

const router = express.Router();

router.get('/', async (_req, res) => {
  try {
    const users = await User.find().sort({ createdAt: -1 });
    res.json(users.map(u => u.toSafeJSON()));
  } catch (err) {
    res.status(500).json({ message: 'Failed to load users.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { name, email, password, role, department, employeeIdCode, designation, experience, phone } = req.body;
    if (!name || !email || !password || password.length < 6) {
      return res.status(400).json({ success: false, message: 'Name, email, and 6+ character password are required.' });
    }

    const cleanEmail = String(email).toLowerCase().trim();
    const exists = await User.findOne({ email: cleanEmail });
    if (exists) {
      return res.status(400).json({ success: false, message: 'An account with this email already exists.' });
    }

    const user = await User.create({
      name: String(name).trim(),
      email: cleanEmail,
      passwordHash: hashPassword(password),
      role: ['EMPLOYEE', 'IT_STAFF', 'ADMIN'].includes(role) ? role : 'EMPLOYEE',
      department: department || 'General',
      employeeIdCode: employeeIdCode || '',
      designation: designation || '',
      experience: experience || '',
      phone: phone || ''
    });

    res.status(201).json({ success: true, user: user.toSafeJSON() });
  } catch (err) {
    res.status(400).json({ success: false, message: 'Failed to create user.' });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { name, email, role, department, employeeIdCode, designation, experience, phone, password } = req.body;
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    if (user.role === 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Administrator accounts cannot be edited.' });
    }
    if (role === 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Accounts cannot be promoted to administrator.' });
    }

    if (name) user.name = String(name).trim();
    if (email) user.email = String(email).toLowerCase().trim();
    if (role && ['EMPLOYEE', 'IT_STAFF', 'ADMIN'].includes(role)) user.role = role;
    if (department !== undefined) user.department = department;
    if (employeeIdCode !== undefined) user.employeeIdCode = employeeIdCode;
    if (designation !== undefined) user.designation = designation;
    if (experience !== undefined) user.experience = experience;
    if (phone !== undefined) user.phone = phone;
    if (password && String(password).length >= 6) user.passwordHash = hashPassword(password);

    await user.save();
    res.json({ success: true, user: user.toSafeJSON() });
  } catch (err) {
    res.status(400).json({ success: false, message: 'Failed to update user.' });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ success: false, message: 'User not found.' });
    if (user.role === 'ADMIN') {
      return res.status(403).json({ success: false, message: 'Administrator accounts cannot be deleted.' });
    }

    await user.deleteOne();
    res.json({ success: true, message: 'User deleted.' });
  } catch (err) {
    res.status(400).json({ success: false, message: 'Failed to delete user.' });
  }
});

module.exports = router;
