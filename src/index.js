// Trang quản lý, CSS, JS và ảnh minh hoạ nằm trong thư mục public,
// Cloudflare tự phục vụ. File này xử lý những phần còn lại.
import notFoundPage from '../views/404.html';
import productsPage from '../views/san-pham.html';
import repairPage from '../views/sua-chua.html';
import homePage from '../views/trang-chu.html';
import * as auth from './auth.js';
import * as chat from './chat.js';
import { renderProducts, renderStrip } from './product-list.js';
import * as prices from './prices.js';
import * as stats from './stats.js';
import * as store from './store.js';

export { Shop } from './shop.js';

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;

// Đường dẫn của bản website cũ
const MOVED = { '/index.html': '/', '/sua-chua.html': '/sua-chua', '/thay-pin': '/sua-chua', '/iphone': '/san-pham' };

const html = (body, status = 200) => new Response(body, {
  status,
  headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' },
});
const fail = (status, error) => Response.json({ error }, { status });

async function readJson(request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') throw new store.InvalidProduct('Dữ liệu gửi lên không hợp lệ.');
  return body;
}

async function api(request, env, path) {
  const route = `${request.method} ${path}`;
  if (route === 'POST /hit') return stats.record(request, env);
  if (route === 'POST /chat') return chat.reply(request, env);
  if (route === 'POST /login') return auth.login(request, env, await readJson(request));
  if (route === 'POST /logout') return auth.logout(request);
  if (!auth.isLoggedIn(request, env)) return fail(401, 'Bạn cần đăng nhập lại.');

  if (route === 'GET /stats') return Response.json(await stats.read(env));
  if (route === 'GET /products') return Response.json(await store.list(env));
  if (route === 'POST /products') {
    return Response.json(await store.create(env, await readJson(request)), { status: 201 });
  }
  if (route === 'GET /prices') return Response.json(await prices.read(env));
  if (route === 'PUT /prices') return Response.json(await prices.save(env, await readJson(request)));
  if (route === 'POST /images') {
    if (Number(request.headers.get('Content-Length')) > MAX_IMAGE_BYTES) return fail(413, 'Ảnh quá lớn (tối đa 8 MB).');
    const buffer = await request.arrayBuffer();
    if (buffer.byteLength > MAX_IMAGE_BYTES) return fail(413, 'Ảnh quá lớn (tối đa 8 MB).');
    return Response.json({ url: await store.saveImage(env, buffer) }, { status: 201 });
  }

  const id = path.match(/^\/products\/([a-f0-9]+)$/)?.[1];
  if (id && request.method === 'PATCH') {
    const product = await store.update(env, id, await readJson(request));
    return product ? Response.json(product) : fail(404, 'Không tìm thấy sản phẩm này.');
  }
  if (id && request.method === 'DELETE') {
    return (await store.remove(env, id)) ? Response.json({ ok: true }) : fail(404, 'Không tìm thấy sản phẩm này.');
  }
  return fail(404, 'Không có chức năng này.');
}

async function handle(request, env) {
  const url = new URL(request.url);
  const path = url.pathname;

  if (path.startsWith('/uploads/')) {
    const image = await store.readImage(env, path);
    if (!image) return html(notFoundPage, 404);
    return new Response(image.body, {
      headers: {
        'Content-Type': image.type,
        'Cache-Control': 'public, max-age=2592000, immutable',
        'X-Content-Type-Options': 'nosniff',
      },
    });
  }
  if (path === '/') {
    // Kho sản phẩm có trục trặc thì trang giới thiệu vẫn phải mở được, chỉ thiếu dải máy đang bán
    const products = await store.list(env).catch((error) => {
      console.error(error);
      return [];
    });
    return html(homePage.replace('<!-- MAY_DANG_BAN -->\n', () => renderStrip(products)));
  }
  if (path === '/sua-chua') {
    const list = await prices.read(env).catch((error) => {
      console.error(error);
      return { note: '', models: [] };
    });
    return html(repairPage.replace('<!-- BANG_GIA -->', () => prices.renderPrices(list)));
  }
  if (path === '/san-pham') {
    const products = await store.list(env);
    return html(productsPage.replace('<!-- DANH_SACH_SAN_PHAM -->', () => renderProducts(products)));
  }
  if (path.startsWith('/api/')) return api(request, env, path.slice('/api'.length));
  if (MOVED[path]) return Response.redirect(new URL(MOVED[path], url).href, 301);
  return html(notFoundPage, 404);
}

export default {
  async fetch(request, env) {
    try {
      return await handle(request, env);
    } catch (error) {
      if (error instanceof store.InvalidProduct) return fail(400, error.message);
      console.error(error);
      return fail(500, 'Máy chủ gặp lỗi, hãy thử lại.');
    }
  },
};
