import bcrypt from 'bcrypt';
import User from '../models/User.js';
import Payment from '../models/Payment.js';

// @route   GET /api/admin/dashboard
// @desc    Get admin dashboard stats (total money, students, etc.)
export const getDashboardStats = async (req, res) => {
  try {
    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalBankStaff = await User.countDocuments({ role: 'bank' });
    const totalAccountants = await User.countDocuments({ role: { $in: ['accountant', 'admin'] } });

    const students = await User.find({ role: 'student' });
    const totalFees = students.reduce((sum, s) => sum + (s.totalFees || 0), 0);
    const totalFeesPaid = students.reduce((sum, s) => sum + (s.feesPaid || 0), 0);
    const totalBalance = totalFees - totalFeesPaid;

    const totalPayments = await Payment.countDocuments();
    const verifiedPayments = await Payment.countDocuments({ verifiedByAccountant: true });
    const pendingPayments = totalPayments - verifiedPayments;

    // Payments by class
    const paymentsByClass = await Payment.aggregate([
      { $group: { _id: '$studentClass', totalAmount: { $sum: '$amount' }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    // Students by class
    const studentsByClass = await User.aggregate([
      { $match: { role: 'student' } },
      { $group: { _id: '$studentClass', count: { $sum: 1 }, totalFees: { $sum: '$totalFees' }, paid: { $sum: '$feesPaid' } } }
    ]);

    // Recent payments
    const recentPayments = await Payment.find()
      .populate('student', 'fullName matricule studentClass')
      .populate('bankStaff', 'fullName bankBranch')
      .sort({ paymentDate: -1 })
      .limit(10);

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
      paymentsByClass,
      studentsByClass,
      recentPayments
    });
  } catch (error) {
    console.error('Dashboard stats error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   GET /api/admin/students
// @desc    Get all students with filters for department, class, status
export const getAllStudents = async (req, res) => {
  try {
    const { class: studentClass, department, status, search } = req.query;
    const filter = { role: 'student' };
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
// @desc    Get single student details
export const getStudentById = async (req, res) => {
  try {
    const student = await User.findOne({ _id: req.params.id, role: 'student' }).select('-password');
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
    const { fullName, studentClass, totalFees } = req.body;
    const updateData = {};
    if (fullName) updateData.fullName = fullName;
    if (studentClass) updateData.studentClass = studentClass;
    if (totalFees !== undefined) updateData.totalFees = totalFees;

    const student = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'student' },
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
    const student = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'student' },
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
// @desc    Get all bank staff
export const getAllBankStaff = async (req, res) => {
  try {
    const staff = await User.find({ role: 'bank' }).select('-password').sort({ fullName: 1 });
    res.json({ staff });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   PUT /api/admin/bank-staff/:id/deactivate
// @desc    Deactivate bank staff
export const deactivateBankStaff = async (req, res) => {
  try {
    const staff = await User.findOneAndUpdate(
      { _id: req.params.id, role: 'bank' },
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
// @desc    Seed initial admin account
export const seedAdmin = async (req, res) => {
  try {
    const existing = await User.findOne({ email: 'admin@unipay.edu' });
    if (existing) {
      return res.json({ message: 'Admin already exists' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);

    await User.create({
      fullName: 'Head Accountant',
      email: 'admin@unipay.edu',
      password: hashedPassword,
      role: 'admin',
      staffId: 'ADMIN-001',
      office: 'Central Bursary',
      isHeadAccountant: true
    });

    res.status(201).json({ message: 'Admin account created: admin@unipay.edu / admin123' });
  } catch (error) {
    res.status(500).json({ message: 'Server error' });
  }
};
