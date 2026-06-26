const express = require('express');
const router = express.Router();
const dashboardController = require('../controllers/dashboardController');
const { isAuthenticated } = require('../middleware/auth');

// Rute utama dashboard dilindungi middleware login (Semua role bisa melihat dashboard)
router.get('/dashboard', isAuthenticated, dashboardController.getDashboardData);

module.exports = router;
