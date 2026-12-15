// Lưu danh sách sản phẩm vào data/products.json và ảnh vào data/uploads.
// Muốn sao lưu thì chỉ cần chép cả thư mục data.
const crypto = require('crypto');
const fs = require('fs');
const path = require('path');

const DATA_DIR = process.env.DATA_DIR || path.join(__dirname, '..', 'data');
const UPLOAD_DIR = path.join(DATA_DIR, 'uploads');
const FILE = path.join(DATA_DIR, 'products.json');

const MAX_IMAGES = 8;
const IMAGE_URL = /^\/uploads\/[a-f0-9]{24}\.(jpg|png|webp)$/;

fs.mkdirSync(UPLOAD_DIR, { recursive: true });

let products = fs.existsSync(FILE) ? JSON.parse(fs.readFileSync(FILE, 'utf8')) : [];

// Ghi ra file tạm rồi đổi tên, để mất điện giữa chừng cũng không hỏng dữ liệu
function save(next) {
  fs.writeFileSync(`${FILE}.tmp`, JSON.stringify(next, null, 2));
  fs.renameSync(`${FILE}.tmp`, FILE);
  products = next;
}

class InvalidProduct extends Error {}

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
  for (const url of images) {
    if (typeof url !== 'string' || !IMAGE_URL.test(url) || !fs.existsSync(imagePath(url))) {
      throw new InvalidProduct('Có ảnh không hợp lệ, hãy chọn lại ảnh.');
    }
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

function imagePath(url) {
  return path.join(UPLOAD_DIR, path.basename(url));
}

function deleteImages(urls) {
  for (const url of urls) fs.rmSync(imagePath(url), { force: true });
}

// Máy còn hàng lên trước, trong mỗi nhóm thì máy mới thêm lên trước
function list() {
  return [...products].sort((a, b) => a.sold - b.sold || b.createdAt.localeCompare(a.createdAt));
}

function create(input) {
  const product = {
    id: crypto.randomBytes(6).toString('hex'),
    createdAt: new Date().toISOString(),
    ...clean(input),
  };
  save([...products, product]);
  return product;
}

function update(id, changes) {
  const old = products.find((p) => p.id === id);
  if (!old) return null;
  const product = { id, createdAt: old.createdAt, ...clean({ ...old, ...changes }) };
  save(products.map((p) => (p.id === id ? product : p)));
  deleteImages(old.images.filter((url) => !product.images.includes(url)));
  return product;
}

function remove(id) {
  const old = products.find((p) => p.id === id);
  if (!old) return false;
  save(products.filter((p) => p.id !== id));
  deleteImages(old.images);
  return true;
}

// Nhận diện ảnh bằng nội dung file, không tin vào tên hay loại file được gửi lên
function imageType(buffer) {
  if (buffer.length < 12) return null;
  if (buffer[0] === 0xff && buffer[1] === 0xd8 && buffer[2] === 0xff) return 'jpg';
  if (buffer.subarray(0, 8).toString('latin1') === '\x89PNG\r\n\x1a\n') return 'png';
  if (buffer.subarray(0, 4).toString('latin1') === 'RIFF' && buffer.subarray(8, 12).toString('latin1') === 'WEBP') return 'webp';
  return null;
}

function saveImage(buffer) {
  const type = imageType(buffer);
  if (!type) throw new InvalidProduct('File này không phải ảnh JPG, PNG hoặc WebP.');
  const file = `${crypto.randomBytes(12).toString('hex')}.${type}`;
  fs.writeFileSync(path.join(UPLOAD_DIR, file), buffer);
  return `/uploads/${file}`;
}

module.exports = { UPLOAD_DIR, InvalidProduct, list, create, update, remove, saveImage };
