const express = require('express');
const router = express.Router();
const { 
  getAllStudents, 
  getStudentById, 
  createStudent, 
  updateStudent, 
  deleteStudent,
  generateQRCode
} = require('../controllers/studentController');
const { authenticate, authorize } = require('../middleware/auth');

// All routes are protected and require admin role
router.get('/', authenticate, authorize('admin'), getAllStudents);
router.get('/:id', authenticate, authorize('admin'), getStudentById);
router.post('/', authenticate, authorize('admin'), createStudent);
router.put('/:id', authenticate, authorize('admin'), updateStudent);
router.delete('/:id', authenticate, authorize('admin'), deleteStudent);
router.get('/:id/qrcode', authenticate, authorize('admin'), generateQRCode);

module.exports = router;