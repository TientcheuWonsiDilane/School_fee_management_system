import mongoose from 'mongoose';

const PaymentSchema = new mongoose.Schema({
  student: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  matricule: { type: String, required: true },
  studentName: { type: String, required: true },
  studentClass: { type: String },
  department: { type: String },
  amount: { type: Number, required: true },
  bankRef: { type: String, required: true, unique: true },
  bankStaff: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  bankStaffName: { type: String },
  bankBranch: { type: String },
  school: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'School',
    default: null
  },
  receiptNumber: { type: String, unique: true },
  verifiedByAccountant: { type: Boolean, default: false },
  verifiedAt: { type: Date },
  paymentDate: { type: Date, default: Date.now },
  academicYear: { type: String, default: '2025/2026' }
});

// Auto-generate receipt number before save
PaymentSchema.pre('save', async function () {
  if (!this.receiptNumber) {
    const dateStr = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.floor(Math.random() * 9999).toString().padStart(4, '0');
    this.receiptNumber = `RCP-${dateStr}-${random}`;
  }
});

const Payment = mongoose.model('Payment', PaymentSchema);
export default Payment;
