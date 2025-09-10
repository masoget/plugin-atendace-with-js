const express = require('express');
const router = express.Router();
const { 
  scanQRCode,
  getAttendanceRecords,
  correctAttendance
} = require('../controllers/attendanceController');
const { authenticate, authorize } = require('../middleware/auth');

// Public route for scanning QR code (no authentication required)
router.post('/scan', scanQRCode);

// Protected routes
router.get('/', authenticate, getAttendanceRecords);
router.put('/correct', authenticate, authorize('admin'), correctAttendance);

module.exports = router;