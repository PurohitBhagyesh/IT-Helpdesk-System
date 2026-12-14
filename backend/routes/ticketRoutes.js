const express = require('express');
const Ticket = require('../models/Ticket');
const User = require('../models/User');
const { analyzeProblem } = require('../utils/aiClassifier');

const router = express.Router();

// Real-time lexical classification preview
router.post('/analyze', (req, res) => {
  const analysis = analyzeProblem(req.body.description || '');
  res.json(analysis);
});

// Get all tickets or filter by employeeId
router.get('/', async (req, res) => {
  try {
    const filter = req.query.employeeId ? { employeeId: req.query.employeeId } : {};
    const tickets = await Ticket.find(filter).sort({ createdAt: -1 });
    res.json(tickets);
  } catch (err) {
    res.status(500).json({ message: 'Failed to load tickets.' });
  }
});

// Get single ticket by Mongo _id or numeric ticketNumber
router.get('/:id', async (req, res) => {
  try {
    const param = req.params.id;
    const ticket = /^\d+$/.test(param)
      ? await Ticket.findOne({ ticketNumber: Number(param) })
      : await Ticket.findById(param);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found.' });
    res.json(ticket);
  } catch (err) {
    res.status(404).json({ message: 'Ticket not found.' });
  }
});

// Create ticket with automatic classification
router.post('/', async (req, res) => {
  try {
    const { title, description, contactInfo, employeeId, employeeName } = req.body;
    if (!title || !description || !employeeId) {
      return res.status(400).json({ message: 'Title, description, and employeeId are required.' });
    }

    const analysis = analyzeProblem(description);
    const latest = await Ticket.findOne().sort({ ticketNumber: -1 });
    const nextNumber = latest ? latest.ticketNumber + 1 : 101;

    const ticket = await Ticket.create({
      ticketNumber: nextNumber,
      title: String(title).trim(),
      description: String(description).trim(),
      contactInfo: String(contactInfo || '').trim(),
      category: analysis.category,
      priority: analysis.priority,
      suggestedSolution: analysis.suggestedSolution,
      status: 'OPEN',
      employeeId,
      employeeName: employeeName || 'Employee'
    });

    res.status(201).json(ticket);
  } catch (err) {
    res.status(400).json({ message: 'Failed to create ticket.' });
  }
});

// Update status and/or assign technician
router.put('/:id/status', async (req, res) => {
  try {
    const { status, staffId } = req.body;
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found.' });

    if (status) ticket.status = status;
    if (staffId) {
      const staff = await User.findById(staffId);
      if (staff) {
        ticket.assignedTo = staff._id;
        ticket.assignedName = staff.name;
      }
    }

    await ticket.save();
    res.json(ticket);
  } catch (err) {
    res.status(400).json({ message: 'Failed to update status.' });
  }
});

// Decline / Re-route back to open queue
router.post('/:id/reject', async (req, res) => {
  try {
    const { staffId, reason } = req.body;
    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found.' });

    const staff = staffId ? await User.findById(staffId) : null;
    const staffName = staff ? staff.name : 'IT Technician';

    ticket.assignedTo = null;
    ticket.assignedName = 'Unassigned';
    ticket.status = 'OPEN';
    ticket.messages.push({
      senderId: staff ? staff._id : ticket.employeeId,
      senderName: staffName,
      isSystem: true,
      message: `[Technician re-route]: ${staffName} returned this ticket to the queue. Reason: ${reason || 'Reassigned'}`
    });

    await ticket.save();
    res.json(ticket);
  } catch (err) {
    res.status(400).json({ message: 'Failed to re-route ticket.' });
  }
});

// Add message to ticket thread
router.post('/:id/messages', async (req, res) => {
  try {
    const { senderId, senderName, message } = req.body;
    if (!message || !String(message).trim()) {
      return res.status(400).json({ message: 'Message cannot be empty.' });
    }

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found.' });

    ticket.messages.push({
      senderId,
      senderName: senderName || 'User',
      message: String(message).trim()
    });

    await ticket.save();
    res.status(201).json(ticket);
  } catch (err) {
    res.status(400).json({ message: 'Failed to send message.' });
  }
});

// Resolve ticket with final notes
router.post('/:id/resolve', async (req, res) => {
  try {
    const { resolution } = req.body;
    if (!resolution || !String(resolution).trim()) {
      return res.status(400).json({ message: 'Resolution notes are required.' });
    }

    const ticket = await Ticket.findById(req.params.id);
    if (!ticket) return res.status(404).json({ message: 'Ticket not found.' });

    ticket.status = 'RESOLVED';
    ticket.resolution = String(resolution).trim();

    await ticket.save();
    res.json(ticket);
  } catch (err) {
    res.status(400).json({ message: 'Failed to resolve ticket.' });
  }
});

module.exports = router;
