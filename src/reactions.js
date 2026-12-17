// Cảm xúc khách thả cho từng máy, giống nút cảm xúc của Facebook. Mỗi người một cảm xúc cho mỗi máy,
// bấm lại để bỏ, bấm cái khác để đổi. Trình duyệt của khách tự tạo một mã ngẫu nhiên (public/cam-xuc.js)
// để nhớ người đó đã chọn gì. Shop chỉ xem được tổng số, không biết ai thả.
import { shop } from './shop.js';
import { BOTS, dayVN, visitorOf } from './stats.js';

// Mã, biểu tượng, tên. Không có Buồn và Phẫn nộ để trang bán máy không hiện cảm xúc xấu.
export const KINDS = [
  ['thich', '👍', 'Thích'],
  ['yeu', '❤️', 'Yêu thích'],
  ['thuong', '🥰', 'Thương thương'],
  ['haha', '😆', 'Haha'],
  ['wow', '😮', 'Wow'],
];
const KEYS = KINDS.map(([key]) => key);

const MAX_PER_VISITOR = 60; // một người mỗi ngày bấm tối đa chừng này lần
const MAX_PER_DAY = 3000; // cả website mỗi ngày, chống bấm phá

const fail = (status, error) => Response.json({ error }, { status });

export async function react(request, env) {
  const { origin } = new URL(request.url);
  const agent = request.headers.get('User-Agent') || '';
  if (request.headers.get('Origin') !== origin || !agent || BOTS.test(agent)) return fail(403, 'Chưa thả được cảm xúc.');
  if (Number(request.headers.get('Content-Length')) > 500) return fail(413, 'Nội dung quá dài.');
  const body = await request.json().catch(() => null);
  const product = typeof body?.product === 'string' && /^[a-f0-9]{12}$/.test(body.product) ? body.product : '';
  const reactor = typeof body?.reactor === 'string' && /^[a-f0-9-]{16,40}$/.test(body.reactor) ? body.reactor : '';
  const kind = body?.kind ? (KEYS.includes(body.kind) ? body.kind : null) : '';
  if (!product || !reactor || kind === null) return fail(400, 'Chưa thả được cảm xúc, bạn thử lại nhé.');

  const day = dayVN();
  const counts = await shop(env).react({ day, visitor: visitorOf(request, env, day, 'cam-xuc'), product, reactor, kind }, MAX_PER_VISITOR, MAX_PER_DAY);
  if (counts === null) return fail(404, 'Máy này không còn trên website.');
  if (counts === false) return fail(429, 'Hôm nay bạn bấm nhiều quá rồi, mai thử lại nhé.');
  return Response.json({ counts });
}

// Số cảm xúc của từng máy: Map(mã máy → { thich: 3, yeu: 1 })
export async function counts(env) {
  const map = new Map();
  for (const { product, kind, n } of await shop(env).reactions()) {
    map.set(product, { ...map.get(product), [kind]: n });
  }
  return map;
}
