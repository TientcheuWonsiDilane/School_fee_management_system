import express from 'express';
import { createPayment, generateReceipt, getPayments, getMyTransactions, getStudentPayments, verifyPayment } from '../controllers/paymentController.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();

// All payment routes require authentication
router.use(protect);

// Bank staff creates payment
router.post('/create', authorize('bank'), createPayment);

// Generate PDF receipt
router.get('/receipt/:id', generateReceipt);

// Get payments (accountant/admin can filter)
router.get('/', authorize('accountant', 'admin'), getPayments);

// Bank staff gets their own transactions
router.get('/my-transactions', authorize('bank'), getMyTransactions);

// Student gets their own payments
router.get('/student/:matricule', authorize('student'), getStudentPayments);

// Accountant verifies a payment
router.put('/verify/:id', authorize('accountant', 'admin'), verifyPayment);

export default router;
