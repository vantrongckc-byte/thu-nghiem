// Thông báo đẩy về điện thoại, máy tính của chủ cửa hàng khi có khách để lại số (Web Push, miễn phí).
// Máy nào bật thông báo trong trang quản lý thì được lưu "địa chỉ nhận". Nội dung được mã hoá
// theo chuẩn Web Push (RFC 8291) nên dịch vụ chuyển tin của Apple, Google không đọc được.
// Cặp khoá ký (VAPID) tự tạo ở lần đầu và chỉ nằm trong kho dữ liệu của website.
import { shop } from './shop.js';

const SITE = 'https://happyphone.hamtan.workers.dev';
const enc = new TextEncoder();

const b64url = (bytes) => btoa(String.fromCharCode(...new Uint8Array(bytes))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
// atob của Cloudflare đòi đủ dấu "=" ở cuối, còn khoá trình duyệt gửi lên thì bỏ đi
const unb64url = (text) => {
  const plain = text.replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(plain + '='.repeat((4 - (plain.length % 4)) % 4)), (c) => c.charCodeAt(0));
};
const byteLength = (text) => {
  try {
    return unb64url(text).length;
  } catch {
    return -1;
  }
};
const join = (...parts) => {
  const out = new Uint8Array(parts.reduce((n, p) => n + p.length, 0));
  let at = 0;
  for (const p of parts) {
    out.set(p, at);
    at += p.length;
  }
  return out;
};

async function hkdf(salt, ikm, info, length) {
  const key = await crypto.subtle.importKey('raw', ikm, 'HKDF', false, ['deriveBits']);
  return new Uint8Array(await crypto.subtle.deriveBits({ name: 'HKDF', hash: 'SHA-256', salt, info }, key, length * 8));
}

// Khoá VAPID của website, tạo một lần rồi giữ trong kho
async function vapid(env) {
  const db = shop(env);
  let saved = await db.readSetting('push-vapid');
  if (!saved) {
    const pair = await crypto.subtle.generateKey({ name: 'ECDSA', namedCurve: 'P-256' }, true, ['sign', 'verify']);
    const [privateJwk, publicRaw] = await Promise.all([
      crypto.subtle.exportKey('jwk', pair.privateKey),
      crypto.subtle.exportKey('raw', pair.publicKey),
    ]);
    saved = JSON.stringify({ privateJwk, publicKey: b64url(publicRaw) });
    // Hai máy bật cùng lúc: giữ khoá được lưu trước
    saved = await db.saveSettingOnce('push-vapid', saved);
  }
  const { privateJwk, publicKey } = JSON.parse(saved);
  return { publicKey, privateKey: await crypto.subtle.importKey('jwk', privateJwk, { name: 'ECDSA', namedCurve: 'P-256' }, false, ['sign']) };
}

export async function publicKey(env) {
  return (await vapid(env)).publicKey;
}

// Mã hoá nội dung cho một máy nhận (aes128gcm, RFC 8188 + RFC 8291)
export async function encrypt(subscription, text) {
  const receiver = unb64url(subscription.keys.p256dh);
  const auth = unb64url(subscription.keys.auth);
  const mine = await crypto.subtle.generateKey({ name: 'ECDH', namedCurve: 'P-256' }, true, ['deriveBits']);
  const minePublic = new Uint8Array(await crypto.subtle.exportKey('raw', mine.publicKey));
  const theirs = await crypto.subtle.importKey('raw', receiver, { name: 'ECDH', namedCurve: 'P-256' }, false, []);
  const shared = new Uint8Array(await crypto.subtle.deriveBits({ name: 'ECDH', public: theirs }, mine.privateKey, 256));

  const ikm = await hkdf(auth, shared, join(enc.encode('WebPush: info\0'), receiver, minePublic), 32);
  const salt = crypto.getRandomValues(new Uint8Array(16));
  const cek = await hkdf(salt, ikm, enc.encode('Content-Encoding: aes128gcm\0'), 16);
  const nonce = await hkdf(salt, ikm, enc.encode('Content-Encoding: nonce\0'), 12);
  const key = await crypto.subtle.importKey('raw', cek, 'AES-GCM', false, ['encrypt']);
  const sealed = new Uint8Array(await crypto.subtle.encrypt({ name: 'AES-GCM', iv: nonce }, key, join(enc.encode(text), new Uint8Array([2]))));

  const header = new Uint8Array(21);
  header.set(salt);
  new DataView(header.buffer).setUint32(16, 4096);
  header[20] = minePublic.length;
  return join(header, minePublic, sealed);
}

async function sign(env, endpoint) {
  const { publicKey: k, privateKey } = await vapid(env);
  const part = (value) => b64url(enc.encode(JSON.stringify(value)));
  const unsigned = `${part({ typ: 'JWT', alg: 'ES256' })}.${part({ aud: new URL(endpoint).origin, exp: Math.floor(Date.now() / 1000) + 12 * 3600, sub: SITE })}`;
  const signature = await crypto.subtle.sign({ name: 'ECDSA', hash: 'SHA-256' }, privateKey, enc.encode(unsigned));
  return `vapid t=${unsigned}.${b64url(signature)}, k=${k}`;
}

// Gửi tới mọi máy đã bật. Máy đã tắt thông báo (dịch vụ báo 404/410) thì xoá khỏi danh sách.
export async function notify(env, message) {
  const db = shop(env);
  const devices = await db.pushDevices();
  const text = JSON.stringify(message);
  const results = await Promise.all(devices.map(async (subscription) => {
    try {
      const res = await fetch(subscription.endpoint, {
        method: 'POST',
        headers: {
          Authorization: await sign(env, subscription.endpoint),
          'Content-Encoding': 'aes128gcm',
          'Content-Type': 'application/octet-stream',
          TTL: '86400',
          Urgency: 'high',
        },
        body: await encrypt(subscription, text),
      });
      if (res.status === 404 || res.status === 410) await db.removePushDevice(subscription.endpoint);
      else if (!res.ok) console.error('Gửi thông báo lỗi', res.status, await res.text());
      return res.ok;
    } catch (error) {
      console.error(error);
      return false;
    }
  }));
  return { devices: devices.length, sent: results.filter(Boolean).length };
}

// Lưu máy vừa bật thông báo. Chỉ nhận địa chỉ của dịch vụ đẩy thật (https) và đúng dạng khoá.
export async function addDevice(env, body) {
  const { endpoint, keys } = body?.subscription ?? {};
  const valid = typeof endpoint === 'string' && endpoint.startsWith('https://') && endpoint.length < 1000
    && typeof keys?.p256dh === 'string' && byteLength(keys.p256dh) === 65
    && typeof keys?.auth === 'string' && byteLength(keys.auth) === 16;
  if (!valid) return false;
  await shop(env).savePushDevice({ endpoint, keys: { p256dh: keys.p256dh, auth: keys.auth } });
  return true;
}

export async function removeDevice(env, body) {
  if (typeof body?.endpoint !== 'string') return false;
  await shop(env).removePushDevice(body.endpoint);
  return true;
}
