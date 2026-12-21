// Trang quản lý, CSS, JS và ảnh minh hoạ nằm trong thư mục public,
// Cloudflare tự phục vụ. File này xử lý những phần còn lại.
import notFoundPage from '../views/404.html';
import productPage from '../views/chi-tiet-may.html';
import privacyPage from '../views/quyen-rieng-tu.html';
import warrantyPage from '../views/bao-hanh.html';
import comparePage from '../views/so-sanh.html';
import productsPage from '../views/san-pham.html';
import repairPage from '../views/sua-chua.html';
import homePage from '../views/trang-chu.html';
import modelPage from '../views/dong-may.html';
import listPage from '../views/kien-thuc.html';
import articlePage from '../views/bai-viet.html';
import { ARTICLES, articlePath, articleSharePost, findArticle, renderArticle, renderFeaturedArticles, renderList } from './articles.js';
import { shop } from './shop.js';
import { GUIDES, renderGuide } from './guides.js';
import { withLayout } from './layout.js';
import { attachFocus, saveFocus } from './focus.js';
import * as auth from './auth.js';
import * as chat from './chat.js';
import * as fanpage from './fanpage.js';
import * as leads from './leads.js';
import * as push from './push.js';
import * as reactions from './reactions.js';
import { organize } from './organize.js';
import { fillModelPage, fillProductPage, productPath, renderCompare, renderProducts, renderShowcase, renderStrip } from './product-list.js';
import { addHeadTags, guideTags, productTags, sitemap } from './seo.js';
import { privateNumbers } from './photo-check.js';
import * as prices from './prices.js';
import * as stats from './stats.js';
import * as store from './store.js';
import { renderTrust } from './trust.js';

export { Shop } from './shop.js';

const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const MAX_ORIGINAL_BYTES = 30 * 1024 * 1024; // ảnh gốc gửi lên để đổi sang JPG

// Đường dẫn của bản website cũ
const MOVED = { '/index.html': '/', '/sua-chua.html': '/sua-chua', '/thay-pin': '/sua-chua', '/iphone': '/san-pham' };

const html = (body, status = 200) => new Response(body, {
  status,
  headers: { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-cache' },
});
const fail = (status, error) => Response.json({ error }, { status });

// Gắn số cảm xúc và vị trí máy trong ảnh (để cắt ảnh cho máy nằm giữa khung) vào từng máy.
// Đọc không được thì máy vẫn hiện, chỉ thiếu số cảm xúc hoặc ảnh cắt chính giữa.
async function listWithReactions(env, ctx) {
  const [products, counts] = await Promise.all([
    store.list(env),
    reactions.counts(env).catch((error) => {
      console.error(error);
      return new Map();
    }),
  ]);
  const list = products.map((p) => ({ ...p, reactions: counts.get(p.id) ?? {}, focus: {} }));
  return attachFocus(env, list, ctx, store.readImage).catch((error) => {
    console.error(error);
    return list;
  });
}

async function readJson(request) {
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') throw new store.InvalidProduct('Dữ liệu gửi lên không hợp lệ.');
  return body;
}

async function api(request, env, path, ctx) {
  const route = `${request.method} ${path}`;
  if (route === 'POST /hit') return stats.record(request, env);
  if (route === 'POST /chat') return chat.reply(request, env);
  if (route === 'POST /goi-lai') return leads.add(request, env, ctx);
  if (route === 'POST /cam-xuc') return reactions.react(request, env);
  if (route === 'POST /login') return auth.login(request, env, await readJson(request));
  if (route === 'POST /logout') return auth.logout(request);
  if (!auth.isLoggedIn(request, env)) return fail(401, 'Bạn cần đăng nhập lại.');

  if (route === 'GET /stats') return Response.json(await stats.read(env));
  if (route === 'GET /leads') return Response.json(await leads.list(env));
  if (route === 'GET /push') return Response.json({ key: await push.publicKey(env) });
  if (route === 'POST /push') return (await push.addDevice(env, await readJson(request))) ? Response.json({ ok: true }) : fail(400, 'Máy này chưa bật được thông báo.');
  if (route === 'DELETE /push') return Response.json({ ok: await push.removeDevice(env, await readJson(request)) });
  if (route === 'POST /push/test') {
    return Response.json(await push.notify(env, { title: 'Thông báo thử', body: 'Máy này đã nhận được thông báo khi có khách để lại số.', url: '/quan-ly' }));
  }
  const lead = path.match(/^\/leads\/(\d+)$/)?.[1];
  if (lead && request.method === 'PATCH') {
    return (await leads.mark(env, Number(lead), (await readJson(request)).done)) ? Response.json({ ok: true }) : fail(404, 'Không tìm thấy số này.');
  }
  if (route === 'GET /products') {
    const [products, posts] = await Promise.all([listWithReactions(env, ctx), store.posts(env)]);
    return Response.json(products.map((p) => ({ ...p, path: productPath(p), posted: posts.get(p.id) ?? null })));
  }
  if (route === 'POST /products') {
    return Response.json(await store.create(env, await readJson(request)), { status: 201 });
  }
  if (route === 'POST /organize') return Response.json(await organize(env, (await readJson(request)).text));
  if (route === 'GET /prices') return Response.json(await prices.read(env));
  if (route === 'GET /bao-gia') return Response.json(await prices.quote(env));
  if (route === 'PUT /prices') return Response.json(await prices.save(env, await readJson(request)));
  // Ảnh trình duyệt không mở được (HEIC, TIFF...) thì Cloudflare đổi sang JPG nhỏ gọn rồi trả lại cho trang quản lý
  if (route === 'POST /images/convert') {
    if (Number(request.headers.get('Content-Length')) > MAX_ORIGINAL_BYTES) return fail(413, 'Ảnh quá lớn (tối đa 30 MB).');
    try {
      const result = await env.PHOTOS.input(request.body)
        .transform({ width: 2000, height: 2000, fit: 'scale-down' })
        .output({ format: 'image/jpeg', quality: 90 });
      return new Response(result.image(), { headers: { 'Content-Type': 'image/jpeg', 'Cache-Control': 'no-store' } });
    } catch {
      return fail(415, 'Không đọc được ảnh này.');
    }
  }
  if (route === 'POST /images' || route === 'POST /images/check') {
    if (Number(request.headers.get('Content-Length')) > MAX_IMAGE_BYTES) return fail(413, 'Ảnh quá lớn (tối đa 8 MB).');
    const buffer = await request.arrayBuffer();
    if (buffer.byteLength > MAX_IMAGE_BYTES) return fail(413, 'Ảnh quá lớn (tối đa 8 MB).');
    if (route.endsWith('check')) return Response.json({ shows: await privateNumbers(env, buffer) });
    const url = await store.saveImage(env, buffer);
    ctx.waitUntil(saveFocus(env, url, buffer));
    return Response.json({ url }, { status: 201 });
  }

  if (route === 'GET /fanpage') return Response.json(await fanpage.status(env));
  if (route === 'POST /fanpage') return Response.json(await fanpage.connect(env, await readJson(request)));
  if (route === 'POST /fanpage/photos') return Response.json(await fanpage.uploadPhoto(env, request));
  if (route === 'GET /fanpage/old-links') return Response.json(await fanpage.findOldLinkPosts(env));
  if (route === 'POST /fanpage/migrate-links') return Response.json(await fanpage.migrateOldLinkPosts(env));
  if (route === 'GET /pixel') return Response.json({ id: (await shop(env).readSetting('meta-pixel')) ?? '' });
  if (route === 'PUT /pixel') {
    const id = String((await readJson(request)).id ?? '').trim();
    if (id && !/^\d{10,20}$/.test(id)) return fail(400, 'Mã Meta Pixel chỉ gồm 10–20 chữ số.');
    if (id) await shop(env).saveSetting('meta-pixel', id);
    else await shop(env).removeSetting('meta-pixel');
    return Response.json({ id });
  }

  if (route === 'GET /articles') {
    const origin = new URL(request.url).origin;
    const rows = await shop(env).articlePosts();
    const posted = new Map(rows.map((r) => [r.slug, { at: r.at, scheduled: r.scheduled, url: r.url }]));
    return Response.json(ARTICLES.map((a) => ({
      slug: a.slug,
      title: a.title,
      image: a.image ?? '/images/trong-2.jpg',
      path: articlePath(a),
      postText: articleSharePost(a, origin),
      posted: posted.get(a.slug) ?? null,
    })));
  }

  const [, articleSlug, articleAction] = path.match(/^\/articles\/([a-z0-9-]+)\/fanpage(\/done)?$/) ?? [];
  if (articleSlug && request.method === 'POST') {
    const found = ARTICLES.find((a) => a.slug === articleSlug);
    if (!found) return fail(404, 'Không tìm thấy bài viết này.');
    return Response.json(articleAction ? await fanpage.markArticlePosted(env, found.slug) : await fanpage.publishArticle(env, found.slug, await readJson(request)));
  }

  const [, toPost, action] = path.match(/^\/products\/([a-f0-9]+)\/fanpage(\/done|\/draft)?$/) ?? [];
  if (toPost && request.method === 'POST') {
    const product = (await store.list(env)).find((p) => p.id === toPost);
    if (!product) return fail(404, 'Không tìm thấy sản phẩm này.');
    if (action === '/draft') {
      const body = await readJson(request).catch(() => ({}));
      const link = new URL(request.url).origin + productPath(product);
      return Response.json(await fanpage.draftProductPost(env, product, link, typeof body.prevStyle === 'string' ? body.prevStyle : ''));
    }
    return Response.json(action ? await fanpage.markPosted(env, product) : await fanpage.publish(env, product, await readJson(request)));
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

async function handle(request, env, ctx) {
  const url = new URL(request.url);
  if (url.hostname === 'www.happyphonehamtan.com' || (url.hostname === 'happyphone.hamtan.workers.dev' && (request.method === 'GET' || request.method === 'HEAD'))) {
    url.hostname = 'happyphonehamtan.com';
    return Response.redirect(url.href, 301);
  }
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
  if (path.startsWith('/api/')) return api(request, env, path.slice('/api'.length), ctx);
  if (MOVED[path]) return Response.redirect(new URL(MOVED[path], url).href, 301);
  if (path === '/sitemap.xml') {
    const products = await listWithReactions(env, ctx).catch(() => []);
    return new Response(sitemap(products, url.origin), { headers: { 'Content-Type': 'application/xml; charset=utf-8', 'Cache-Control': 'public, max-age=3600' } });
  }
  const pixel = await shop(env).readSetting('meta-pixel').catch(() => '') ?? '';
  if (path === '/') {
    // Kho sản phẩm có trục trặc thì trang giới thiệu vẫn phải mở được, chỉ thiếu dải máy đang bán
    const [products, trust] = await Promise.all([
      listWithReactions(env, ctx).catch((error) => {
        console.error(error);
        return [];
      }),
      renderTrust(env),
    ]);
    return html(withLayout(addHeadTags(homePage, '/', url.origin), '/', true, pixel)
      .replace('<!-- CON_SO -->', () => trust)
      .replace('<!-- MAY_DANG_BAN -->\n', () => {
        // Ô máy lớn cho dòng có trang tìm hiểu, máy còn lại vẫn nằm ở dải thẻ nhỏ bên dưới
        const showcase = renderShowcase(products);
        const rest = products.filter((p) => !showcase.shown.has(p.id));
        return showcase.html + renderStrip(rest, showcase.html ? 'Máy khác đang bán' : undefined, undefined, true);
      })
      .replace('<!-- BAI_VIET_NOI_BAT -->\n', () => renderFeaturedArticles()));
  }
  if (path === '/sua-chua') {
    const list = await prices.read(env).catch((error) => {
      console.error(error);
      return { note: '', models: [] };
    });
    return html(withLayout(addHeadTags(repairPage, '/sua-chua', url.origin), '/sua-chua', true, pixel).replace('<!-- BANG_GIA -->', () => prices.renderPrices(list)).replace('<!-- BANG_GIA_MAN_HINH -->', () => prices.renderScreens()));
  }
  if (path === '/san-pham') {
    const products = await listWithReactions(env, ctx);
    return html(withLayout(addHeadTags(productsPage, '/san-pham', url.origin), '/san-pham', true, pixel).replace('<!-- DANH_SACH_SAN_PHAM -->', () => renderProducts(products)));
  }
  if (path.startsWith('/san-pham/')) {
    const id = path.match(/([a-f0-9]{12})$/)?.[1];
    // Không đọc được danh sách đã đăng fanpage thì khách vẫn phải xem được máy
    const [products, posts] = await Promise.all([listWithReactions(env, ctx), store.posts(env).catch(() => new Map())]);
    const product = products.find((p) => p.id === id);
    // Máy đã bị xoá khỏi trang quản lý: đưa khách về danh sách
    if (!product) return Response.redirect(new URL('/san-pham', url).href, 302);
    return html(withLayout(productTags(fillProductPage(productPage, { ...product, posted: posts.has(id) }, products, url.origin), product, url.origin), '/san-pham', false, pixel));
  }
  const guide = GUIDES.find((g) => g.path === path);
  if (guide) {
    const products = await listWithReactions(env, ctx).catch((error) => {
      console.error(error);
      return [];
    });
    return html(withLayout(guideTags(fillModelPage(renderGuide(modelPage, guide), guide, products, url.origin), guide, url.origin), '/san-pham', false, pixel));
  }
  if (path === '/kien-thuc') return html(withLayout(addHeadTags(renderList(listPage), path, url.origin), '/kien-thuc', true, pixel));
  const article = findArticle(path);
  if (article) return html(withLayout(renderArticle(articlePage, article, url.origin), '/kien-thuc', false, pixel));
  if (path === '/quyen-rieng-tu') return html(withLayout(addHeadTags(privacyPage, path, url.origin), '', true, pixel));
  if (path === '/bao-hanh') return html(withLayout(addHeadTags(warrantyPage, path, url.origin), '', true, pixel));
  if (path === '/so-sanh') {
    // Hai mã máy cách nhau dấu phẩy; thiếu máy nào (đã xoá) thì về danh sách máy
    const ids = (url.searchParams.get('may') ?? '').split(',').filter((id) => /^[a-f0-9]{12}$/.test(id)).slice(0, 2);
    const products = await listWithReactions(env, ctx);
    const pair = ids.map((id) => products.find((p) => p.id === id)).filter(Boolean);
    if (pair.length < 2 || pair[0] === pair[1]) return Response.redirect(new URL('/san-pham', url).href, 302);
    const title = pair.map((p) => p.name).join(' và ');
    return html(withLayout(comparePage.replaceAll('{{TIEU_DE}}', () => title.replace(/[<>&"]/g, '')).replace('<!-- SO_SANH -->', () => renderCompare(...pair, products.filter((p) => !p.sold || pair.includes(p)))), '/san-pham', false, pixel));
  }
  return html(notFoundPage, 404);
}

export default {
  async fetch(request, env, ctx) {
    try {
      return await handle(request, env, ctx);
    } catch (error) {
      if (error instanceof store.InvalidProduct) return fail(400, error.message);
      console.error(error);
      return fail(500, 'Máy chủ gặp lỗi, hãy thử lại.');
    }
  },
};
