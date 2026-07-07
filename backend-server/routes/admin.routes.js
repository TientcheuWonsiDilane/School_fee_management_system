import express from 'express';
import { getDashboardStats, getAllStudents, getStudentById, updateStudent, deactivateStudent, getAllBankStaff, deactivateBankStaff, seedAdmin } from '../controllers/adminController.js';
import { protect, authorize } from '../middlewares/auth.js';

const router = express.Router();

// Public seed route (remove in production)
router.all('/seed', seedAdmin);

// All routes below require admin auth
router.use(protect);
router.use(authorize('admin'));

router.get('/dashboard', getDashboardStats);
router.get('/students', getAllStudents);
router.get('/students/:id', getStudentById);
router.put('/students/:id', updateStudent);
router.delete('/students/:id', deactivateStudent);
router.get('/bank-staff', getAllBankStaff);
router.put('/bank-staff/:id/deactivate', deactivateBankStaff);

export default router;
