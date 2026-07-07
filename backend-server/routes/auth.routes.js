import express from 'express';
import { login, registerStudent, registerBankStaff, registerAccountant, changePassword, getMe } from '../controllers/authController.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();

// Public routes
router.post('/login', login);
router.post('/register/student', protect, authorize('admin'), registerStudent);
router.post('/register/bank', registerBankStaff);
router.post('/register/accountant', registerAccountant);

// Protected routes
router.get('/me', protect, getMe);
router.put('/change-password', protect, changePassword);

export default router;
