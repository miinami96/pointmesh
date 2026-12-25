// May chu Express cua PointMesh. Moi tinh toan chay trong trinh duyet, may chu chi phat tep.
const express = require('express');
const path = require('path');

const app = express();
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'Referrer-Policy': 'no-referrer',
    // Trang chi dung tep cua chinh no; wasm-unsafe-eval la quyen chay WebAssembly
    'Content-Security-Policy': "default-src 'self'; script-src 'self' 'wasm-unsafe-eval'; style-src 'self' 'unsafe-inline'; frame-ancestors 'self'",
  });
  next();
});
app.use(express.static(path.join(__dirname, 'docs'), {
  // du lieu mau khong doi nen cho luu lai 1 ngay, con ma nguon trang thi luon hoi lai
  setHeaders: (res, f) => res.set('Cache-Control', f.includes('du_lieu') ? 'public, max-age=86400' : 'no-cache'),
}));
app.use((req, res) => res.status(404).type('txt').send('Khong co trang nay.'));

// Mac dinh chi nghe tren may nay. Dich vu hosting dat san PORT va can HOST=0.0.0.0
const PORT = process.env.PORT || 3000;
const HOST = process.env.HOST || '127.0.0.1';
app.listen(PORT, HOST, (err) => {
  if (err) {
    console.error(err.code === 'EADDRINUSE' ? `Cong ${PORT} dang ban. Dong cua so may chu cu roi chay lai.` : err.message);
    process.exit(1);
  }
  console.log(`PointMesh: http://localhost:${PORT}`);
});
