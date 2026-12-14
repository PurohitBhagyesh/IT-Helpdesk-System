const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
    role: { type: String, enum: ['EMPLOYEE', 'IT_STAFF', 'ADMIN'], default: 'EMPLOYEE' },
    department: { type: String, default: 'General', trim: true },
    companyName: { type: String, default: 'Acme Global Technologies', trim: true },
    employeeIdCode: { type: String, default: '', trim: true },
    designation: { type: String, default: '', trim: true },
    experience: { type: String, default: '', trim: true },
    phone: { type: String, default: '', trim: true }
  },
  { timestamps: true }
);

userSchema.methods.toSafeJSON = function () {
  return {
    id: this._id.toString(),
    name: this.name,
    email: this.email,
    role: this.role,
    department: this.department,
    companyName: this.companyName,
    employeeIdCode: this.employeeIdCode,
    designation: this.designation,
    experience: this.experience,
    phone: this.phone,
    createdAt: this.createdAt
  };
};

module.exports = mongoose.model('User', userSchema);
