const db = require('../database/db');

exports.getDashboardData = async (req, res) => {
  try {
    const searchQuery = req.query.search ? req.query.search.trim() : '';

    const [totalHpRows] = await db.execute('SELECT COUNT(*) AS total FROM handphones');
    const totalHandphone = totalHpRows[0].total;

    const [totalScanRows] = await db.execute(
      `SELECT COUNT(*) AS total FROM scan_logs WHERE DATE(waktu_scan) = CURRENT_DATE()`
    );
    const totalScanHariIni = totalScanRows[0].total;

    const [totalAktifRows] = await db.execute(
      "SELECT COUNT(*) AS total FROM handphones WHERE status = 'MASUK'"
    );
    const totalHpAktif = totalAktifRows[0].total;

    const [logsRows] = await db.execute(`
            SELECT sl.jenis_scan, sl.waktu_scan, sl.petugas_scan, hp.kode_hp, hp.nama_petugas
            FROM scan_logs sl
            JOIN handphones hp ON sl.handphone_id = hp.id
            ORDER BY sl.waktu_scan DESC
            LIMIT 10
    `);

    let searchResults = [];
    if (searchQuery) {
      const sqlSearch = `
                SELECT id, kode_hp, nama_petugas, merek, model, warna, nomor_hp, status
                FROM handphones
                WHERE nama_petugas LIKE ? OR kode_hp LIKE ?
                ORDER BY nama_petugas ASC
            `;
      const [searchRows] = await db.execute(sqlSearch, [`%${searchQuery}%`, `%${searchQuery}%`]);
      searchResults = searchRows;
    }

    // Mengirim data murni ke file EJS
    res.render('dashboard', {
      namaUser: req.session.nama,
      roleUser: req.session.role,
      totalHp: totalHandphone,
      totalScan: totalScanHariIni,
      hpAktif: totalHpAktif,
      logs: logsRows,
      searchQuery: searchQuery,
      searchResults: searchResults
    });
  } catch (error) {
    console.error(error);
    res.status(500).send('Gagal memuat data statistik dashboard.');
  }
};
