import Payment from '../models/Payment.js';
import User from '../models/User.js';
import puppeteer from 'puppeteer';

// @route   POST /api/payments/create
// @desc    Bank staff records a payment
export const createPayment = async (req, res) => {
  try {
    const { matricule, amount, bankRef } = req.body;
    if (!matricule || !amount || !bankRef) {
      return res.status(400).json({ message: 'Matricule, amount, and bank reference are required' });
    }

    const student = await User.findOne({ matricule, role: 'student' });
    if (!student) {
      return res.status(404).json({ message: 'Student not found. Ensure they are registered first.' });
    }

    const existingPayment = await Payment.findOne({ bankRef });
    if (existingPayment) {
      return res.status(400).json({ message: 'Bank reference already used for another payment' });
    }

    const payment = await Payment.create({
      student: student._id,
      matricule: student.matricule,
      studentName: student.fullName,
      studentClass: student.studentClass,
      department: student.department,
      amount: Number(amount),
      bankRef,
      bankStaff: req.user._id,
      bankStaffName: req.user.fullName,
      bankBranch: req.user.bankBranch,
      school: req.user.school // Attach the bank staff's school
    });

    student.feesPaid = (student.feesPaid || 0) + Number(amount);
    await student.save();

    res.status(201).json({
      success: true,
      message: 'Payment recorded successfully',
      payment
    });
  } catch (error) {
    console.error('Create payment error:', error);
    res.status(500).json({ message: error.message || 'Server error' });
  }
};

// @route   GET /api/payments/receipt/:id
// @desc    Generate and download PDF receipt using Puppeteer
export const generateReceipt = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    const receiptDate = new Date(payment.paymentDate || Date.now()).toLocaleDateString('en-US', {
      year: 'numeric', month: 'long', day: 'numeric'
    });

    const html = `<!DOCTYPE html>
<html>
<head>
  <meta charset="utf-8">
  <title>Receipt ${payment.receiptNumber || payment._id}</title>
  <style>
    * { margin: 0; padding: 0; box-sizing: border-box; }
    body {
      font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif;
      color: #1e293b;
      padding: 40px 48px;
    }
    .header {
      text-align: center;
      margin-bottom: 32px;
    }
    .header h1 {
      font-size: 28px;
      font-weight: 800;
      color: #0f172a;
      letter-spacing: -0.5px;
    }
    .header p {
      font-size: 13px;
      color: #64748b;
      margin-top: 4px;
    }
    .receipt-meta {
      display: flex;
      justify-content: space-between;
      margin-bottom: 28px;
      font-size: 13px;
    }
    .receipt-meta .label { color: #94a3b8; font-weight: 600; }
    .receipt-meta .value { color: #1e293b; font-weight: 700; }
    .divider { border: none; border-top: 2px solid #e2e8f0; margin: 20px 0; }
    .section-title {
      font-size: 16px;
      font-weight: 700;
      color: #0f172a;
      margin-bottom: 14px;
    }
    .info-row {
      display: flex;
      padding: 10px 0;
      border-bottom: 1px solid #f1f5f9;
      font-size: 14px;
    }
    .info-row:last-child { border-bottom: none; }
    .info-row .label { color: #64748b; width: 160px; flex-shrink: 0; }
    .info-row .value { color: #1e293b; font-weight: 600; }
    .amount-highlight {
      font-size: 22px;
      font-weight: 800;
      color: #059669;
      margin: 6px 0 0 0;
    }
    .footer {
      margin-top: 40px;
      text-align: center;
      font-size: 11px;
      color: #94a3b8;
      line-height: 1.8;
    }
    .footer strong { color: #64748b; }
    .badge {
      display: inline-block;
      padding: 4px 14px;
      border-radius: 100px;
      font-size: 12px;
      font-weight: 700;
      background: #dcfce7;
      color: #166534;
    }
  </style>
</head>
<body>
  <div class="header">
    <h1>UniPay System</h1>
    <p>School Fees Payment Receipt</p>
  </div>

  <div class="receipt-meta">
    <div>
      <span class="label">Receipt #: </span>
      <span class="value">${payment.receiptNumber || 'N/A'}</span>
    </div>
    <div>
      <span class="label">Date: </span>
      <span class="value">${receiptDate}</span>
    </div>
  </div>

  <hr class="divider">

  <div class="section-title">Student Information</div>
  <div class="info-row"><span class="label">Full Name</span><span class="value">${payment.studentName || 'N/A'}</span></div>
  <div class="info-row"><span class="label">Matricule</span><span class="value">${payment.matricule || 'N/A'}</span></div>
  <div class="info-row"><span class="label">Class</span><span class="value">${payment.studentClass || 'N/A'}</span></div>

  <hr class="divider">

  <div class="section-title">Payment Details</div>
  <div class="info-row"><span class="label">Amount Paid</span><span class="value amount-highlight">${(payment.amount || 0).toLocaleString()} FCFA</span></div>
  <div class="info-row"><span class="label">Bank Reference</span><span class="value">${payment.bankRef || 'N/A'}</span></div>
  <div class="info-row"><span class="label">Bank Branch</span><span class="value">${payment.bankBranch || 'N/A'}</span></div>
  <div class="info-row"><span class="label">Bank Staff</span><span class="value">${payment.bankStaffName || 'N/A'}</span></div>
  <div class="info-row" style="margin-top:12px;">
    <span class="label">Status</span>
    <span class="value"><span class="badge">${payment.verifiedByAccountant ? 'Verified' : 'Pending'}</span></span>
  </div>

  <hr class="divider">

  <div class="footer">
    This is an official receipt generated by the <strong>UniPay System</strong>.<br>
    For any inquiries, please contact the school accounting office.
  </div>
</body>
</html>`;

    // Launch puppeteer and generate PDF
    const browser = await puppeteer.launch({
      headless: true,
      args: ['--no-sandbox', '--disable-setuid-sandbox']
    });

    try {
      const page = await browser.newPage();
      await page.setContent(html, { waitUntil: 'networkidle0' });

      const pdfBuffer = await page.pdf({
        format: 'A4',
        margin: { top: '20px', bottom: '20px', left: '20px', right: '20px' },
        printBackground: true
      });

      res.setHeader('Content-Type', 'application/pdf');
      res.setHeader('Content-Disposition', `attachment; filename=receipt-${payment.receiptNumber || payment._id}.pdf`);
      res.setHeader('Content-Length', pdfBuffer.length);
      res.end(pdfBuffer);
    } finally {
      await browser.close();
    }

  } catch (error) {
    console.error('Generate receipt error:', error);
    if (!res.headersSent) {
      res.status(500).json({ message: 'Error generating receipt', error: error.message });
    }
  }
};

// @route   GET /api/payments
// @desc    Get payments for the user's school (accountant/admin)
export const getPayments = async (req, res) => {
  try {
    const { studentClass, department, startDate, endDate, verified, bankStaff } = req.query;
    
    // Always filter by the user's school
    const filter = { school: req.user.school };

    if (studentClass) filter.studentClass = studentClass;
    if (department) filter.department = department;
    if (verified === 'true') filter.verifiedByAccountant = true;
    if (verified === 'false') filter.verifiedByAccountant = false;
    if (bankStaff) filter.bankStaff = bankStaff;
    if (startDate || endDate) {
      filter.paymentDate = {};
      if (startDate) filter.paymentDate.$gte = new Date(startDate);
      if (endDate) filter.paymentDate.$lte = new Date(endDate);
    }

    const payments = await Payment.find(filter)
      .populate('student', 'fullName matricule studentClass totalFees feesPaid')
      .populate('bankStaff', 'fullName bankBranch')
      .sort({ paymentDate: -1 });

    res.json({ payments, count: payments.length });
  } catch (error) {
    console.error('Get payments error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   GET /api/payments/my-transactions
// @desc    Get payments made by a specific bank staff (their history)
export const getMyTransactions = async (req, res) => {
  try {
    const payments = await Payment.find({ bankStaff: req.user._id })
      .populate('student', 'fullName matricule studentClass')
      .sort({ paymentDate: -1 });

    res.json({ payments, count: payments.length });
  } catch (error) {
    console.error('Get my transactions error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   GET /api/payments/student/:matricule
// @desc    Get payments for a specific student
export const getStudentPayments = async (req, res) => {
  try {
    const payments = await Payment.find({ matricule: req.params.matricule })
      .sort({ paymentDate: -1 });

    res.json({ payments });
  } catch (error) {
    console.error('Get student payments error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// @route   PUT /api/payments/verify/:id
// @desc    Accountant verifies a payment (only own school)
export const verifyPayment = async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);
    if (!payment) {
      return res.status(404).json({ message: 'Payment not found' });
    }

    // Ensure the payment belongs to the accountant's school
    if (String(payment.school) !== String(req.user.school)) {
      return res.status(403).json({ message: 'You can only verify payments from your own school' });
    }

    payment.verifiedByAccountant = true;
    payment.verifiedAt = new Date();
    await payment.save();

    res.json({ message: 'Payment verified successfully', payment });
  } catch (error) {
    console.error('Verify payment error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
