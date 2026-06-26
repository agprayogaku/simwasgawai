const multer = require('multer');
const path = require('path');

// Konfigurasi penyimpanan berkas
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, './public/uploads/');
  },
  filename: (req, file, cb) => {
    // Format: foto-depan-17182948291.jpg atau foto-belakang-17182948291.png
    const uniqueSuffix = Date.now() + path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}`);
  }
});

// Filter tipe berkas (hanya menerima gambar jpeg/jpg/png)
const fileFilter = (req, file, cb) => {
  const allowedTypes = /jpeg|jpg|png/;
  const extname = allowedTypes.test(path.extname(file.originalname).toLowerCase());
  const mimetype = allowedTypes.test(file.mimetype);

  if (extname && mimetype) {
    return cb(null, true);
  } else {
    cb(new Error('Format file harus berupa gambar (JPG/JPEG/PNG)!'));
  }
};

const upload = multer({
  storage: storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // Batasan ukuran file maksimal 2MB
  fileFilter: fileFilter
});

module.exports = upload;
