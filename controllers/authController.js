const db = require('../database/db');
const bcrypt = require('bcrypt');

// Menampilkan halaman login
exports.getLogin = (req, res) => {
  if (req.session.userId) {
    return res.redirect('/dashboard');
  }
  res.render('login'); // Perubahan disini
};

// Memproses input form login
exports.postLogin = async (req, res) => {
  const { username, password } = req.body;

  try {
    // Cari user berdasarkan username
    const [users] = await db.execute('SELECT * FROM users WHERE username = ?', [username]);

    if (users.length === 0) {
      return res.status(400).send('Username atau Password salah.');
    }

    const user = users[0];

    // Validasi password menggunakan bcrypt
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).send('Username atau Password salah.');
    }

    // Menyimpan data user ke dalam session jika login berhasil
    req.session.userId = user.id;
    req.session.nama = user.nama;
    req.session.role = user.role;

    // FITUR PERBAIKAN: Paksa simpan session ke memori sebelum melempar URL redirect
    req.session.save((err) => {
      if (err) {
        console.error('Gagal menyimpan session:', err);
        return res.status(500).send('Terjadi kesalahan sistem internal.');
      }
      // Setelah dipastikan tersimpan, baru lakukan pengalihan aman
      res.redirect('/dashboard');
    });

  } catch (error) {
    console.error(error);
    res.status(500).send('Terjadi kesalahan pada server.');
  }
};

// Memproses logout
exports.logout = (req, res) => {
  req.session.destroy((err) => {
    if (err) {
      return res.status(500).send('Gagal keluar dari sistem.');
    }
    res.clearCookie('connect.sid');
    res.redirect('/login');
  });
};
