// Đăng nhập trang quản lý bằng một mật khẩu duy nhất, đặt trong file .env
const crypto = require('crypto');

const PASSWORD = process.env.ADMIN_PASSWORD || '';
const COOKIE = 'quanly';
const SESSION_MS = 30 * 24 * 60 * 60 * 1000; // 30 ngày
const MAX_FAILS = 10;
const LOCK_MS = 15 * 60 * 1000; // 15 phút

const sha256 = (value) => crypto.createHash('sha256').update(value).digest();
const key = sha256(`phien-dang-nhap:${PASSWORD}`); // đổi mật khẩu thì mọi phiên cũ hết hiệu lực
const sign = (value) => crypto.createHmac('sha256', key).update(value).digest('hex');
const same = (a, b) => crypto.timingSafeEqual(sha256(a), sha256(b));

const fails = new Map(); // ip -> { count, until }

function isLoggedIn(req) {
  if (!PASSWORD) return false;
  const cookie = (req.headers.cookie || '').split('; ').find((c) => c.startsWith(`${COOKIE}=`));
  if (!cookie) return false;
  const [expires, signature = ''] = cookie.slice(COOKIE.length + 1).split('.');
  return same(signature, sign(expires)) && Number(expires) > Date.now();
}

function requireLogin(req, res, next) {
  if (isLoggedIn(req)) return next();
  res.status(401).json({ error: 'Bạn cần đăng nhập lại.' });
}

function login(req, res) {
  if (!PASSWORD) {
    return res.status(503).json({ error: 'Chưa đặt mật khẩu. Hãy thêm ADMIN_PASSWORD vào file .env rồi khởi động lại.' });
  }
  const now = Date.now();
  for (const [ip, f] of fails) if (f.until < now) fails.delete(ip);

  const record = fails.get(req.ip) || { count: 0, until: 0 };
  if (record.count >= MAX_FAILS) {
    return res.status(429).json({ error: 'Nhập sai quá nhiều lần. Hãy thử lại sau 15 phút.' });
  }
  if (typeof req.body?.password !== 'string' || !same(req.body.password, PASSWORD)) {
    fails.set(req.ip, { count: record.count + 1, until: now + LOCK_MS });
    return res.status(401).json({ error: 'Mật khẩu chưa đúng.' });
  }

  fails.delete(req.ip);
  const expires = String(now + SESSION_MS);
  res.cookie(COOKIE, `${expires}.${sign(expires)}`, {
    httpOnly: true, sameSite: 'lax', secure: req.secure, maxAge: SESSION_MS,
  });
  res.json({ ok: true });
}

function logout(req, res) {
  res.clearCookie(COOKIE);
  res.json({ ok: true });
}

module.exports = { isLoggedIn, requireLogin, login, logout };
