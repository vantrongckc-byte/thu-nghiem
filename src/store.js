// Kiểm tra và lưu sản phẩm (thông tin trong shop.js, ảnh trong kho KV của Cloudflare)
import crypto from 'node:crypto';
import { upgrade } from './organize.js';
import { withDefaults } from './defaults.js';
import { shop } from './shop.js';

const MAX_IMAGES = 8;
const IMAGE_URL = /^\/uploads\/[a-f0-9]{24}\.(jpg|png|webp)$/;

export class InvalidProduct extends Error {}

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
    origin: text(input.origin, 80),
    condition: text(input.condition, 80),
    battery: wholeNumber(input.battery, 100, 'Tình trạng pin'),
    cycles: wholeNumber(input.cycles, 10_000, 'Số lần sạc'),
    warranty: text(input.warranty, 120),
    price: wholeNumber(input.price, 1_000_000_000, 'Giá bán'),
    // Ba danh sách, mỗi dòng một ý
    features: text(input.features, 1500),
    included: text(input.included, 600),
    delivery: text(input.delivery, 600),
    description: text(input.description, 2000),
    images: [...new Set(images)],
    sold: input.sold === true,
  };
}

const imageKey = (url) => url.slice('/uploads/'.length);

async function deleteImages(env, urls) {
  await Promise.all(urls.map((url) => env.IMAGES.delete(imageKey(url))));
  if (urls.length) await shop(env).removeFocus(urls);
}

export const list = async (env) => (await shop(env).list()).map(upgrade).map(withDefaults);

// Các máy đã đăng fanpage, theo mã máy
export const posts = async (env) => new Map((await shop(env).posts()).map(({ id, ...post }) => [id, post]));

export async function create(env, input) {
  const product = {
    id: crypto.randomBytes(6).toString('hex'),
    createdAt: new Date().toISOString(),
    ...clean(input),
  };
  await shop(env).save(product);
  return product;
}

export async function update(env, id, changes) {
  const old = upgrade(await shop(env).find(id));
  if (!old) return null;
  const product = { id, createdAt: old.createdAt, ...clean({ ...old, ...changes }) };
  await shop(env).save(product);
  await deleteImages(env, old.images.filter((url) => !product.images.includes(url)));
  return product;
}

export async function remove(env, id) {
  const old = await shop(env).find(id);
  if (!old) return false;
  await shop(env).remove(id);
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
