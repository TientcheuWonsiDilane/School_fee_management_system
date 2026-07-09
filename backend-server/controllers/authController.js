import jwt from 'jsonwebtoken';
import bcrypt from 'bcrypt';
import User from '../models/User.js';
import School from '../models/School.js';
import { JWT_SECRET } from '../middlewares/auth.js';

const hashPassword = async (password) => {
  const salt = await bcrypt.genSalt(10);
  return bcrypt.hash(password, salt);
};

// Default passwords
const DEFAULT_PASSWORD_STUDENT = '00000';
const DEFAULT_PASSWORD_STAFF = '12345';

// Generate JWT
const generateToken = (user) => {
  return jwt.sign(
    { id: user._id, role: user.role, email: user.email, school: user.school },
    JWT_SECRET,
    { expiresIn: '30d' }
  );
};

// Helper to build user response object
const buildUserResponse = (user) => ({
  id: user._id,
  fullName: user.fullName,
  email: user.email,
  role: user.role,
  matricule: user.matricule,
  staffId: user.staffId,
  bankBranch: user.bankBranch,
  office: user.office,
  department: user.department,
  studentClass: user.studentClass,
  totalFees: user.totalFees,
  feesPaid: user.feesPaid,
  defaultPassword: user.defaultPassword,
  isHeadAccountant: user.isHeadAccountant,
  school: user.school
});

// @route   POST /api/auth/login
// @desc    Login any user by email/password
export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() }).populate('school', 'name');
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
      user: buildUserResponse(user)
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   POST /api/auth/register/head-accountant
// @desc    Register a school and its head accountant simultaneously (public)
export const registerHeadAccountant = async (req, res) => {
  try {
    const {
      fullName,
      email,
      staffId,
      password,
      schoolName,
      schoolAddress,
      schoolPhone,
      schoolEmail
    } = req.body;

    if (!fullName || !email || !staffId || !password || !schoolName) {
      return res.status(400).json({
        message: 'Full name, email, staff ID, password, and school name are required'
      });
    }

    if (password.length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(400).json({ message: 'An account with this email already exists' });
    }

    const existingStaff = await User.findOne({ staffId });
    if (existingStaff) {
      return res.status(400).json({ message: 'An account with this staff ID already exists' });
    }

    const existingSchool = await School.findOne({ name: schoolName.trim() });
    if (existingSchool) {
      return res.status(400).json({ message: 'A school with this name is already registered. Each school can only have one head accountant.' });
    }

    const user = await User.create({
      fullName,
      email: email.toLowerCase().trim(),
      password: await hashPassword(password),
      role: 'admin',
      staffId,
      office: 'Head Bursary',
      isHeadAccountant: true,
      defaultPassword: false
    });

    const school = await School.create({
      name: schoolName.trim(),
      address: schoolAddress || '',
      phone: schoolPhone || '',
      email: schoolEmail || '',
      headAccountant: user._id
    });

    user.school = school._id;
    await user.save();

    const token = generateToken(user);

    res.status(201).json({
      message: `School "${schoolName}" registered successfully. You are now the Head Accountant.`,
      token,
      user: buildUserResponse(user),
      school: {
        id: school._id,
        name: school.name,
        address: school.address
      }
    });
  } catch (error) {
    console.error('Register head accountant error:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @route   POST /api/auth/register/student
// @desc    Head accountant registers a student with default password 00000
export const registerStudent = async (req, res) => {
  try {
    const { fullName, email, matricule, department, studentClass, totalFees } = req.body;
    if (!fullName || !email || !matricule || !department || !studentClass || !totalFees) {
      return res.status(400).json({ message: 'All fields are required' });
    }

    if (req.user.role !== 'admin' || !req.user.isHeadAccountant) {
      return res.status(403).json({ message: 'Only the head accountant can register students' });
    }

    const existingUser = await User.findOne({ $or: [{ email }, { matricule }] });
    if (existingUser) {
      return res.status(400).json({ message: 'Student with this email or matricule already exists' });
    }

    const user = await User.create({
      fullName,
      email: email.toLowerCase().trim(),
      password: await hashPassword(DEFAULT_PASSWORD_STUDENT),
      role: 'student',
      matricule,
      department,
      studentClass,
      totalFees: Number(totalFees),
      feesPaid: 0,
      defaultPassword: true,
      school: req.user.school
    });

    res.status(201).json({
      message: `Student ${fullName} registered successfully. Default password: ${DEFAULT_PASSWORD_STUDENT}`,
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
// @desc    Head accountant registers bank staff with default password 12345
export const registerBankStaff = async (req, res) => {
  try {
    const { fullName, email, staffId, bankBranch } = req.body;
    if (!fullName || !email || !staffId || !bankBranch) {
      return res.status(400).json({ message: 'All fields are required (fullName, email, staffId, bankBranch)' });
    }

    if (req.user.role !== 'admin' || !req.user.isHeadAccountant) {
      return res.status(403).json({ message: 'Only the head accountant can register bank staff' });
    }

    const existingUser = await User.findOne({ $or: [{ email }, { staffId }] });
    if (existingUser) {
      return res.status(400).json({ message: 'Staff with this email or ID already exists' });
    }

    const user = await User.create({
      fullName,
      email: email.toLowerCase().trim(),
      password: await hashPassword(DEFAULT_PASSWORD_STAFF),
      role: 'bank',
      staffId,
      bankBranch,
      defaultPassword: true,
      school: req.user.school
    });

    res.status(201).json({
      message: `Bank staff ${fullName} registered successfully. Default password: ${DEFAULT_PASSWORD_STAFF}`,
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
// @desc    Head accountant registers other accountants with default password 12345
export const registerAccountant = async (req, res) => {
  try {
    const { fullName, email, staffId, office } = req.body;
    if (!fullName || !email || !staffId || !office) {
      return res.status(400).json({ message: 'All fields are required (fullName, email, staffId, office)' });
    }

    if (req.user.role !== 'admin' || !req.user.isHeadAccountant) {
      return res.status(403).json({ message: 'Only the head accountant can register other accountants' });
    }

    const existingUser = await User.findOne({ $or: [{ email }, { staffId }] });
    if (existingUser) {
      return res.status(400).json({ message: 'Accountant with this email or ID already exists' });
    }

    const user = await User.create({
      fullName,
      email: email.toLowerCase().trim(),
      password: await hashPassword(DEFAULT_PASSWORD_STAFF),
      role: 'accountant',
      staffId,
      office,
      defaultPassword: true,
      isHeadAccountant: false,
      school: req.user.school
    });

    res.status(201).json({
      message: `Accountant ${fullName} registered successfully. Default password: ${DEFAULT_PASSWORD_STAFF}`,
      user: {
        id: user._id,
        fullName: user.fullName,
        email: user.email,
        role: user.role,
        staffId: user.staffId,
        office: user.office
      }
    });
  } catch (error) {
    console.error('Register accountant error:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @route   PUT /api/auth/change-password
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
    const user = await User.findById(req.user.id).select('-password').populate('school', 'name address');
    res.json({ user: buildUserResponse(user) });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   GET /api/auth/school/accountants
// @desc    Get all accountants belonging to the head accountant's school
export const getSchoolAccountants = async (req, res) => {
  try {
    if (req.user.role !== 'admin' || !req.user.isHeadAccountant) {
      return res.status(403).json({ message: 'Not authorized' });
    }

    const accountants = await User.find({
      school: req.user.school,
      role: { $in: ['accountant', 'admin'] }
    }).select('-password').sort({ fullName: 1 });

    res.json({ accountants });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
