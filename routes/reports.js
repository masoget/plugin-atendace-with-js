const express = require('express');
const router = express.Router();
const { 
  generateReport,
  exportToExcel
} = require('../controllers/reportController');
const { authenticate, authorize } = require('../middleware/auth');

// Protected routes
router.get('/', authenticate, generateReport);
router.get('/excel', authenticate, authorize('admin'), exportToExcel);

module.exports = router;