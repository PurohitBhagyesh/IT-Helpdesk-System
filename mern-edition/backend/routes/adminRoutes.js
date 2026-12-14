const express = require('express');
const Ticket = require('../models/Ticket');

const router = express.Router();

router.get('/stats', async (_req, res) => {
  try {
    const tickets = await Ticket.find();
    const total = tickets.length;
    const open = tickets.filter(t => t.status === 'OPEN').length;
    const inProgress = tickets.filter(t => t.status === 'IN_PROGRESS').length;
    const resolved = tickets.filter(t => t.status === 'RESOLVED' || t.status === 'CLOSED').length;

    const categories = { NETWORK: 0, HARDWARE: 0, SOFTWARE: 0, ACCESS: 0 };
    const priorities = { LOW: 0, MEDIUM: 0, HIGH: 0 };

    for (const t of tickets) {
      if (categories[t.category] !== undefined) categories[t.category] += 1;
      if (priorities[t.priority] !== undefined) priorities[t.priority] += 1;
    }

    res.json({ total, open, inProgress, resolved, categories, priorities });
  } catch (err) {
    res.status(500).json({ message: 'Failed to compute stats.' });
  }
});

module.exports = router;
