const express = require('express');
const router = express.Router();
const kamtibController = require('../controllers/kamtibController');
const upload = require('../middleware/upload');
const { isAuthenticated, authorizeRole } = require('../middleware/auth');

// Terapkan pengecekan login dan role KHUSUS untuk rute Kamtib
router.get('/kamtib/input', isAuthenticated, authorizeRole('Administrator', 'Kamtib'), kamtibController.getAddHandphone);

router.post('/kamtib/input', isAuthenticated, authorizeRole('Administrator', 'Kamtib'), upload.fields([
  { name: 'foto_depan', maxCount: 1 },
  { name: 'foto_belakang', maxCount: 1 }
]), kamtibController.postAddHandphone);

router.get('/kamtib/detail/:kode_hp', isAuthenticated, authorizeRole('Administrator', 'Kamtib'), kamtibController.getDetailHandphone);

// Rute untuk mengambil data JSON (Helper Form)
router.get('/kamtib/api/:kode_hp', isAuthenticated, authorizeRole('Administrator', 'Kamtib'), kamtibController.getHandphoneDataJson);

// Rute Tampilan Halaman Edit
router.get('/kamtib/edit/:kode_hp', isAuthenticated, authorizeRole('Administrator', 'Kamtib'), kamtibController.getEditHandphone);

// Rute Proses Simpan Perubahan Edit (Menerima Upload Foto Tampak Depan & Belakang)
router.post('/kamtib/edit/:kode_hp', isAuthenticated, authorizeRole('Administrator', 'Kamtib'), upload.fields([
  { name: 'foto_depan', maxCount: 1 },
  { name: 'foto_belakang', maxCount: 1 }
]), kamtibController.postEditHandphone);

module.exports = router;
