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

// Điểm mạnh của máy, nói theo nhu cầu của khách. Chỉ dựa trên thông số thật chủ cửa hàng nhập, không đoán.
// Mỗi điểm: câu mở đánh vào nhu cầu (dùng khi là điểm mạnh nhất) và một dòng nói lợi ích kèm con số thật.
// Thứ tự trong STRENGTHS là thứ tự ưu tiên. Chủ cửa hàng muốn khách đọc thấy hợp với mình thì dừng lại, bấm link xem thêm (18/12/2026).
const num = (text) => Number(text.replace(/[.,](?=\d{3}\b)/g, '').replace(',', '.'));
const find = (lines, pattern) => lines.find((line) => pattern.test(line));
const million = (price) => `${Math.ceil(price / 1e6)} triệu`;
const STRENGTHS = [
  ({ name }) => /iphone air/i.test(name) && {
    hook: 'Ai thích máy mỏng nhẹ, bỏ túi quần không cộm thì xem cây này nha 👀',
    line: '🪶 iPhone mỏng nhẹ nhất từ trước tới nay, cầm cả ngày không mỏi tay',
  },
  ({ name, lines, price }) => {
    if (!/\b(ipad|tab|pad|matepad)\b/i.test(name)) return null;
    const screen = find(lines, /\d+(?:[.,]\d+)? ?inch/i)?.match(/(\d+(?:[.,]\d+)?) ?inch/i)[1];
    const speakers = find(lines, /\d+ loa/i)?.match(/(\d+) loa/i)[1];
    if (!screen) return null;
    return {
      hook: `Cần máy cho con học online, cả nhà xem phim${price && price <= 5e6 ? ' mà không muốn chi nhiều' : ''}? 📚`,
      line: `📺 Màn hình ${screen} inch to rõ, học online hay xem phim đều đã mắt${speakers ? `, ${speakers} loa nghe rõ` : ''}`,
    };
  },
  ({ lines }) => {
    const camera = find(lines, /camera sau|camera/i);
    if (!camera || !/leica|hasselblad|zeiss|tele/i.test(camera)) return null;
    const brand = camera.match(/leica|hasselblad|zeiss/i)?.[0];
    const mp = Math.max(...(camera.match(/\d+(?=\s?MP)/gi) ?? []).map(Number));
    const lenses = (camera.match(/ống kính/gi) ?? []).length;
    const zoom = find(lines, /zoom quang/i)?.match(/zoom quang (\d+(?:[.,]\d+)?x)/i)?.[1];
    return {
      hook: 'Hay chụp con nhỏ, chụp gia đình đi chơi mà muốn ảnh thật nét? 📸',
      line: `📸 Camera ${brand ? `${brand[0].toUpperCase()}${brand.slice(1).toLowerCase()} ` : ''}${lenses >= 2 ? `${lenses} ống kính ` : ''}${mp > 0 ? `${mp}MP` : ''}${/tele/i.test(camera) ? `, có ống tele${zoom ? ` zoom quang ${zoom}` : ''} chụp xa vẫn rõ` : ''}`,
    };
  },
  ({ lines }) => {
    const chip = find(lines, /snapdragon 8|dimensity 9\d{3}|a1[6-9] (?:pro|bionic)|tensor g\d/i)?.match(/(snapdragon 8[^,]*?|dimensity 9\d{3}[^,]*?|a1[6-9] (?:pro|bionic)|tensor g\d)(?= tiến trình|,|$)/i)?.[1];
    return chip && { hook: 'Hay chơi game, dùng nặng cả ngày mà không muốn máy giật lag? 🎮', line: `⚡ Chip ${chip} dòng cao cấp, chơi game, dùng nặng vẫn mượt` };
  },
  ({ name, lines }) => {
    const text = find(lines, /\d[\d.,]* ?mah/i);
    const mah = text && num(text.match(/(\d[\d.,]*) ?mah/i)[1]);
    const tablet = /\b(ipad|tab|pad|matepad)\b/i.test(name);
    if (!mah || mah < (tablet ? 7000 : 5000)) return null;
    const watt = Math.max(0, ...lines.join(' ').match(/\d+(?:[.,]\d+)?(?=\s?W\b)/g)?.map(num) ?? []);
    return {
      hook: 'Chạy xe, đi làm cả ngày mà sợ máy hết pin giữa chừng? 🔋',
      line: `🔋 Pin ${mah.toLocaleString('vi-VN')} mAh, dùng thoải mái cả ngày${watt >= 25 ? `, sạc nhanh ${watt}W` : ''}`,
    };
  },
  ({ name, lines }) => {
    if (/\b(ipad|tab|pad|matepad)\b/i.test(name)) return null;
    const text = find(lines, /màn hình.*\d(?:[.,]\d+)? ?inch/i);
    const size = text && num(text.match(/(\d+(?:[.,]\d+)?) ?inch/i)[1]);
    if (!size || size < 6.7) return null;
    const panel = text.match(/(?:super |dynamic )?amoled|oled/i)?.[0];
    return {
      hook: 'Ba mẹ thích xem YouTube, gọi video trên màn hình to rõ? 📱',
      line: `📱 Màn hình ${panel ? `${panel.replace(/amoled/i, 'AMOLED').replace(/^super/i, 'Super').replace(/^dynamic/i, 'Dynamic').replace(/^oled/i, 'OLED')} ` : ''}${String(size).replace('.', ',')} inch to rõ, xem phim, YouTube đã mắt`,
    };
  },
  ({ name, lines, price }) => price && price <= 5e6 && /\b5g\b/i.test(`${name} ${lines.join(' ')}`) && {
    hook: 'Tìm máy 5G giá mềm cho người nhà? 💸',
    line: `📶 Có 5G${lines.some((line) => /\bnfc\b/i.test(line)) ? ', NFC' : ''} mà giá chưa tới ${million(price)}`,
  },
  ({ lines }) => {
    const ip = find(lines, /\bip6[78]\b/i)?.match(/ip6[78]/i)[0].toUpperCase();
    return ip && { line: `💧 Kháng nước, bụi chuẩn ${ip}` };
  },
];

function strengths(p) {
  const lines = list(p.features).concat(list(p.description)).filter(noPhone);
  const found = STRENGTHS.map((rule) => rule({ name: p.name, lines, price: p.price })).filter(Boolean);
  return { hook: found.find((x) => x.hook)?.hook, lines: found.slice(0, 3).map((x) => x.line) };
}

// Kiểu bài học từ fanpage TrueSmart: câu mở đầu nói đúng nhu cầu của khách, 2–3 dòng điểm mạnh kèm con số thật,
// link xem thêm ngay sau đó, rồi quà tặng, bảo hành, giá, lời mời nhắn Zalo. Đủ thông số để ở trang của máy.
// Không chép nguyên mô tả hay bảng thông số vào bài (chủ cửa hàng chê "quá tệ" ngày 18/12/2026).
export function writePost(p, link, { opening, extra = [] } = {}) {
  const name = p.name.replace(/^oppo\b/i, 'OPPO');
  const pick = OPENINGS[parseInt(p.id.slice(-2), 16) % OPENINGS.length];
  const included = list(p.included).map((item) => item.replace(/^tặng\s+/i, '')).filter(Boolean);
  const points = keyPoints(list(p.features));
  const strong = strengths(p);
  // Đoạn "Thông tin thêm" không chép vào bài, chỉ lấy câu nói về lỗi của máy
  const faults = list(p.description).filter((line) => faulty(line) && noPhone(line) && !points.defects.includes(line));
  const delivery = [...list(p.delivery), ...points.delivery, ...list(p.description).filter((line) => DELIVER.test(line))]
    .filter((line, i, all) => !/hàm tân/i.test(line) && noPhone(line) && all.indexOf(line) === i);
  const intro = [
    [name, p.storage, p.color].filter(Boolean).join(' '),
    p.origin && `máy ${lower(p.origin.replace(/^máy /i, ''))}`,
    // "Đẹp 99" thì ghi thành "đẹp 99%"
    p.condition && lower(p.condition).replace(/(\b\d{2})$/, '$1%'),
  ].filter(Boolean).join(', ');
  const battery = p.battery !== null && `Pin còn ${p.battery}%${p.cycles !== null ? `, mới sạc ${p.cycles} lần` : ''}`;
  // Máy chưa có điểm mạnh nào đọc được thì nêu 2 thông số chính như cũ
  const specs = !strong.lines.length && points.specs.length && `${points.specs[0]}${points.specs[1] ? `, ${lower(points.specs[1])}` : ''}`;
  const sections = [
    [opening || strong.hook || pick(name)],
    [
      // Chỉ có tên máy thì dẫn thẳng vào điểm mạnh, khỏi để một dòng trơ trọi
      intro === name && !battery && !points.states.length && !specs && !extra.length && !points.defects.length && !faults.length && strong.lines.length
        ? `Điểm đáng tiền của ${name}:`
        : [intro, battery, ...points.states, specs, ...extra, ...points.defects, ...faults].filter(Boolean).map(sentence).join(' '),
      ...strong.lines,
    ],
    [`👉 Xem ảnh thật và đủ thông số: ${link}`],
    [
      included.length && `🎁 Tặng kèm ${included.map(lower).join(', ')}`,
      p.warranty && `🛡️ Bảo hành ${p.warranty.replace(/^bảo hành /i, '')}`,
      `💰 ${p.price === null ? 'Giá: inbox em nhé' : `${p.price.toLocaleString('vi-VN')}đ`}`,
    ],
    [
      `📍 Máy sẵn ở Hàm Tân${delivery.map((line) => `, ${lower(line)}`).join('')}`,
      '💬 Bình luận hoặc nhắn Zalo 09 3330 9192 (Trọng), em gửi thêm video máy cho mình xem nhé!',
      '🕘 Mở cửa 9h30 – 20h00',
    ],
    [hashtags(name, delivery)],
  ];
  return sections.map((lines) => lines.filter(Boolean).join('\n')).filter(Boolean).join('\n\n');
}
