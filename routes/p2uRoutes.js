const express = require('express');
const router = express.Router();
const p2uController = require('../controllers/p2uController');
const { isAuthenticated, authorizeRole } = require('../middleware/auth');

// Terapkan pengecekan login dan role KHUSUS untuk rute P2U
router.get('/p2u/scan', isAuthenticated, authorizeRole('Administrator', 'P2U'), p2uController.getScanPage);
router.post('/p2u/scan', isAuthenticated, authorizeRole('Administrator', 'P2U'), p2uController.processScan);

module.exports = router;
