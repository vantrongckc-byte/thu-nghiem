// Đăng nhập trang quản lý bằng một mật khẩu duy nhất (ADMIN_PASSWORD)
import crypto from 'node:crypto';

const COOKIE = 'quanly';
const SESSION_SECONDS = 30 * 24 * 60 * 60; // 30 ngày
const MAX_FAILS = 10;
const LOCK_MS = 15 * 60 * 1000; // 15 phút

const sha256 = (value) => crypto.createHash('sha256').update(value).digest();
const same = (a, b) => crypto.timingSafeEqual(sha256(a), sha256(b));

// Khoá ký phụ thuộc mật khẩu: đổi mật khẩu thì mọi phiên cũ hết hiệu lực
const sign = (env, value) => crypto
  .createHmac('sha256', sha256(`phien-dang-nhap:${env.ADMIN_PASSWORD}`)).update(value).digest('hex');

function cookie(request, value, maxAge) {
  const secure = new URL(request.url).protocol === 'https:' ? '; Secure' : '';
  return `${COOKIE}=${value}; Max-Age=${maxAge}; Path=/; HttpOnly; SameSite=Lax${secure}`;
}

export function isLoggedIn(request, env) {
  if (!env.ADMIN_PASSWORD) return false;
  const found = (request.headers.get('Cookie') || '').split('; ').find((c) => c.startsWith(`${COOKIE}=`));
  if (!found) return false;
  const [expires, signature = ''] = found.slice(COOKIE.length + 1).split('.');
  return same(signature, sign(env, expires)) && Number(expires) > Date.now();
}

export async function login(request, env, body) {
  if (!env.ADMIN_PASSWORD) {
    return Response.json({ error: 'Website chưa được đặt mật khẩu quản lý (ADMIN_PASSWORD).' }, { status: 503 });
  }
  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  const now = Date.now();
  await env.DB.prepare('DELETE FROM login_fails WHERE until < ?').bind(now).run();
  const fails = await env.DB.prepare('SELECT count FROM login_fails WHERE ip = ?').bind(ip).first('count');
  if (fails >= MAX_FAILS) {
    return Response.json({ error: 'Nhập sai quá nhiều lần. Hãy thử lại sau 15 phút.' }, { status: 429 });
  }

  if (typeof body.password !== 'string' || !same(body.password, env.ADMIN_PASSWORD)) {
    await env.DB.prepare('INSERT INTO login_fails (ip, count, until) VALUES (?1, 1, ?2) ON CONFLICT (ip) DO UPDATE SET count = count + 1, until = ?2')
      .bind(ip, now + LOCK_MS).run();
    return Response.json({ error: 'Mật khẩu chưa đúng.' }, { status: 401 });
  }

  await env.DB.prepare('DELETE FROM login_fails WHERE ip = ?').bind(ip).run();
  const expires = String(now + SESSION_SECONDS * 1000);
  return Response.json({ ok: true }, {
    headers: { 'Set-Cookie': cookie(request, `${expires}.${sign(env, expires)}`, SESSION_SECONDS) },
  });
}

export function logout(request) {
  return Response.json({ ok: true }, { headers: { 'Set-Cookie': cookie(request, '', 0) } });
}
