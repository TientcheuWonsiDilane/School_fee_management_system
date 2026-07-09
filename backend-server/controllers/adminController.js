import bcrypt from 'bcrypt';
import User from '../models/User.js';
import Payment from '../models/Payment.js';
import School from '../models/School.js';

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard stats for the head accountant's school
export const getDashboardStats = async (req, res) => {
  try {
    const schoolId = req.user.school;

    const totalStudents = await User.countDocuments({ role: 'student', school: schoolId });
    const totalBankStaff = await User.countDocuments({ role: 'bank', school: schoolId });
    const totalAccountants = await User.countDocuments({ 
      role: { $in: ['accountant', 'admin'] }, 
      school: schoolId 
    });

    const students = await User.find({ role: 'student', school: schoolId });
    const totalFees = students.reduce((sum, s) => sum + (s.totalFees || 0), 0);
    const totalFeesPaid = students.reduce((sum, s) => sum + (s.feesPaid || 0), 0);
    const totalBalance = totalFees - totalFeesPaid;

    const totalPayments = await Payment.countDocuments({ bankStaff: { $in: await User.find({ school: schoolId }).distinct('_id') } });
    const verifiedPayments = await Payment.countDocuments({ 
      verifiedByAccountant: true,
      bankStaff: { $in: await User.find({ school: schoolId }).distinct('_id') }
    });
    const pendingPayments = totalPayments - verifiedPayments;

    // Students by class for this school
    const studentsByClass = await User.aggregate([
      { $match: { role: 'student', school: schoolId } },
      { $group: { _id: '$studentClass', count: { $sum: 1 }, totalFees: { $sum: '$totalFees' }, paid: { $sum: '$feesPaid' } } }
    ]);

    // Get students whose payments are linked to this school's bank staff
    const schoolUserIds = await User.find({ school: schoolId }).distinct('_id');
    const recentPayments = await Payment.find({ bankStaff: { $in: schoolUserIds } })
      .populate('student', 'fullName matricule studentClass')
      .populate('bankStaff', 'fullName bankBranch')
      .sort({ paymentDate: -1 })
      .limit(10);

    const school = await School.findById(schoolId);

    res.json({
      stats: {
        totalStudents,
        totalBankStaff,
        totalAccountants,
        totalFees,
        totalFeesPaid,
        totalBalance,
        totalPayments,
        verifiedPayments,
        pendingPayments
      },
      studentsByClass,
      recentPayments,
      school
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   GET /api/admin/students
// @desc    Get all students for this school with filters
export const getAllStudents = async (req, res) => {
  try {
    const schoolId = req.user.school;
    const { class: studentClass, department, status, search } = req.query;
    const filter = { role: 'student', school: schoolId };
    if (studentClass) filter.studentClass = studentClass;
    if (department) filter.department = department;
    if (status === 'fully-paid') filter.$expr = { $eq: ['$totalFees', '$feesPaid'] };
    if (status === 'partial') filter.$expr = { $lt: ['$feesPaid', '$totalFees'] };
    if (status === 'no-payment') filter.feesPaid = 0;
    if (search) {
      filter.$or = [
        { fullName: { $regex: search, $options: 'i' } },
        { matricule: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const students = await User.find(filter).select('-password').sort({ fullName: 1 });
    res.json({ students, count: students.length });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   GET /api/admin/students/:id
// @desc    Get single student details for this school
export const getStudentById = async (req, res) => {
  try {
    const schoolId = req.user.school;
    const student = await User.findOne({ _id: req.params.id, role: 'student', school: schoolId }).select('-password');
    if (!student) return res.status(404).json({ message: 'Student not found' });

    const payments = await Payment.find({ student: student._id }).sort({ paymentDate: -1 });
    res.json({ student, payments });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   PUT /api/admin/students/:id
// @desc    Update student info
export const updateStudent = async (req, res) => {
  try {
    const schoolId = req.user.school;
    const { fullName, studentClass, totalFees } = req.body;
    const updateData = {};
    if (fullName) updateData.fullName = fullName;
    if (studentClass) updateData.studentClass = studentClass;
    if (totalFees !== undefined) updateData.totalFees = totalFees;

    const student = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'student', school: schoolId },
      updateData,
      { new: true }
    ).select('-password');

    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json({ message: 'Student updated', student });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   DELETE /api/admin/students/:id
// @desc    Deactivate student account
export const deactivateStudent = async (req, res) => {
  try {
    const schoolId = req.user.school;
    const student = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'student', school: schoolId },
      { isActive: false },
      { new: true }
    );
    if (!student) return res.status(404).json({ message: 'Student not found' });
    res.json({ message: 'Student deactivated' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   GET /api/admin/bank-staff
// @desc    Get all bank staff for this school
export const getAllBankStaff = async (req, res) => {
  try {
    const schoolId = req.user.school;
    const staff = await User.find({ role: 'bank', school: schoolId }).select('-password').sort({ fullName: 1 });
    res.json({ staff });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   PUT /api/admin/bank-staff/:id/deactivate
// @desc    Deactivate bank staff
export const deactivateBankStaff = async (req, res) => {
  try {
    const schoolId = req.user.school;
    const staff = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'bank', school: schoolId },
      { isActive: false },
      { new: true }
    );
    if (!staff) return res.status(404).json({ message: 'Staff not found' });
    res.json({ message: 'Bank staff deactivated' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   POST /api/admin/seed
// @desc    Seed initial admin account (no school, for setup only)
export const seedAdmin = async (req, res) => {
  try {
    const existing = await User.findOne({ email: 'admin@unipay.edu' });
    if (existing) {
      return res.json({ message: 'Admin already exists. Use /api/auth/register/head-accountant to register a school.' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);

    await User.create({
      fullName: 'Super Admin',
      email: 'admin@unipay.edu',
      password: hashedPassword,
      role: 'admin',
      staffId: 'ADMIN-001',
      office: 'System Administration',
      isHeadAccountant: true,
      defaultPassword: false
    });

    res.status(201).json({ message: 'Super admin created: admin@unipay.edu / admin123' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
