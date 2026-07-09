import express from 'express';
import { 
  login, 
  registerStudent, 
  registerBankStaff, 
  registerAccountant, 
  registerHeadAccountant,
  changePassword, 
  getMe,
  getSchoolAccountants
} from '../controllers/authController.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();

// Public routes
router.post('/login', login);
router.post('/register/head-accountant', registerHeadAccountant);

// Head accountant only routes (protected + admin + isHeadAccountant)
router.post('/register/student', protect, authorize('admin'), registerStudent);
router.post('/register/bank', protect, authorize('admin'), registerBankStaff);
router.post('/register/accountant', protect, authorize('admin'), registerAccountant);

// Protected routes
router.get('/me', protect, getMe);
router.put('/change-password', protect, changePassword);

// Head accountant school-specific
router.get('/school/accountants', protect, authorize('admin'), getSchoolAccountants);

export default router;
