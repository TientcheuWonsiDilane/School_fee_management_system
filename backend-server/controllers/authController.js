import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import User from '../models/User.js';
import { JWT_SECRET } from '../middlewares/auth.js';

const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

// Generate JWT
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role, email: user.email },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
};

// @route   POST /api/auth/login
// @desc    Login any user by email/password
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    if (!user.isActive) {
      return res.status(403).json({ message: 'Account deactivated. Contact admin.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    const token = generateToken(user);

    res.json({
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        matricule: user.matricule,
        staffId: user.staffId,
        bankBranch: user.bankBranch,
        department: user.department,
        studentClass: user.studentClass,
        totalFees: user.totalFees,
        feesPaid: user.feesPaid,
        defaultPassword: user.defaultPassword,
        isHeadAccountant: user.isHeadAccountant
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   POST /api/auth/register/student
// @desc    Admin registers a student with default password 000000
export const registerStudent = async (req, res) => {
  try {
    const { fullName, email, matricule, department, studentClass, totalFees } = req.body;
    if (!fullName || !email || !matricule || !department || !studentClass || !totalFees) {
      return res.status(400).json({ message: 'All fields are required (department, class, name, email, matricule, fees)' });
    }

    const existingUser = await User.findOne({ $or: [{ email }, { matricule }] });
    if (existingUser) {
      return res.status(400).json({ message: 'Student with this email or matricule already exists' });
    }

    const user = await User.create({
      fullName,
      email: email.toLowerCase().trim(),
      password: await hashPassword('000000'),
      role: 'student',
      matricule,
      department,
      studentClass,
      totalFees: Number(totalFees),
      feesPaid: 0,
      defaultPassword: true
    });

    res.status(201).json({
      message: 'Student registered successfully with default password 000000',
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        matricule: user.matricule,
        department: user.department,
        studentClass: user.studentClass,
        totalFees: user.totalFees
      }
    });
  } catch (error) {
    console.error('Register student error:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @route   POST /api/auth/register/bank
// @desc    Register bank staff (by admin or self)
export const registerBankStaff = async (req, res) => {
  try {
    const { fullName, email, staffId, bankBranch, password } = req.body;
    if (!fullName || !email || !staffId || !bankBranch || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const existingUser = await User.findOne({ $or: [{ email }, { staffId }] });
    if (existingUser) {
      return res.status(400).json({ message: 'Staff with this email or ID already exists' });
    }

    const user = await User.create({
      fullName,
      email: email.toLowerCase().trim(),
      password: await hashPassword(password),
      role: 'bank',
      staffId,
      bankBranch
    });

    const token = generateToken(user);

    res.status(201).json({
      message: 'Bank staff registered successfully',
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        staffId: user.staffId,
        bankBranch: user.bankBranch
      }
    });
  } catch (error) {
    console.error('Register bank staff error:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @route   POST /api/auth/register/accountant
// @desc    Register accountant (by admin or self)
export const registerAccountant = async (req, res) => {
  try {
    const { fullName, email, staffId, office, password, isHeadAccountant } = req.body;
    if (!fullName || !email || !staffId || !office || !password) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    const existingUser = await User.findOne({ $or: [{ email }, { staffId }] });
    if (existingUser) {
      return res.status(400).json({ message: 'Accountant with this email or ID already exists' });
    }

    const user = await User.create({
      fullName,
      email: email.toLowerCase().trim(),
      password: await hashPassword(password),
      role: isHeadAccountant ? 'admin' : 'accountant',
      staffId,
      office,
      isHeadAccountant: !!isHeadAccountant
    });

    const token = generateToken(user);

    res.status(201).json({
      message: 'Accountant registered successfully',
      token,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        staffId: user.staffId,
        office: user.office,
        isHeadAccountant: user.isHeadAccountant
      }
    });
  } catch (error) {
    console.error('Register accountant error:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @route   POST /api/auth/change-password
// @desc    Change password (for first login or voluntary)
export const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const userId = req.user.id;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current and new password are required' });
    }

    if (newPassword.length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    user.password = await hashPassword(newPassword);
    user.defaultPassword = false;
    await user.save();

    res.json({ message: 'Password changed successfully' });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   GET /api/auth/me
// @desc    Get current user profile
export const getMe = async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    res.json({ user });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
