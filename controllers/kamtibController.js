const db = require('../database/db');
const QRCode = require('qrcode');
const fs = require('fs');
const path = require('path');

exports.getEditHandphone = async (req, res) => {
  const { kode_hp } = req.params;
  try {
    const [rows] = await db.execute('SELECT id FROM handphones WHERE kode_hp = ?', [kode_hp]);
    if (rows.length === 0) return res.status(404).send('Data handphone tidak ditemukan.');
    res.render('edit-handphone', { kode_hp });
  } catch (error) {
    console.error(error);
    res.status(500).send('Gagal memuat halaman penyuntingan.');
  }
};

exports.getHandphoneDataJson = async (req, res) => {
  const { kode_hp } = req.params;
  try {
    const [rows] = await db.execute('SELECT * FROM handphones WHERE kode_hp = ?', [kode_hp]);
    if (rows.length === 0) return res.status(404).json({ success: false });
    res.json({ success: true, data: rows[0] });
  } catch (error) {
    res.status(500).json({ success: false });
  }
};

exports.postEditHandphone = async (req, res) => {
  const { kode_hp } = req.params;
  const { nama_petugas, merek, model, warna, nomor_hp } = req.body;
  try {
    const [currentRows] = await db.execute(
      'SELECT foto_depan, foto_belakang FROM handphones WHERE kode_hp = ?',
      [kode_hp]
    );
    if (currentRows.length === 0) return res.status(404).send('Data tidak ditemukan.');

    const current = currentRows[0];
    let foto_depan = current.foto_depan;
    let foto_belakang = current.foto_belakang;

    if (req.files && req.files['foto_depan']) {
      foto_depan = req.files['foto_depan'][0].filename;
      if (current.foto_depan && fs.existsSync(`./public/uploads/${current.foto_depan}`)) {
        fs.unlinkSync(`./public/uploads/${current.foto_depan}`);
      }
    }
    if (req.files && req.files['foto_belakang']) {
      foto_belakang = req.files['foto_belakang'][0].filename;
      if (current.foto_belakang && fs.existsSync(`./public/uploads/${current.foto_belakang}`)) {
        fs.unlinkSync(`./public/uploads/${current.foto_belakang}`);
      }
    }

    await db.execute(
      `UPDATE handphones
       SET nama_petugas=?, merek=?, model=?, warna=?, nomor_hp=?, foto_depan=?, foto_belakang=?
       WHERE kode_hp=?`,
      [nama_petugas, merek, model, warna, nomor_hp, foto_depan, foto_belakang, kode_hp]
    );
    res.redirect(`/kamtib/detail/${kode_hp}`);
  } catch (error) {
    console.error(error);
    res.status(500).send('Gagal memperbarui data handphone petugas.');
  }
};

exports.getAddHandphone = (req, res) => {
  res.render('add-handphone');
};

exports.postAddHandphone = async (req, res) => {
  try {
    const { nama_petugas, merek, model, warna, nomor_hp } = req.body;
    const foto_depan = (req.files && req.files['foto_depan']) ? req.files['foto_depan'][0].filename : null;
    const foto_belakang = (req.files && req.files['foto_belakang']) ? req.files['foto_belakang'][0].filename : null;

    const [lastRow] = await db.execute('SELECT id FROM handphones ORDER BY id DESC LIMIT 1');
    let nextId = 1;
    if (lastRow.length > 0) {
      nextId = lastRow[0].id + 1;
    }
    const kode_hp = `HP${String(nextId).padStart(6, '0')}`;

    const namaBersih = nama_petugas.replace(/[^a-zA-Z0-9 ]/g, '').trim().replace(/\s+/g, '_');
    const qrFileName = `qr-${namaBersih}-${kode_hp}.png`;
    const qrFolder = './public/uploads/qrcodes/';

    if (!fs.existsSync(qrFolder)) {
      fs.mkdirSync(qrFolder, { recursive: true });
    }

    const qrFilePath = path.join(qrFolder, qrFileName);
    await QRCode.toFile(qrFilePath, kode_hp, { width: 300, margin: 2 });

    const query = `
            INSERT INTO handphones (kode_hp, user_id, nama_petugas, merek, model, warna, nomor_hp, foto_depan, foto_belakang, status)
            VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, 'KELUAR')
        `;
    const values = [kode_hp, req.session.userId, nama_petugas, merek, model, warna, nomor_hp, foto_depan, foto_belakang];
    await db.execute(query, values);

    res.redirect(`/kamtib/detail/${kode_hp}`);
  } catch (error) {
    console.error(error);
    res.status(500).send('Terjadi kegagalan sistem saat memproses pendataan.');
  }
};

exports.getDetailHandphone = async (req, res) => {
  const { kode_hp } = req.params;
  try {
    const [rows] = await db.execute('SELECT * FROM handphones WHERE kode_hp = ?', [kode_hp]);
    if (rows.length === 0) return res.status(404).send('Data handphone petugas tidak ditemukan.');

    const hp = rows[0];
    const namaBersih = hp.nama_petugas.replace(/[^a-zA-Z0-9 ]/g, '').trim().replace(/\s+/g, '_');
    const qrImageName = `qr-${namaBersih}-${hp.kode_hp}.png`;
    const qrImageUrl = `/uploads/qrcodes/${qrImageName}`;

    res.render('detail-handphone', { hp, qrImageUrl, qrImageName });
  } catch (error) {
    console.error(error);
    res.status(500).send('Gagal memuat rincian data.');
  }
};
