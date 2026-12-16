// Viết bài đăng fanpage từ thông tin một máy. Dùng chung cho trang quản lý và lệnh soạn bài lam-bai.mjs.

const OPENINGS = [
  (name) => `Shop em có cây ${name} nè cả nhà mình 😄`,
  (name) => `Cả nhà mình ai đang tìm ${name} thì ghé shop em nha 😄`,
  (name) => `${name} có sẵn ở shop em nè anh em ơi 😄`,
];

const list = (text) => (text ?? '').split('\n').map((line) => line.trim()).filter(Boolean);
const lower = (text) => (/^\p{Lu}[\p{Ll} ]/u.test(text) ? text[0].toLowerCase() + text.slice(1) : text);
const tag = (text) => `#${text.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').replace(/[^A-Za-z0-9]/g, '')}`;

// Tên cửa hàng, đời máy, hãng, rồi khu vực
function hashtags(name, delivery) {
  const toSaigon = delivery.some((line) => /sài gòn|hồ chí minh|hcm/i.test(line));
  return [...new Set(['Happyphone', name, name.split(' ')[0], 'MuaBanDienThoai', 'HamTan', 'LamDong', ...(toSaigon ? ['SaiGon'] : [])].map(tag))].join(' ');
}

export function writePost(p, link, { opening, extra = [] } = {}) {
  const name = p.name.replace(/^oppo\b/i, 'OPPO');
  const pick = OPENINGS[parseInt(p.id.slice(-2), 16) % OPENINGS.length];
  const battery = [p.battery !== null && `${p.battery}%`, p.cycles !== null && `đã sạc ${p.cycles} lần`].filter(Boolean).join(', ');
  const included = list(p.included);
  const delivery = list(p.delivery).filter((line) => !/hàm tân/i.test(line));
  const details = [
    p.origin && `Máy ${lower(p.origin.replace(/^máy /i, ''))}`,
    p.condition,
    ...extra,
    battery && `Pin ${battery}`,
    ...list(p.features),
    p.warranty && `Bảo hành ${p.warranty.replace(/^bảo hành /i, '')}`,
    included.length && `Tặng kèm: ${included.map(lower).join(', ')}`,
    ...list(p.description),
  ].filter(Boolean);
  return [
    opening || pick(name), '',
    `📱 ${[name, p.storage, p.color].filter(Boolean).join(' ')}`,
    ...details.map((line) => `🔹 ${line}`), '',
    `💰 Giá: ${p.price === null ? 'inbox em nhé' : `${p.price.toLocaleString('vi-VN')} VND`}`, '',
    '📍 Máy sẵn tại Hàm Tân, Lâm Đồng (9h30 – 20h00)',
    ...delivery.map((line) => `🚚 ${line}`),
    `👉 Xem đủ ảnh và thông tin: ${link}`, '',
    '☎️ Call / Zalo: 09 3330 9192 Trọng', '',
    hashtags(name, delivery),
  ].join('\n');
}
