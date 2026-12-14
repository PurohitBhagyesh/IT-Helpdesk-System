const express = require('express');
const mongoose = require('mongoose');
const Enquiry = require('../models/Enquiry');

const router = express.Router();

router.get('/', async (_req, res) => {
  try {
    const list = await Enquiry.find().sort({ createdAt: -1 });
    res.json(list);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load enquiries.' });
  }
});

router.post('/', async (req, res) => {
  try {
    const { senderId, senderName, senderEmail, senderRole, employeeIdCode, subject, message } = req.body;
    if (!subject || !message) {
      return res.status(400).json({ message: 'Subject and message are required.' });
    }

    const enquiry = await Enquiry.create({
      senderId: mongoose.Types.ObjectId.isValid(senderId) ? senderId : undefined,
      senderName: senderName || 'User',
      senderEmail: senderEmail || 'unknown@company.com',
      senderRole: senderRole || 'EMPLOYEE',
      employeeIdCode: employeeIdCode || '',
      subject: String(subject).trim(),
      message: String(message).trim()
    });

    res.status(201).json(enquiry);
  } catch (err) {
    res.status(400).json({ message: 'Failed to create enquiry.' });
  }
});

router.put('/:id/status', async (req, res) => {
  try {
    const requested = String(req.body.status || '').toUpperCase();
    const status = (requested === 'MARKED' || requested === 'RESOLVED') ? 'MARKED' : 'PENDING';
    const updated = await Enquiry.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true }
    );
    if (!updated) return res.status(404).json({ message: 'Enquiry not found.' });
    res.json(updated);
  } catch (err) {
    res.status(400).json({ message: 'Failed to update enquiry.' });
  }
});

module.exports = router;
