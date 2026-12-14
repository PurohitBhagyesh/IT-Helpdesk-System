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

module.exports = router;
