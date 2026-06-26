const db = require('../database/db');

// Menampilkan halaman scan utama untuk petugas P2U
exports.getScanPage = (req, res) => {
  res.render('scan-p2u');
};

// Memproses input kode QR dari scanner fisik / manual
exports.processScan = async (req, res) => {
  const { kode_hp } = req.body;
  const petugas_scan = req.session.nama; // Nama petugas P2U yang sedang login

  if (!kode_hp) {
    return res.status(400).json({ success: false, message: 'Kode QR tidak boleh kosong.' });
  }

  try {
    // 1. Cari data handphone berdasarkan kode_hp
    const [hpRows] = await db.execute('SELECT * FROM handphones WHERE kode_hp = ?', [kode_hp]);

    if (hpRows.length === 0) {
      return res.status(404).json({ success: false, message: 'Kode QR tidak terdaftar di sistem!' });
    }

    const hp = hpRows[0];

    // 2. Tentukan Mekanisme Status (Toggle MASUK / KELUAR)
    const statusBaru = (hp.status === 'KELUAR') ? 'MASUK' : 'KELUAR';

    // 3. Update status harian di tabel handphones
    await db.execute('UPDATE handphones SET status = ? WHERE id = ?', [statusBaru, hp.id]);

    // 4. Simpan riwayat aktivitas ke tabel scan_logs
    await db.execute(
      'INSERT INTO scan_logs (handphone_id, jenis_scan, petugas_scan) VALUES (?, ?, ?)',
      [hp.id, statusBaru, petugas_scan]
    );

    // 5. Kembalikan data lengkap untuk ditampilkan di antarmuka web P2U
    return res.json({
      success: true,
      message: `Pencatatan berhasil. Status handphone kini: ${statusBaru}`,
      data: {
        kode_hp: hp.kode_hp,
        nama_petugas: hp.nama_petugas,
        merek: hp.merek,
        model: hp.model,
        warna: hp.warna,
        nomor_hp: hp.nomor_hp,
        foto_depan: hp.foto_depan,
        foto_belakang: hp.foto_belakang,
        status: statusBaru
      }
    });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ success: false, message: 'Terjadi kesalahan sistem internal.' });
  }
};
