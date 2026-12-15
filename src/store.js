// Thông tin sản phẩm lưu trong cơ sở dữ liệu D1, ảnh lưu trong kho KV của Cloudflare
import crypto from 'node:crypto';

const MAX_IMAGES = 8;
const IMAGE_URL = /^\/uploads\/[a-f0-9]{24}\.(jpg|png|webp)$/;

export class InvalidProduct extends Error {}

let tablesReady; // mỗi lần máy chủ khởi động chỉ cần kiểm tra bảng một lần

export async function ready(db) {
  tablesReady ??= db.batch([
    db.prepare('CREATE TABLE IF NOT EXISTS products (id TEXT PRIMARY KEY, created_at TEXT NOT NULL, sold INTEGER NOT NULL, data TEXT NOT NULL)'),
    db.prepare('CREATE TABLE IF NOT EXISTS login_fails (ip TEXT PRIMARY KEY, count INTEGER NOT NULL, until INTEGER NOT NULL)'),
  ]);
  try {
    await tablesReady;
  } catch (error) {
    tablesReady = undefined;
    throw error;
  }
}

function text(value, max) {
  return typeof value === 'string' ? value.trim().slice(0, max) : '';
}

function wholeNumber(value, max, label) {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  if (!Number.isInteger(n) || n < 0 || n > max) throw new InvalidProduct(`${label} không hợp lệ.`);
  return n;
}

function clean(input) {
  const name = text(input.name, 120);
  if (!name) throw new InvalidProduct('Bạn chưa nhập tên máy.');

  const images = Array.isArray(input.images) ? input.images : [];
  if (images.length > MAX_IMAGES) throw new InvalidProduct(`Mỗi máy tối đa ${MAX_IMAGES} ảnh.`);
  if (!images.every((url) => typeof url === 'string' && IMAGE_URL.test(url))) {
    throw new InvalidProduct('Có ảnh không hợp lệ, hãy chọn lại ảnh.');
  }

  return {
    name,
    storage: text(input.storage, 20),
    color: text(input.color, 40),
    condition: text(input.condition, 80),
    battery: wholeNumber(input.battery, 100, 'Tình trạng pin'),
    price: wholeNumber(input.price, 1_000_000_000, 'Giá bán'),
    description: text(input.description, 2000),
    images: [...new Set(images)],
    sold: input.sold === true,
  };
}

const toProduct = (row) => ({ id: row.id, createdAt: row.created_at, ...JSON.parse(row.data) });
const imageKey = (url) => url.slice('/uploads/'.length);

async function find(env, id) {
  const row = await env.DB.prepare('SELECT * FROM products WHERE id = ?').bind(id).first();
  return row && toProduct(row);
}

async function deleteImages(env, urls) {
  await Promise.all(urls.map((url) => env.IMAGES.delete(imageKey(url))));
}

// Máy còn hàng lên trước, trong mỗi nhóm thì máy mới thêm lên trước
export async function list(env) {
  const { results } = await env.DB.prepare('SELECT * FROM products ORDER BY sold, created_at DESC').all();
  return results.map(toProduct);
}

export async function create(env, input) {
  const data = clean(input);
  const id = crypto.randomBytes(6).toString('hex');
  const createdAt = new Date().toISOString();
  await env.DB.prepare('INSERT INTO products (id, created_at, sold, data) VALUES (?, ?, ?, ?)')
    .bind(id, createdAt, data.sold ? 1 : 0, JSON.stringify(data)).run();
  return { id, createdAt, ...data };
}

export async function update(env, id, changes) {
  const old = await find(env, id);
  if (!old) return null;
  const data = clean({ ...old, ...changes });
  await env.DB.prepare('UPDATE products SET sold = ?, data = ? WHERE id = ?')
    .bind(data.sold ? 1 : 0, JSON.stringify(data), id).run();
  await deleteImages(env, old.images.filter((url) => !data.images.includes(url)));
  return { id, createdAt: old.createdAt, ...data };
}

export async function remove(env, id) {
  const old = await find(env, id);
  if (!old) return false;
  await env.DB.prepare('DELETE FROM products WHERE id = ?').bind(id).run();
  await deleteImages(env, old.images);
  return true;
}

/* ---------- Ảnh ---------- */

const TYPES = { jpg: 'image/jpeg', png: 'image/png', webp: 'image/webp' };

// Nhận diện ảnh bằng nội dung file, không tin vào tên hay loại file được gửi lên
function imageType(bytes) {
  const ascii = (from, to) => String.fromCharCode(...bytes.subarray(from, to));
  if (bytes.length < 12) return null;
  if (bytes[0] === 0xff && bytes[1] === 0xd8 && bytes[2] === 0xff) return 'jpg';
  if (ascii(0, 8) === '\x89PNG\r\n\x1a\n') return 'png';
  if (ascii(0, 4) === 'RIFF' && ascii(8, 12) === 'WEBP') return 'webp';
  return null;
}

export async function saveImage(env, buffer) {
  const type = imageType(new Uint8Array(buffer));
  if (!type) throw new InvalidProduct('File này không phải ảnh JPG, PNG hoặc WebP.');
  const key = `${crypto.randomBytes(12).toString('hex')}.${type}`;
  await env.IMAGES.put(key, buffer);
  return `/uploads/${key}`;
}

export async function readImage(env, url) {
  if (!IMAGE_URL.test(url)) return null;
  const body = await env.IMAGES.get(imageKey(url), 'stream');
  return body && { body, type: TYPES[url.split('.').pop()] };
}
