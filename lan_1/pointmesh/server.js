// May chu Express cua PointMesh. Moi tinh toan chay trong trinh duyet, may chu chi phat tep.
const express = require('express');
const { spawn } = require('child_process');
const fs = require('fs');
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
// Tep quet nam san tren may (DU_LIEU do chay.bat dat). Chi tra cho trinh duyet mo bang dia chi may nay, nen link chia se khong lay duoc.
const KHO = process.env.DU_LIEU;
const dsTep = () => KHO && fs.existsSync(KHO) ? fs.readdirSync(KHO, { withFileTypes: true }).filter((f) => f.isFile() && /\.(las|ply|xyz)$/i.test(f.name)).map((f) => ({ ten: f.name, co: fs.statSync(path.join(KHO, f.name)).size })) : [];
app.use('/api', (req, res, next) => /^(127\.0\.0\.1|localhost)(:\d+)?$/.test(req.headers.host || '') ? next() : res.sendStatus(403));
app.get('/api/tep', (req, res) => res.json(dsTep()));
app.get('/api/tep/:ten', (req, res) => dsTep().some((f) => f.ten === req.params.ten) ? res.sendFile(req.params.ten, { root: KHO, dotfiles: 'allow' }) : res.sendStatus(404));
app.use(express.static(path.join(__dirname, 'docs'), {
  // du lieu mau khong doi nen cho luu lai 1 ngay, con ma nguon trang thi luon hoi lai
  setHeaders: (res, f) => res.set('Cache-Control', f.includes('du_lieu') ? 'public, max-age=86400' : 'no-cache'),
}));
app.use((req, res) => res.status(404).type('txt').send('Khong co trang nay.'));

// Mac dinh chi nghe tren may nay. Dich vu hosting dat san PORT va can HOST=0.0.0.0
const PORT = process.env.PORT || 3217;
const HOST = process.env.HOST || '127.0.0.1';
const MO = process.env.MO === '1' && process.platform === 'win32'; // chay.bat dat de tu mo trinh duyet
const mo = () => spawn('cmd', ['/c', 'start', '', `http://127.0.0.1:${PORT}/`], { stdio: 'ignore' });
app.listen(PORT, HOST, (err) => {
  if (err) {
    if (err.code === 'EADDRINUSE' && MO) return mo(); // PointMesh dang chay san, chi can mo lai trang
    console.error(err.code === 'EADDRINUSE' ? `Cong ${PORT} dang ban. Dong cua so may chu cu roi chay lai.` : err.message);
    process.exit(1);
  }
  console.log(`PointMesh: http://127.0.0.1:${PORT}`);
  if (MO) mo();
});
