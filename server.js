const express = require('express');
const fs = require('fs');
const path = require('path');
const auth = require('./lib/auth');
const store = require('./lib/store');
const { renderProducts } = require('./lib/product-list');

const app = express();
const PORT = process.env.PORT || 3000;
const view = (name) => path.join(__dirname, 'views', name);

app.disable('x-powered-by');
// Khi đưa website lên mạng sau một proxy (Render, Nginx...), đặt TRUST_PROXY=1 trong .env
if (process.env.TRUST_PROXY) app.set('trust proxy', Number(process.env.TRUST_PROXY));

// File tĩnh: CSS, JS, ảnh minh hoạ và ảnh sản phẩm đã tải lên
app.use(express.static(path.join(__dirname, 'public')));
app.use('/uploads', express.static(store.UPLOAD_DIR, { maxAge: '30d', immutable: true }));

// Ba trang chính
app.get('/', (req, res) => res.sendFile(view('index.html')));
app.get('/sua-chua', (req, res) => res.sendFile(view('sua-chua.html')));
app.get('/san-pham', (req, res) => {
  const html = fs.readFileSync(view('san-pham.html'), 'utf8');
  res.send(html.replace('<!-- DANH_SACH_SAN_PHAM -->', () => renderProducts(store.list())));
});

// Đường dẫn của bản website cũ
app.get('/thay-pin', (req, res) => res.redirect(301, '/sua-chua'));
app.get('/iphone', (req, res) => res.redirect(301, '/san-pham'));

// Trang quản lý sản phẩm (cần mật khẩu)
app.get('/quan-ly', (req, res) => res.sendFile(view('quan-ly.html')));

const api = express.Router();
api.use(express.json({ limit: '100kb' }));
api.post('/login', auth.login);
api.post('/logout', auth.logout);

api.use(auth.requireLogin);
api.get('/products', (req, res) => res.json(store.list()));
api.post('/products', (req, res) => res.status(201).json(store.create(req.body)));
api.patch('/products/:id', (req, res) => {
  const product = store.update(req.params.id, req.body);
  if (!product) return res.status(404).json({ error: 'Không tìm thấy sản phẩm này.' });
  res.json(product);
});
api.delete('/products/:id', (req, res) => {
  if (!store.remove(req.params.id)) return res.status(404).json({ error: 'Không tìm thấy sản phẩm này.' });
  res.json({ ok: true });
});
api.post('/images', express.raw({ type: 'image/*', limit: '8mb' }), (req, res) => {
  if (!Buffer.isBuffer(req.body)) return res.status(400).json({ error: 'Chưa nhận được ảnh.' });
  res.status(201).json({ url: store.saveImage(req.body) });
});
api.use((req, res) => res.status(404).json({ error: 'Không có chức năng này.' }));
api.use((err, req, res, next) => {
  if (err instanceof store.InvalidProduct) return res.status(400).json({ error: err.message });
  if (err.status === 413) return res.status(413).json({ error: 'Ảnh quá lớn (tối đa 8 MB).' });
  if (err.status) return res.status(err.status).json({ error: 'Dữ liệu gửi lên không hợp lệ.' });
  console.error(err);
  res.status(500).json({ error: 'Máy chủ gặp lỗi, hãy thử lại.' });
});
app.use('/api', api);

// Trang 404
app.use((req, res) => res.status(404).sendFile(view('404.html')));

app.listen(PORT, () => {
  console.log(`Website đang chạy tại http://localhost:${PORT}`);
  console.log(`Trang quản lý sản phẩm: http://localhost:${PORT}/quan-ly`);
  if (!process.env.ADMIN_PASSWORD) console.warn('Chưa có ADMIN_PASSWORD trong file .env nên chưa đăng nhập được trang quản lý.');
});
