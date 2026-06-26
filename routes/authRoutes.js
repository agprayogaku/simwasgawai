const express = require('express');
const router = express.Router();
const authController = require('../controllers/authController');

// Route untuk login
router.get('/login', authController.getLogin);
router.post('/login', authController.postLogin);

// Route untuk logout
router.get('/logout', authController.logout);

module.exports = router;
