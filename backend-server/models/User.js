import mongoose from 'mongoose';
import bcrypt from 'bcrypt';

const UserSchema = new mongoose.Schema({
  fullName: { type: String, required: true, trim: true },
  email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  password: { type: String, required: true },
  role: {
    type: String,
    enum: ['student', 'bank', 'accountant', 'admin'],
    required: true
  },
  matricule: { type: String, sparse: true, unique: true },
  staffId: { type: String, sparse: true, unique: true },
  bankBranch: { type: String },
  office: { type: String },
  department: { type: String },          // e.g. "Software Engineering"
  studentClass: { type: String },        // e.g. "Level 100"
  totalFees: { type: Number, default: 0 },
  feesPaid: { type: Number, default: 0 },
  defaultPassword: { type: Boolean, default: false },
  isHeadAccountant: { type: Boolean, default: false },
  isActive: { type: Boolean, default: true },
  school: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'School',
    default: null
  },
  dateRegistered: { type: Date, default: Date.now }
});

UserSchema.methods.comparePassword = async function (candidatePassword) {
  return bcrypt.compare(candidatePassword, this.password);
};

const User = mongoose.model('User', UserSchema);
export default User;
