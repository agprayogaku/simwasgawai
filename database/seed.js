const db = require('./db');
const bcrypt = require('bcrypt');

async function seedUsers() {
  try {
    // Enkripsi password default: "password123"
    const hashedPassword = await bcrypt.hash('password123', 10);

    // Data pengguna contoh untuk tiap Role
    const users = [
      ['Admin Utama', 'admin', hashedPassword, 'Administrator'],
      ['Petugas Kamtib', 'kamtib', hashedPassword, 'Kamtib'],
      ['Petugas P2U', 'p2u', hashedPassword, 'P2U']
    ];

    // Memasukkan data ke dalam tabel users jika belum ada
    for (let user of users) {
      const [rows] = await db.execute('SELECT * FROM users WHERE username = ?', [user[1]]);
      if (rows.length === 0) {
        await db.execute(
          'INSERT INTO users (nama, username, password, role) VALUES (?, ?, ?, ?)',
          user
        );
        console.log(`User dengan role ${user[3]} berhasil dibuat.`);
      }
    }
    console.log('Proses seeding selesai harian.');
    process.exit();
  } catch (error) {
    console.error('Gagal melakukan seeding:', error);
    process.exit(1);
  }
}

seedUsers();
