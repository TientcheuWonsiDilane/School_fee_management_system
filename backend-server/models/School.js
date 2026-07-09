import mongoose from 'mongoose';

const SchoolSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  address: { type: String, trim: true },
  phone: { type: String, trim: true },
  email: { type: String, trim: true, lowercase: true },
  headAccountant: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true // one head accountant per school constraint via reference
  },
  dateRegistered: { type: Date, default: Date.now },
  isActive: { type: Boolean, default: true }
});

// Ensure only one head accountant per school (secondary safety)
SchoolSchema.index({ headAccountant: 1 }, { unique: true });

const School = mongoose.model('School', SchoolSchema);
export default School;
