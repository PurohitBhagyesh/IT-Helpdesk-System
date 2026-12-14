const mongoose = require('mongoose');

const enquirySchema = new mongoose.Schema(
  {
    senderId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    senderName: { type: String, required: true, trim: true },
    senderEmail: { type: String, required: true, trim: true },
    senderRole: { type: String, required: true },
    employeeIdCode: { type: String, default: '', trim: true },
    subject: { type: String, required: true, trim: true, maxlength: 200 },
    message: { type: String, required: true, trim: true, maxlength: 2000 },
    status: { type: String, enum: ['PENDING', 'MARKED', 'RESOLVED'], default: 'PENDING' }
  },
  { timestamps: true }
);

module.exports = mongoose.model('Enquiry', enquirySchema);
