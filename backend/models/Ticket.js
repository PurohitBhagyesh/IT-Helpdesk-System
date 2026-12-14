const mongoose = require('mongoose');

const messageSubSchema = new mongoose.Schema(
  {
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    senderName: { type: String, required: true },
    message: { type: String, required: true, maxlength: 1000 },
    isSystem: { type: Boolean, default: false },
    createdAt: { type: Date, default: Date.now }
  },
  { _id: true }
);

const ticketSchema = new mongoose.Schema(
  {
    ticketNumber: { type: Number, required: true, unique: true },
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, required: true, trim: true, maxlength: 2000 },
    category: {
      type: String,
      enum: ['NETWORK', 'HARDWARE', 'SOFTWARE', 'ACCESS'],
      default: 'SOFTWARE'
    },
    priority: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH'],
      default: 'MEDIUM'
    },
    status: {
      type: String,
      enum: ['OPEN', 'IN_PROGRESS', 'RESOLVED', 'CLOSED'],
      default: 'OPEN'
    },
    suggestedSolution: { type: String, default: '' },
    contactInfo: { type: String, default: '', trim: true },
    resolution: { type: String, default: '' },
    employeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    employeeName: { type: String, required: true },
    assignedTo: { type: mongoose.Schema.Types.ObjectId, ref: 'User', default: null },
    assignedName: { type: String, default: 'Unassigned' },
    messages: [messageSubSchema]
  },
  { timestamps: true }
);

module.exports = mongoose.model('Ticket', ticketSchema);
