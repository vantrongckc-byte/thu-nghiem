// Khách để lại số điện thoại để shop gọi lại, kèm máy hoặc dịch vụ khách đang xem.
// Chỉ chủ cửa hàng xem được trong trang quản lý. Số tự xoá sau 90 ngày (src/shop.js).
import { notify } from './push.js';
import { shop } from './shop.js';
import { dayVN, visitorOf } from './stats.js';
import { productPath } from './product-list.js';

const MAX_PER_VISITOR = 5; // một người mỗi ngày gửi tối đa chừng này lần
const MAX_PER_DAY = 100; // cả website mỗi ngày nhận tối đa chừng này số, chống phá

const fail = (status, error) => Response.json({ error }, { status });
const price = (p) => (p.price === null ? 'chưa ghi giá' : `giá ${p.price.toLocaleString('vi-VN')}đ`);

// Số di động hoặc bàn ở Việt Nam, đưa về dạng 0xxxxxxxxx. Trả về '' nếu không hợp lệ.
export function cleanPhone(value) {
  const digits = String(value ?? '').replace(/[\s.()-]/g, '').replace(/^\+?84/, '0');
  return /^0\d{9,10}$/.test(digits) ? digits : '';
}

export async function add(request, env, ctx) {
  const { origin } = new URL(request.url);
  if (request.headers.get('Origin') !== origin) return fail(403, 'Gửi không thành công.');
  if (Number(request.headers.get('Content-Length')) > 2000) return fail(413, 'Nội dung quá dài.');
  const body = await request.json().catch(() => null);
  if (!body || typeof body !== 'object') return fail(400, 'Gửi không thành công, bạn thử lại nhé.');
  // Ô ẩn chỉ máy tự động mới điền: giả vờ nhận để nó không thử lại
  if (body.website) return Response.json({ ok: true });

  const phone = cleanPhone(body.phone);
  if (!phone) return fail(400, 'Số điện thoại chưa đúng, bạn kiểm tra lại giúp mình.');

  let need = typeof body.need === 'string' ? body.need.replace(/\s+/g, ' ').trim().slice(0, 300) : '';
  let link = typeof body.link === 'string' && /^\/[a-z0-9/_-]{0,160}$/i.test(body.link) ? body.link : '';
  if (typeof body.product === 'string' && body.product) {
    const p = (await shop(env).list()).find((item) => item.id === body.product);
    if (p) {
      const title = [p.name, p.storage, p.color].filter(Boolean).join(' ');
      need = p.sold ? `Hỏi máy giống ${title} (máy này đã bán)` : `Nhận video / hỏi mua ${title}, ${price(p)}`;
      link = productPath(p);
    }
  }
  if (!need) need = 'Khách muốn shop nhắn Zalo / gọi lại';

  const day = dayVN();
  const saved = await shop(env).addLead({ day, visitor: visitorOf(request, env, day, 'goi-lai'), phone, need, link }, MAX_PER_VISITOR, MAX_PER_DAY);
  if (!saved) return fail(429, 'Hôm nay đã gửi nhiều lần rồi. Bạn gọi hoặc nhắn Zalo 09 3330 9192 giúp mình nhé.');
  // Báo về điện thoại chủ cửa hàng, khách không phải chờ
  if (saved === 'new') {
    ctx.waitUntil(notify(env, { title: `Khách để lại số: ${phone.replace(/^(\d{4})(\d{3})(\d+)$/, '$1 $2 $3')}`, body: need, url: '/quan-ly', tag: `khach-${phone}` }).catch(console.error));
  }
  return Response.json({ ok: true }, { status: 201 });
}

export async function list(env) {
  const db = shop(env);
  const [leads, clicks, products] = await Promise.all([db.leads(), db.clicks(), db.list()]);
  const names = new Map(products.map((p) => [p.id, [p.name, p.storage].filter(Boolean).join(' ')]));
  return {
    leads,
    clicks: clicks.map(({ product, ...click }) => ({
      ...click,
      product: product ? names.get(product) ?? 'Máy đã xoá' : '',
      link: product && names.has(product) ? productPath(products.find((p) => p.id === product)) : '',
    })),
  };
}

export async function mark(env, id, done) {
  return shop(env).markLead(id, Boolean(done));
}
