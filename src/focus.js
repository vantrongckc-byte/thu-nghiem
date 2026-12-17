// Tìm vị trí điện thoại trong ảnh máy để khi cắt ảnh vào khung, máy nằm giữa khung.
// Dùng mô hình nhận diện đồ vật của Workers AI. Mỗi ảnh chỉ tìm một lần, kết quả lưu trong kho (bảng photo_center).
import { shop } from './shop.js';

const MODEL = '@cf/facebook/detr-resnet-50';
// Mô hình kéo giãn mọi ảnh về khung 1333 × 800 rồi mới dò, nên tọa độ trả về theo khung này dù ảnh dọc hay ngang
const MODEL_W = 1333;
const MODEL_H = 800;
const PER_VISIT = 4; // ảnh cũ chưa tìm thì mỗi lượt xem trang tìm thêm vài ảnh, không làm chậm trang

// Đọc kích thước ảnh từ phần đầu file JPG hoặc PNG
export function imageSize(bytes) {
  if (bytes[0] === 0x89 && bytes[1] === 0x50) {
    const view = new DataView(bytes.buffer, bytes.byteOffset);
    return { w: view.getUint32(16), h: view.getUint32(20) };
  }
  if (bytes[0] !== 0xff || bytes[1] !== 0xd8) return null;
  let i = 2;
  while (i + 9 < bytes.length) {
    if (bytes[i] !== 0xff) return null;
    const marker = bytes[i + 1];
    const length = (bytes[i + 2] << 8) | bytes[i + 3];
    // SOF0 … SOF15, trừ DHT (C4), JPG (C8), DAC (CC)
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
      return { h: (bytes[i + 5] << 8) | bytes[i + 6], w: (bytes[i + 7] << 8) | bytes[i + 8] };
    }
    i += 2 + length;
  }
  return null;
}

// Trả về { w, h, x, y }: x, y là tâm chiếc điện thoại lớn nhất, tính theo phần của chiều ngang và chiều dọc (0…1)
export async function findFocus(env, buffer) {
  const bytes = new Uint8Array(buffer);
  const size = imageSize(bytes);
  if (!size) return null;
  const found = await env.AI.run(MODEL, { image: [...bytes] });
  const area = ({ box }) => (box.xmax - box.xmin) * (box.ymax - box.ymin);
  const phone = (Array.isArray(found) ? found : [])
    .filter((f) => f.label === 'cell phone' && f.score >= 0.5 && f.box)
    .sort((a, b) => area(b) * b.score - area(a) * a.score)[0];
  if (!phone) return { ...size, x: 0.5, y: 0.4 };
  const { xmin, xmax, ymin, ymax } = phone.box;
  const clamp = (v) => Math.min(1, Math.max(0, v));
  return { ...size, x: clamp((xmin + xmax) / 2 / MODEL_W), y: clamp((ymin + ymax) / 2 / MODEL_H) };
}

export async function saveFocus(env, url, buffer) {
  try {
    const focus = await findFocus(env, buffer);
    if (focus) await shop(env).saveFocus(url, focus);
  } catch (error) {
    console.error('Không tìm được vị trí máy trong ảnh', url, error);
  }
}

// Gắn vị trí máy cho ảnh của từng sản phẩm. Ảnh chưa có thì tìm dần ở nền sau khi trả trang.
export async function attachFocus(env, products, ctx, readImage) {
  const known = new Map((await shop(env).focus()).map(({ url, ...focus }) => [url, focus]));
  const missing = [...new Set(products.flatMap((p) => p.images))].filter((url) => !known.has(url)).slice(0, PER_VISIT);
  if (missing.length && ctx) {
    ctx.waitUntil(Promise.all(missing.map(async (url) => {
      const image = await readImage(env, url);
      if (image) await saveFocus(env, url, await new Response(image.body).arrayBuffer());
    })));
  }
  for (const p of products) p.focus = Object.fromEntries(p.images.filter((url) => known.has(url)).map((url) => [url, known.get(url)]));
  return products;
}

// Vị trí cắt (object-position) để tâm máy nằm giữa khung có tỉ lệ ngang/dọc là `frame`
export function cropPosition(focus, frame = 1) {
  if (!focus) return '';
  const ratio = focus.w / focus.h;
  const place = (center, scaled) => Math.round(Math.min(1, Math.max(0, (center * scaled - 0.5) / (scaled - 1))) * 1000) / 10;
  if (ratio > frame * 1.01) return `${place(focus.x, ratio / frame)}% 50%`;
  if (ratio < frame / 1.01) return `50% ${place(focus.y, frame / ratio)}%`;
  return '';
}
