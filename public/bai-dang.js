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

// Lỗi, trầy xước của máy: luôn phải ghi, không được lược
// Cả từ, không khớp giữa chữ (ví dụ "ám" trong "tám", "ốc" trong "tốc")
// Không dùng (?<!...) vì Safari trên iPhone đời cũ chưa hiểu, trang quản lý sẽ hỏng
const words = (list) => new RegExp(`(?:^|[^\\p{L}])(?:${list})(?!\\p{L})`, 'iu');
const DEFECT = words('lỗi|trầy|xước|cấn|móp|ám|sọc|đốm|hỏng|không (?:nhận|lên|hoạt động|dùng được|sạc)|yếu|thay (?:màn|pin|vỏ)|đã sửa|bung|ố vàng|chai pin|bể|nứt|liệt');
// Câu nói về tình trạng máy (nguyên bản, chức năng...), giữ tối đa 2 câu ngắn
const STATE = words('nguyên bản|zin|ốc|chức năng|ngoại hình|like ?new|keng|\\d{2}%|chưa (?:sửa|bung)');
// "không lỗi", "chưa trầy" là khen máy, không phải lỗi
const NOFAULT = words('(?:không|chưa|ko|k)(?: có| hề| từng| bị)? (?:lỗi|trầy|xước|cấn|móp|bể|nứt|sọc|ám|đốm|hỏng)(?:(?: |, | hay | hoặc )(?:lỗi|trầy|xước|cấn|móp|bể|nứt|sọc|ám|đốm|hỏng))*(?: lầm| gì| nào)?');
const faulty = (line) => DEFECT.test(line.replace(new RegExp(NOFAULT.source, 'giu'), ' '));
const DELIVER = words('giao (?:lên|hàng|tận|tới|về|máy|đi|trong|toàn)|có giao|ship|gửi xe');
// Thông số đáng nói nhất, theo thứ tự ưu tiên. Chỉ lấy 2 ý, phần còn lại khách xem trên web.
const HIGHLIGHTS = [/màn hình/i, /chip|vi xử lý|snapdragon|dimensity|helio|exynos|tensor|\ba\d{2}\b/i, /camera/i, /pin .*mah|\d[\d.]* ?mah/i];
const tooLong = (line) => line.length > 70;

// Chọn vài ý đáng giá trong phần "Tình trạng máy". Không chép nguyên danh sách thông số hay đoạn mô tả:
// chủ cửa hàng đã phàn nàn bài bị dài như bảng thông số (18/12/2026).
function keyPoints(features) {
  const lines = features.filter((line) => noPhone(line) && !DELIVER.test(line));
  const defects = lines.filter(faulty);
  const states = lines.filter((line) => !faulty(line) && (STATE.test(line) || NOFAULT.test(line)) && !tooLong(line)).slice(0, 2);
  const specs = [];
  for (const pattern of HIGHLIGHTS) {
    const line = lines.find((x) => pattern.test(x) && !tooLong(x) && !specs.includes(x) && !states.includes(x) && !defects.includes(x));
    if (line && specs.length < 2) specs.push(line);
  }
  return { defects, states, specs, delivery: features.filter((line) => DELIVER.test(line) && noPhone(line)) };
}

// Kiểu bài học từ fanpage TrueSmart: câu mở đầu nói với người mua, vài câu ngắn về điều đáng giá nhất của máy,
// quà tặng, bảo hành và giá có biểu tượng, cuối bài mời bình luận hoặc nhắn Zalo. Đủ thông số để ở trang của máy.
export function writePost(p, link, { opening, extra = [] } = {}) {
  const name = p.name.replace(/^oppo\b/i, 'OPPO');
  const pick = OPENINGS[parseInt(p.id.slice(-2), 16) % OPENINGS.length];
  const included = list(p.included).map((item) => item.replace(/^tặng\s+/i, '')).filter(Boolean);
  const points = keyPoints(list(p.features));
  // Đoạn "Thông tin thêm" không chép vào bài, chỉ lấy câu nói về lỗi của máy
  const faults = list(p.description).filter((line) => faulty(line) && noPhone(line) && !points.defects.includes(line));
  const delivery = [...list(p.delivery), ...points.delivery].filter((line) => !/hàm tân/i.test(line) && noPhone(line));
  const intro = [
    [name, p.storage, p.color].filter(Boolean).join(' '),
    p.origin && `máy ${lower(p.origin.replace(/^máy /i, ''))}`,
    p.condition && lower(p.condition),
  ].filter(Boolean).join(', ');
  const battery = p.battery !== null && `Pin còn ${p.battery}%${p.cycles !== null ? `, mới sạc ${p.cycles} lần` : ''}`;
  const specs = points.specs.length && `${points.specs[0]}${points.specs[1] ? `, ${lower(points.specs[1])}` : ''}`;
  const sections = [
    [opening || pick(name)],
    [[intro, battery, ...points.states, specs, ...extra, ...points.defects, ...faults].filter(Boolean).map(sentence).join(' ')],
    [
      included.length && `🎁 Tặng kèm ${included.map(lower).join(', ')}`,
      p.warranty && `🛡️ Bảo hành ${p.warranty.replace(/^bảo hành /i, '')}`,
      `💰 ${p.price === null ? 'Giá: inbox em nhé' : `${p.price.toLocaleString('vi-VN')}đ`}`,
    ],
    [
      `📍 Máy sẵn ở Hàm Tân${delivery.map((line) => `, ${lower(line)}`).join('')}`,
      '💬 Bình luận hoặc nhắn Zalo 09 3330 9192 (Trọng), em gửi thêm video máy cho mình xem nhé!',
      '🕘 Mở cửa 9h30 – 20h00',
      `👉 Xem đủ ảnh và thông số: ${link}`,
    ],
    [hashtags(name, delivery)],
  ];
  return sections.map((lines) => lines.filter(Boolean).join('\n')).filter(Boolean).join('\n\n');
}
