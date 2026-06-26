// Middleware untuk mengecek apakah user sudah login
const isAuthenticated = (req, res, next) => {
  if (req.session && req.session.userId) {
    return next();
  }

  // Deteksi jika permintaan berasal dari AJAX/Fetch API
  const isApiRequest = req.headers['content-type'] === 'application/json' ||
    (req.headers.accept && req.headers.accept.includes('application/json')) ||
    req.xhr;

  if (isApiRequest) {
    // Berikan respons HTTP 401 Unauthorized agar bisa ditangkap oleh fetch di client-side
    return res.status(401).json({ success: false, message: 'Sesi login telah berakhir. Silakan muat ulang halaman.' });
  }

  // Jika bukan AJAX (navigasi URL biasa), lempar ke halaman login
  res.redirect('/login');
};

// Perbaikan fungsi Otorisasi Otoritas Role
const authorizeRole = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.session || !req.session.role) {
      return res.status(401).send('Akses Ditolak: Sesi Anda tidak valid atau telah berakhir.');
    }

    const currentRole = req.session.role.toUpperCase().trim();
    const cleanAllowedRoles = allowedRoles.map(role => role.toUpperCase().trim());

    if (cleanAllowedRoles.includes(currentRole)) {
      return next();
    }

    res.status(403).send(`Akses Ditolak: Peran (${req.session.role}) Anda tidak diizinkan mengakses halaman ini.`);
  };
};

module.exports = { isAuthenticated, authorizeRole };
