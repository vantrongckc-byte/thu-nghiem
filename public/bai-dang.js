// Viết bài đăng fanpage từ thông tin một máy. Dùng chung cho trang quản lý và lệnh soạn bài lam-bai.mjs.

// Câu mở đầu nói với người mua. Claude viết câu riêng cho từng máy, nút trong trang quản lý thì xoay vòng các câu này.
const OPENINGS = [
  (name) => `Ai đang tìm ${name} thì xem thử cây này nha 👀`,
  (name) => `${name} đang chờ chủ mới ở shop em nè 😄`,
  (name) => `Cả nhà mình ai cần ${name} thì cây này đáng xem lắm nha 💙`,
];

const list = (text) => (text ?? '').split('\n').map((line) => line.trim()).filter(Boolean);
const lower = (text) => (/^\p{Lu}[\p{Ll} ]/u.test(text) ? text[0].toLowerCase() + text.slice(1) : text);
const tag = (text) => `#${text.normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/[đĐ]/g, 'd').replace(/[^A-Za-z0-9]/g, '')}`;

// Tên cửa hàng, đời máy, hãng, rồi khu vực
function hashtags(name, delivery) {
  const toSaigon = delivery.some((line) => /sài gòn|hồ chí minh|hcm/i.test(line));
  return [...new Set(['Happyphone', name, name.split(' ')[0], 'MuaBanDienThoai', 'HamTan', 'LamDong', ...(toSaigon ? ['SaiGon'] : [])].map(tag))].join(' ');
}

// Câu ngắn: viết hoa chữ đầu (trừ tên như iPhone, iPad), có dấu chấm cuối
const sentence = (text) => {
  const clean = text.trim().replace(/[.,;:]+$/, '');
  if (!clean) return '';
  return `${/^\p{Ll}\p{Lu}/u.test(clean) ? clean : clean[0].toUpperCase() + clean.slice(1)}.`;
};

// Dòng có số điện thoại thì bỏ, vì cuối bài đã có số của cửa hàng
const noPhone = (line) => !/(?:\d[\s.-]?){9,}/.test(line);

// Kiểu bài học từ các fanpage lớn: câu mở đầu nói với người mua, thông tin chính viết thành vài câu ngắn,
// thông số mỗi dòng một ý, chỉ quà tặng, bảo hành và giá có biểu tượng, cuối bài mời bình luận hoặc nhắn Zalo.
export function writePost(p, link, { opening, extra = [] } = {}) {
  const name = p.name.replace(/^oppo\b/i, 'OPPO');
  const pick = OPENINGS[parseInt(p.id.slice(-2), 16) % OPENINGS.length];
  const included = list(p.included).map((item) => item.replace(/^tặng\s+/i, '')).filter(Boolean);
  const delivery = list(p.delivery).filter((line) => !/hàm tân/i.test(line) && noPhone(line));
  const intro = [
    [name, p.storage, p.color].filter(Boolean).join(' '),
    p.origin && `máy ${lower(p.origin.replace(/^máy /i, ''))}`,
    p.condition && lower(p.condition),
  ].filter(Boolean).join(', ');
  const features = list(p.features).filter(noPhone);
  const short = features.length <= 3; // ít ý thì viết liền thành câu, nhiều ý (thường là thông số) thì mỗi ý một dòng
  const battery = p.battery !== null && `Pin còn ${p.battery}%${p.cycles !== null ? `, mới sạc ${p.cycles} lần` : ''}`;
  const sections = [
    [opening || pick(name)],
    [[intro, battery, ...(short ? features : [])].filter(Boolean).map(sentence).join(' ')],
    [...(short ? [] : features), ...extra, ...list(p.description).filter(noPhone)],
    [
      included.length && `🎁 Tặng kèm ${included.map(lower).join(', ')}`,
      p.warranty && `🛡️ Bảo hành ${p.warranty.replace(/^bảo hành /i, '')}`,
      `💰 ${p.price === null ? 'Giá: inbox em nhé' : `${p.price.toLocaleString('vi-VN')}đ`}`,
    ],
    [
      `📍 Máy sẵn ở Hàm Tân${delivery.map((line) => `, ${lower(line)}`).join('')}`,
      '💬 Bình luận hoặc nhắn Zalo 09 3330 9192 (Trọng), em gửi thêm video máy cho mình xem nhé!',
      '🕘 Mở cửa 9h30 – 20h00',
      `👉 Xem đủ ảnh: ${link}`,
    ],
    [hashtags(name, delivery)],
  ];
  return sections.map((lines) => lines.filter(Boolean).join('\n')).filter(Boolean).join('\n\n');
}
