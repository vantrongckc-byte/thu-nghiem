// Đếm lượt truy cập ẩn danh: chỉ lưu tổng số theo ngày.
// Để không đếm một người nhiều lần, địa chỉ mạng được biến thành mã không đọc ngược được, mã đổi mỗi ngày
// và bị xoá khi sang ngày mới. Không đếm chủ cửa hàng (đang đăng nhập) và các máy quét tự động.
import crypto from 'node:crypto';
import { isLoggedIn } from './auth.js';
import { ARTICLES } from './articles.js';
import { shop } from './shop.js';
import { GUIDES } from './guides.js';

const PAGES = ['/', '/sua-chua', '/san-pham', '/san-pham/', '/kien-thuc', '/bao-hanh', '/so-sanh', ...GUIDES.map((g) => g.path)]; // '/san-pham/' gộp trang chi tiết mọi máy; '/kien-thuc' gộp danh sách và các bài viết
const normalize = (value) => String(value ?? '').replace(/^\/san-pham\/.+/, '/san-pham/').replace(/^\/kien-thuc\/.+/, '/kien-thuc');
const CHANNELS = ['zalo', 'facebook', 'call'];
export const BOTS = /bot|crawl|spider|slurp|preview|externalhit|headless|lighthouse|curl|wget|python/i;

// Ngày theo giờ Việt Nam, lùi lại `ago` ngày
export const dayVN = (ago = 0) => new Date(Date.now() + 7 * 3600e3 - ago * 86400e3).toISOString().slice(0, 10);

// Mã ẩn danh của một khách, chỉ dùng được trong ngày
export function visitorOf(request, env, day, purpose) {
  const ip = request.headers.get('CF-Connecting-IP') || 'local';
  const agent = request.headers.get('User-Agent') || '';
  return crypto.createHmac('sha256', `${purpose}:${env.ADMIN_PASSWORD}`).update(`${day}|${ip}|${agent}`).digest('hex').slice(0, 24);
}

function sourceOf(agent, from) {
  if (/FBAN|FBAV|Messenger/i.test(agent) || /(^|\.)(facebook\.com|messenger\.com|fb\.me|m\.me)$/i.test(from)) return 'facebook';
  if (/Zalo/i.test(agent) || /(^|\.)zalo\.(me|vn)$/i.test(from)) return 'zalo';
  if (/TikTok|BytedanceWebview|musical_ly/i.test(agent) || /(^|\.)tiktok\.com$/i.test(from)) return 'tiktok';
  if (/(^|\.)(youtube\.com|youtu\.be)$/i.test(from)) return 'youtube';
  if (/(^|\.)google\./i.test(from)) return 'google';
  return from ? 'other' : 'direct';
}

export async function record(request, env) {
  const done = new Response(null, { status: 204 });
  const agent = request.headers.get('User-Agent') || '';
  const { origin, hostname } = new URL(request.url);
  if (!env.ADMIN_PASSWORD || !agent || BOTS.test(agent) || request.headers.get('Origin') !== origin) return done;
  if (Number(request.headers.get('Content-Length')) > 1000 || isLoggedIn(request, env)) return done;

  const body = await request.json().catch(() => null);
  const rawPage = String(body?.page ?? '');
  const path = normalize(rawPage);
  const page = PAGES.includes(path) ? path : null;
  const pview = rawPage.match(/^\/san-pham\/.*([a-f0-9]{12})$/)?.[1] ?? '';
  const articleSlug = rawPage.match(/^\/kien-thuc\/([a-z0-9-]+)$/)?.[1] ?? '';
  const aview = ARTICLES.some((a) => a.slug === articleSlug) ? articleSlug : '';
  const channel = CHANNELS.includes(body?.channel) ? body.channel : null;
  if (!page && !channel) return done;

  const day = dayVN();
  const text = (value, max) => (typeof value === 'string' ? value.replace(/\s+/g, ' ').trim().slice(0, max) : '');
  const where = normalize(body.where);
  const from = typeof body.from === 'string' && body.from !== hostname ? body.from : '';
  await shop(env).hit({
    day,
    visitor: visitorOf(request, env, day, 'dem-khach'),
    page,
    pview,
    aview,
    channel,
    product: typeof body.product === 'string' ? body.product : '',
    device: /Mobi|Android|iPhone|iPad/i.test(agent) ? 'phone' : 'computer',
    source: sourceOf(agent, from),
    where: PAGES.includes(where) ? where : '',
    what: channel ? text(body.what, 80) : '',
  });
  return done;
}

const articleTitles = new Map(ARTICLES.map((a) => [a.slug, a.title]));

function summary(rows, names) {
  const pick = (kind) => Object.fromEntries(rows.filter((r) => r.kind === kind).map((r) => [r.key, r.total]));
  const sum = (counts) => Object.values(counts).reduce((a, b) => a + b, 0);
  const pages = pick('page');
  const clicks = pick('click');
  const rank = (counts, lookup, fallback) => Object.entries(counts)
    .map(([id, count]) => ({ name: lookup.get(id) ?? fallback, count }))
    .sort((a, b) => b.count - a.count);
  return {
    visitors: pick('visitor').all ?? 0,
    views: sum(pages),
    contacts: sum(clicks),
    pages,
    clicks,
    devices: pick('device'),
    sources: pick('source'),
    products: rank(pick('product'), names, 'Máy đã xoá'),
    viewedProducts: rank(pick('pview'), names, 'Máy đã xoá'),
    viewedArticles: rank(pick('aview'), articleTitles, 'Bài viết cũ'),
  };
}

export async function read(env) {
  const db = shop(env);
  const [products, today, week, month] = await Promise.all([db.list(), ...[0, 6, 29].map((ago) => db.totals(dayVN(ago)))]);
  const names = new Map(products.map((p) => [p.id, p.name]));
  return { today: summary(today, names), week: summary(week, names), month: summary(month, names) };
}
