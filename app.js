const express = require('express');
const session = require('express-session');
const MySQLStore = require('express-mysql-session')(session);
const cors = require('cors');
const path = require('path');
require('dotenv').config();

// Jalur Router Resmi Proyek
const authRoutes = require('./routes/authRoutes');
const kamtibRoutes = require('./routes/kamtibRoutes');
const p2uRoutes = require('./routes/p2uRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');

const app = express();

// Konfigurasi Mesin Template EJS
app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

// Middleware konfigurasi dasar
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(express.static('public'));

// Konfigurasi penyimpanan sesi ke MySQL
const sessionStore = new MySQLStore({
  host: process.env.DB_HOST,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
  clearExpired: true,
  checkExpirationInterval: 1000 * 60 * 15, // Bersihkan sesi kedaluwarsa setiap 15 menit
  expiration: 1000 * 60 * 60 * 2, // Umur sesi: 2 jam
  createDatabaseTable: true
});

// Konfigurasi Session manajemen
app.use(session({
  key: 'lapas_session',
  secret: process.env.SESSION_SECRET,
  store: sessionStore,
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: false, // Ubah ke true jika nanti menggunakan HTTPS
    maxAge: 1000 * 60 * 60 * 2 // 2 Jam
  }
}));

// Registrasi Penggunaan Router Sistem
app.use(authRoutes);
app.use(dashboardRoutes);
app.use(kamtibRoutes);
app.use(p2uRoutes);

// Menjalankan server aplikasi
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Sistem Lapas berjalan pada http://localhost:${PORT}/login`);
});
