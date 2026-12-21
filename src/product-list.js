// Tạo HTML cho danh sách máy (/san-pham), trang từng máy (/san-pham/ten-may-ma) và dải máy ở trang chủ
import { KINDS } from './reactions.js';
import { guideFor } from './guides.js';
import { cropPosition } from './focus.js';
import { MAPS_URL } from './layout.js';

const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (value) => String(value).replace(/[&<>"']/g, (c) => escapes[c]);

const price = (p) => (p.price === null ? 'Liên hệ' : `${p.price.toLocaleString('vi-VN')}đ`);

// Nút nhắn Zalo và Facebook. Có `message` thì khi bấm, tin nhắn về máy khách đang xem được chép sẵn (public/nhan-tin.js).
const chatButtons = (message) => {
  const data = message ? ` data-message="${esc(message)}"` : '';
  return `<a class="btn" href="https://zalo.me/0933309192" target="_blank" rel="noopener" aria-label="Nhắn Zalo"${data}>Zalo</a>
            <a class="btn btn-outline" href="https://m.me/molithorhcm" target="_blank" rel="noopener" aria-label="Nhắn Facebook"${data}>Facebook</a>`;
};

// Tin nhắn soạn sẵn cho khách: máy đang xem, giá và link để shop biết ngay khách hỏi máy nào
function askAbout(p, link) {
  const title = [p.name, p.storage, p.color].filter(Boolean).join(' ');
  return p.sold
    ? `Chào shop, mình thấy ${title} đã bán. Shop còn máy tương tự không ạ?\n${link}`
    : `Chào shop, mình quan tâm ${title}${p.price === null ? '. Shop báo giá giúp mình, máy còn không ạ?' : `, giá ${price(p)}. Máy còn không ạ?`}\n${link}`;
}

// Đường dẫn riêng của từng máy, có tên máy cho dễ đọc: /san-pham/iphone-air-9808bee84985
export function productPath(p) {
  const name = p.name.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase()
    .replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
  return `/san-pham/${name ? `${name}-` : ''}${p.id}`;
}

// Ảnh luôn hiện trọn trong khung vuông để không mất một phần máy, phần trống là nền mờ lấy từ chính ảnh đó
// Ảnh máy cắt kín khung (style.css .photo), cắt sao cho điện thoại nằm giữa khung (src/focus.js).
// `frame`: tỉ lệ ngang/dọc của khung, 1 là khung vuông.
const framed = (url, alt, lazy, focus, frame = 1) => {
  const position = cropPosition(focus, frame);
  return `<span class="photo"><img src="${esc(url)}" alt="${esc(alt)}"${position ? ` style="object-position:${position}"` : ''}${lazy ? ' loading="lazy"' : ''}></span>`;
};

// Tổng số cảm xúc kèm 2 biểu tượng được thả nhiều nhất, giống dòng cảm xúc dưới bài Facebook
function reactSummary(counts = {}) {
  const top = KINDS.filter(([key]) => counts[key] > 0).sort((a, b) => counts[b[0]] - counts[a[0]]);
  const total = top.reduce((sum, [key]) => sum + counts[key], 0);
  if (!total) return '';
  return `<span class="reacts" aria-label="${total} cảm xúc"><span aria-hidden="true">${top.slice(0, 2).map(([, icon]) => icon).join('')}</span> ${total}</span>`;
}

// Hàng nút cảm xúc ở trang máy (public/cam-xuc.js). Khách bấm để thả, bấm lại để bỏ.
const reactionBar = (counts = {}) => `<div class="reactions">
              <p id="cam-xuc-hoi">Bạn thấy máy này thế nào?</p>
              <div class="reaction-list" role="group" aria-labelledby="cam-xuc-hoi">${KINDS.map(([key, icon, name]) => `
                <button type="button" data-kind="${key}" aria-pressed="false" title="${name}" aria-label="${name}"><span aria-hidden="true">${icon}</span><b>${counts[key] || ''}</b></button>`).join('')}
              </div>
              <p class="reaction-note" role="status"></p>
            </div>`;

// Nhiều ảnh xếp chồng trong một khung, public/slide-anh.js cho chúng lần lượt trượt vào từ bên phải
const MAX_SLIDES = 5;
const slideshow = (p) => `<span class="photo slides">${p.images.slice(0, MAX_SLIDES).map((url, i) => {
  const position = cropPosition(p.focus?.[url]);
  return `<img src="${esc(url)}" alt=""${position ? ` style="object-position:${position}"` : ''}${i ? ' class="next"' : ''} loading="lazy">`;
}).join('')}</span>`;

// Dòng nhỏ trên thẻ máy: pin và số tháng bảo hành, để khách so nhanh mà chưa cần mở máy
const warrantyMonths = (p) => p.warranty?.match(/(\d+)\s*tháng/i)?.[1];
const cardFacts = (p) => {
  const facts = [p.battery !== null && p.battery !== undefined && `Pin ${p.battery}%`, !p.sold && warrantyMonths(p) && `BH ${warrantyMonths(p)} tháng`].filter(Boolean);
  return facts.length ? `\n            <span class="card-facts">${facts.map(esc).join(' · ')}</span>` : '';
};

// Thẻ gọn: ảnh, tên, dung lượng, màu, giá. Bấm vào để mở trang của máy. `slides`: ảnh tự chuyển (dải máy ở trang chủ).
const photoOf = (p, slides) => {
  if (!p.images.length) return '<img class="no-photo" src="/images/iphone-back.svg" alt="">';
  return slides && p.images.length > 1 ? slideshow(p) : framed(p.images[0], '', true, p.focus?.[p.images[0]]);
};
const card = (p, heading, slides = false) => `<a class="phone${p.sold ? ' sold' : ''}" href="${productPath(p)}">
            <span class="thumb">${photoOf(p, slides)}${p.sold ? '<b class="sold-tag">Đã bán</b>' : ''}</span>
            <span class="eyebrow${p.sold ? ' gone' : ''}">${p.sold ? 'Đã bán' : 'Còn hàng'}</span>
            <${heading} class="phone-name">${esc(p.name)}</${heading}>
            <p>${[p.storage, p.color].filter(Boolean).map(esc).join(' · ')}</p>${cardFacts(p)}
            <span class="price-line"><strong>${price(p)}</strong>${reactSummary(p.reactions)}</span>
          </a>`;

// Trang Sản phẩm chia máy còn hàng thành từng hàng theo loại, đoán từ tên máy:
// tên có iPad, Tab, Pad (Galaxy Tab, Xiaomi Pad...) là máy tính bảng, có iPhone là iPhone, còn lại là Android.
// Muốn thêm loại mới (đồng hồ, tai nghe...) thì thêm một dòng vào đây, loại nào không có máy thì tự ẩn.
const GROUPS = [
  { key: 'iphone', title: 'iPhone' },
  { key: 'android', title: 'Điện thoại Android' },
  { key: 'tablet', title: 'Máy tính bảng' },
];
const kindOf = (p) => {
  if (/\b(ipad|tab|pad|matepad)\b/i.test(p.name)) return 'tablet';
  return /\biphone\b/i.test(p.name) ? 'iphone' : 'android';
};

const searchKey = (p) => [p.name, p.storage, p.color, p.origin, p.condition, p.features]
  .filter(Boolean).join(' ').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase();

const shelf = (id, title, list, note = '') => `
      <div class="shelf" id="${id}">
        <div class="shelf-head"><h2>${title}</h2><span>${list.length} máy</span></div>${note}
        <ul class="products">${list.map((p) => `
          <li id="may-${esc(p.id)}"${p.price === null ? '' : ` data-price="${p.price}"`} data-order="${list.indexOf(p)}" data-search="${esc(searchKey(p))}">${card(p, 'h3')}</li>`).join('')}
        </ul>
      </div>`;

// Lọc theo tên máy, mức giá, sắp xếp và lối vào thẳng trang So sánh (public/san-pham.js). Máy đã bán không bị lọc.
const PRICE_RANGES = [['', 'Tất cả'], ['0-5', 'Dưới 5 triệu'], ['5-10', '5 – 10 triệu'], ['10-15', '10 – 15 triệu'], ['15-20', '15 – 20 triệu'], ['20-', 'Trên 20 triệu']];
const filterBar = (available) => `
      <div class="filters">
        <div class="filters-top">
          <label class="search-box">
            <span class="sr-only">Tìm máy theo tên, dung lượng hoặc màu</span>
            <input id="tim-may" type="search" placeholder="Tìm nhanh máy (vd: 15 Pro Max, 256GB, cam...)" autocomplete="off">
          </label>${available.length >= 2 ? `
          <a class="btn btn-outline compare-entry" href="${comparePath(available[0], available[1])}">So sánh 2 máy</a>` : ''}
        </div>
        <div class="price-chips" role="group" aria-label="Lọc theo giá">${PRICE_RANGES.map(([value, label], i) => `
          <button type="button" data-range="${value}" aria-pressed="${i === 0}">${label}</button>`).join('')}
        </div>
        <label class="sort">Sắp xếp
          <select id="sap-xep">
            <option value="">Mới nhất</option>
            <option value="asc">Giá thấp đến cao</option>
            <option value="desc">Giá cao đến thấp</option>
          </select>
        </label>
        <p class="filter-empty" hidden>Không thấy máy phù hợp. Bạn nhắn Zalo 09 3330 9192 để shop tìm máy giúp nhé.</p>
      </div>`;

export function renderProducts(products) {
  if (!products.length) {
    return `
      <div class="empty">
        <p>Danh sách máy đang được cập nhật. Bạn nhắn Zalo hoặc Facebook để hỏi máy đang có nhé.</p>
        <div class="actions contact-actions">${chatButtons()}</div>
      </div>`;
  }
  // Mỗi loại một hàng có tiêu đề riêng, máy đã bán gom xuống cuối trang
  const available = products.filter((p) => !p.sold);
  const sold = products.filter((p) => p.sold);
  const shelves = GROUPS.map(({ key, title }) => {
    const list = available.filter((p) => kindOf(p) === key);
    return list.length ? shelf(key, title, list) : '';
  }).join('');
  const none = available.length ? '' : `
      <div class="empty">
        <p>Máy đang về thêm. Bạn nhắn Zalo hoặc Facebook để hỏi máy shop đang có nhé.</p>
        <div class="actions contact-actions">${chatButtons()}</div>
      </div>`;
  const findRequest = `
      <section class="find-request" aria-labelledby="tim-may-theo-yeu-cau">
        <h2 id="tim-may-theo-yeu-cau">Chưa thấy máy đúng ý bạn?</h2>
        <p>Để lại tên máy cần tìm và SĐT Zalo — có máy đẹp về shop quay video nhắn báo bạn đầu tiên, không cần đặt cọc.</p>
        <form class="callback" data-need="Tìm máy theo yêu cầu" data-done="Shop đã lưu yêu cầu! Có máy đẹp đúng ý shop nhắn Zalo bạn đầu tiên nhé.">
          <div class="find-request-grid">
            <input name="want" type="text" maxlength="100" placeholder="Ví dụ: iPhone 15 Pro Max 256GB pin cao" aria-label="Máy bạn đang cần tìm">
            <div class="callback-row">
              <input name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="16" placeholder="Số điện thoại Zalo" aria-label="Số điện thoại Zalo" required>
              <button class="btn">Nhờ shop tìm máy</button>
            </div>
          </div>
          <input name="website" class="trap" tabindex="-1" autocomplete="off" aria-hidden="true">
          <p class="callback-note" role="status"></p>
        </form>
      </section>`;
  return none + (available.length >= 2 ? filterBar(available) : '') + shelves + findRequest + (sold.length ? shelf('da-ban', 'Đã bán gần đây', sold) : '');
}

// Ô máy lớn kiểu trang chủ Apple: mỗi dòng máy đang bán có trang tìm hiểu (src/guides.js) được một ô,
// tên máy chữ to, một câu điểm mạnh, ảnh máy thật của shop và hai nút Tìm hiểu, Xem máy.
// Máy bán hết thì ô tự ẩn. Trên máy tính 2 ô một hàng, màu nền xen kẽ sáng tối như bàn cờ.
function showcaseItems(products) {
  const seen = new Set();
  return products.filter((p) => !p.sold && p.images.length).flatMap((p) => {
    const guide = guideFor(p.name);
    if (!guide || seen.has(guide.path)) return [];
    seen.add(guide.path);
    // Cùng dòng có nhiều máy thì ô dẫn tới máy rẻ nhất
    const same = products.filter((o) => !o.sold && o.images.length && guideFor(o.name) === guide);
    const pick = same.filter((o) => o.price !== null).sort((a, b) => a.price - b.price)[0] ?? p;
    return [{ guide, p: pick, count: same.length }];
  });
}

// Trang chủ chỉ là bộ mặt: tối đa 4 ô tiêu biểu, ưu tiên mỗi loại máy (iPhone, Android, máy tính bảng) một ô,
// còn chỗ thì lấy máy mới về. Máy còn lại xem ở trang Sản phẩm qua nút bên dưới.
const SHOWCASE_MAX = 4;
function featured(items) {
  const picked = new Set();
  for (const key of ['iphone', 'android', 'tablet']) {
    const first = items.find((item) => kindOf(item.p) === key);
    if (first) picked.add(first);
  }
  for (const item of items) if (picked.size < SHOWCASE_MAX) picked.add(item);
  return items.filter((item) => picked.has(item)).slice(0, SHOWCASE_MAX);
}

export function renderShowcase(products) {
  const items = featured(showcaseItems(products));
  if (!items.length) return { html: '', shown: new Set() };
  const total = products.filter((p) => !p.sold).length;
  const shown = new Set(products.map((o) => o.id));
  const html = `    <section class="showcase" aria-label="Máy đang có tại shop">
      <ul>${items.map(({ guide, p, count }, i) => `
        <li class="${[0, 3].includes(i % 4) ? 'tone-light' : 'tone-dark'}">
          <p class="eyebrow">Có tại Happyphone${count > 1 ? ` · ${count} máy` : ''}</p>
          <h2>${esc(guide.model)}</h2>
          <p class="showcase-line">${guide.share.split('. ')[0]}.</p>
          <div class="showcase-cta">
            <a class="btn" href="${productPath(p)}">Xem máy${p.price === null ? '' : ` · ${price(p)}`}</a>
            <a class="btn btn-outline" href="${guide.path}">Tìm hiểu</a>
          </div>
          <a class="showcase-photo" href="${productPath(p)}" tabindex="-1" aria-hidden="true">${guide.showcaseImage
    ? `<span class="photo"><img src="${guide.showcaseImage}" alt=""${i > 1 ? ' loading="lazy"' : ''}></span><span class="showcase-note">Ảnh minh hoạ</span>`
    : framed(p.images[0], '', i > 1, p.focus?.[p.images[0]], 4 / 3)}</a>
        </li>`).join('')}
      </ul>
      <p class="showcase-all"><a class="btn btn-outline" href="/san-pham">Xem tất cả ${total} máy đang bán</a></p>
    </section>
`;
  return { html, shown };
}

// Dải máy còn hàng, vuốt ngang để xem. Không còn máy nào thì ẩn cả phần này.
export function renderStrip(products, title = 'Máy đang bán', className = 'now', slides = false) {
  const available = products.filter((p) => !p.sold).slice(0, 8);
  if (!available.length) return '';
  return `    <section class="${className}">
      <div class="container">
        <div class="now-head">
          <h2>${title}</h2>
          <a href="/san-pham" class="go">Xem tất cả</a>
        </div>
        <ul class="strip">${available.map((p) => `
          <li>${card(p, 'h3', slides)}</li>`).join('')}
        </ul>
      </div>
    </section>
`;
}

// Ảnh lớn vuốt ngang, chấm tròn bên dưới để chuyển ảnh, nút trái phải khi dùng chuột (public/chi-tiet-may.js)
function gallery(p) {
  if (!p.images.length) return '<div class="photos"><img class="no-photo" src="/images/iphone-back.svg" alt="Chưa có ảnh"></div>';
  const many = p.images.length > 1;
  const photos = p.images.map((url, i) => framed(url, `${p.name} – ảnh ${i + 1}`, i > 0, p.focus?.[url])).join('');
  return `<div class="photos-wrap">
              <div class="photos"${many ? ` tabindex="0" role="group" aria-label="Ảnh ${esc(p.name)}, vuốt ngang để xem thêm"` : ''}>${photos}</div>
              ${many ? `<span class="photo-count">1/${p.images.length}</span>
              <button type="button" class="slide prev" aria-label="Ảnh trước" hidden></button>
              <button type="button" class="slide next" aria-label="Ảnh sau"></button>` : ''}
            </div>${many ? `
            <div class="dots">${p.images.map((url, i) => `<button type="button" aria-label="Xem ảnh ${i + 1}" aria-pressed="${i === 0}"></button>`).join('')}</div>` : ''}`;
}

// Biểu tượng nét mảnh cho từng dòng thông số, kiểu trang giới thiệu sản phẩm
const ICONS = {
  storage: '<rect x="6" y="6" width="12" height="12" rx="2"/><path d="M9 2.5v3.5M15 2.5v3.5M9 18v3.5M15 18v3.5M2.5 9H6M2.5 15H6M18 9h3.5M18 15h3.5"/>',
  origin: '<path d="M12 2.5l2.6 1.9 3.2-.1 1 3 2.6 1.9-1 3 1 3-2.6 1.9-1 3-3.2-.1L12 21.5l-2.6-1.9-3.2.1-1-3L2.6 14.8l1-3-1-3 2.6-1.9 1-3 3.2.1z"/><path d="M8.5 12l2.4 2.4 4.6-4.8"/>',
  condition: '<rect x="6.5" y="2.5" width="11" height="19" rx="2.5"/><path d="M10.5 18.5h3M3 5.5l1 1M3 12h1.2M20 5.5l1-1M19.8 12H21"/>',
  battery: '<rect x="2.5" y="7" width="17" height="10" rx="2.5"/><path d="M22 10.5v3"/><rect x="5" y="9.5" width="9" height="5" rx="1" fill="currentColor" stroke="none"/>',
  warranty: '<path d="M12 2.5l8 3v6c0 5-3.4 8.6-8 10-4.6-1.4-8-5-8-10v-6z"/><path d="M8.5 12l2.4 2.4 4.6-4.8"/>',
  store: '<path d="M3.5 9.5h17l-1.5-5h-14zM5 9.5v10.5h14V9.5M9.5 20v-5.5h5V20"/>',
  chat: '<path d="M20.5 11.5c0 4.4-3.8 8-8.5 8-1.4 0-2.7-.3-3.9-.9L3.5 20l1.3-3.9c-.8-1.3-1.3-2.9-1.3-4.6 0-4.4 3.8-8 8.5-8s8.5 3.6 8.5 8z"/>',
};
const icon = (name) => `<svg viewBox="0 0 24 24" aria-hidden="true">${ICONS[name]}</svg>`;

// Mỗi dòng: biểu tượng, tên mục nhỏ ở trên, nội dung ở dưới
function features(p) {
  const rows = [
    ['storage', 'Dung lượng, màu', [p.storage, p.color].filter(Boolean).join(' · ')],
    ['origin', 'Xuất xứ', p.origin],
    ['condition', 'Ngoại hình', p.condition],
    ['battery', 'Pin', [p.battery !== null && `${p.battery}%`, p.cycles !== null && `đã sạc ${p.cycles} lần`].filter(Boolean).join(', ')],
    ['warranty', 'Bảo hành', p.warranty],
  ].filter(([, , value]) => value);
  if (!rows.length) return '';
  return `<ul class="features">${rows.map(([name, label, value]) => `
              <li>${icon(name)}<span><small>${label}</small>${esc(value)}</span></li>`).join('')}
            </ul>`;
}

// Dải cuối khung máy: những điều khách cần biết trước khi mua
const benefits = (p) => `<ul class="benefits">
            <li>${icon('store')}<span><b>Xem máy tại shop</b>Thôn Nghĩa Tân, xã Hàm Tân · 8h00 – 20h00 · <a href="${MAPS_URL}" target="_blank" rel="noopener">Xem bản đồ</a></span></li>
            <li>${icon('chat')}<span><b>Hỏi nhanh qua Zalo</b>09 3330 9192 (Trọng)</span></li>${p.warranty ? `
            <li>${icon('warranty')}<span><b>Bảo hành ${esc(p.warranty)}</b><a href="/bao-hanh">Xem chính sách bảo hành</a></span></li>` : ''}
          </ul>`;

// Danh sách tự kiểm khi nhận máy, theo loại máy. Máy nào cũng bao test 7 ngày (src/defaults.js).
function checklist(p) {
  const kind = kindOf(p);
  if (kind === 'tablet') {
    return ['Đăng nhập tài khoản của bạn để chắc máy không còn dính tài khoản cũ', 'Mở ảnh nền trắng, soi điểm chết và vùng ám màu trên màn hình', 'Bật nhạc thử loa, gọi video thử camera và micrô', 'Cắm sạc xem máy nhận sạc', 'Máy được bao test 7 ngày: có lỗi gì cũng trả máy, hoàn tiền (trừ rơi rớt, vào nước)'];
  }
  return [
    kind === 'iphone' ? 'Máy không còn iCloud của chủ cũ, cài đặt tới màn hình "Xin chào"' : 'Máy không còn tài khoản Google của chủ cũ',
    kind === 'iphone' ? 'Mở khóa Face ID vài lần' : 'Mở khóa bằng vân tay vài lần',
    'Bấm *#06#, số IMEI khớp với số trong Cài đặt',
    'Gắn SIM gọi thử, nghe loa, thử micrô và cả hai camera',
    'Mở ảnh nền trắng, soi điểm chết trên màn hình',
    'Máy được bao test 7 ngày: có lỗi gì cũng trả máy, hoàn tiền (trừ rơi rớt, vào nước)',
  ];
}

// Máy cùng loại, còn hàng, giá gần nhất (chênh không quá 40%), để khách so trước khi chốt
function sameRange(p, others) {
  if (p.price === null) return [];
  return others
    .filter((o) => !o.sold && o.price !== null && kindOf(o) === kindOf(p) && Math.abs(o.price - p.price) <= p.price * 0.4)
    .sort((a, b) => Math.abs(a.price - p.price) - Math.abs(b.price - p.price))
    .slice(0, 2)
    .map((o) => ({ o, diff: o.price - p.price }));
}

const money = (vnd) => (vnd >= 1e6 ? `${(vnd / 1e6).toLocaleString('vi-VN', { maximumFractionDigits: 1 })} triệu` : `${Math.round(vnd / 1e3).toLocaleString('vi-VN')} nghìn`);

const comparePath = (a, b) => `/so-sanh?may=${a.id},${b.id}`;

function similarItem(p, { o, diff }) {
  const gap = diff === 0 ? 'Cùng giá' : diff > 0 ? `Thêm ${money(diff)}` : `Rẻ hơn ${money(-diff)}`;
  const point = guideFor(o.name)?.share.split('. ')[0];
  const facts = [o.battery !== null && o.battery !== undefined && `pin ${o.battery}%`, o.condition].filter(Boolean).map(esc).join(', ');
  return `<li><a href="${productPath(o)}">
                <span class="similar-name">${esc([o.name, o.storage].filter(Boolean).join(' '))}</span>
                <span class="similar-price">${price(o)} <b>${gap}</b></span>
                ${point ? `<span>${point}.</span>` : ''}${facts ? `<span class="similar-facts">${facts}</span>` : ''}
              </a><a class="similar-compare" href="${comparePath(p, o)}">So sánh với máy đang xem</a></li>`;
}

// Trang So sánh 2 máy (/so-sanh?may=ma1,ma2), bố cục kiểu trang so sánh của Apple:
// tiêu đề lớn ở giữa, đầu mỗi cột có ô chọn máy (public/so-sanh.js đổi địa chỉ khi chọn), ảnh, giá, nút;
// phần Tổng quan lấy số liệu dòng máy (`compare` trong src/guides.js), phần Máy tại shop lấy từ trang quản lý.
const COMPARE_ROWS = [['man', 'Màn hình'], ['chip', 'Chip'], ['camera', 'Camera sau'], ['pin', 'Pin'], ['nang', 'Trọng lượng'], ['nuoc', 'Chống nước']];

export function renderCompare(a, b, choices) {
  const both = [a, b];
  const dash = '<span class="compare-none">–</span>';
  const cols = (fn) => `<div class="compare-cols">${both.map((p) => `<div>${fn(p) || dash}</div>`).join('')}</div>`;
  const lines = (text) => (text ? text.split('\n').filter((l) => l.trim()).map((l) => `<p>${esc(l)}</p>`).join('') : '');
  const label = (title) => `<p class="compare-label">${title}</p>`;
  const cheaper = a.price !== null && b.price !== null && a.price !== b.price ? (a.price < b.price ? a : b) : null;
  const option = (p, chosen) => `<option value="${esc(p.id)}"${p === chosen ? ' selected' : ''}>${esc([p.name, p.storage].filter(Boolean).join(' '))}</option>`;
  const picker = (p, slot) => `<label class="compare-pick"><span class="sr-only">Chọn máy thứ ${slot + 1}</span>
              <select data-slot="${slot}">${choices.map((o) => option(o, p)).join('')}</select></label>`;
  const photo = (p) => {
    const g = guideFor(p.name);
    if (g?.showcaseImage) return `<span class="compare-photo"><img src="${g.showcaseImage}" alt="${esc(p.name)}"><span class="showcase-note">Ảnh minh hoạ</span></span>`;
    if (p.images.length) return `<span class="compare-photo">${framed(p.images[0], esc(p.name), false, p.focus?.[p.images[0]])}</span>`;
    return '<span class="compare-photo"><img class="no-photo" src="/images/iphone-back.svg" alt=""></span>';
  };
  const spec = (key) => (p) => {
    const value = guideFor(p.name)?.compare?.[key];
    return value ? `<b class="compare-big${key === 'chip' ? ' long' : ''}">${value[0]}</b><span>${value[1]}</span>` : '';
  };
  const ask = `Chào shop, mình đang phân vân giữa ${both.map((p) => [p.name, p.storage].filter(Boolean).join(' ')).join(' và ')}. Shop tư vấn giúp mình nhé.`;
  return `<div class="container compare-top">
      <h1>So sánh máy</h1>
      <p><a class="go" href="/san-pham">Xem tất cả máy đang bán</a></p>
      <p>Cần tư vấn chọn máy? <a class="go" href="https://zalo.me/0933309192" target="_blank" rel="noopener" data-message="${esc(ask)}">Nhắn Zalo</a></p>
    </div>
    <section class="compare-page">
      <div class="container">
        <div class="compare-cols compare-heads">${both.map((p, slot) => `
          <div>
            ${picker(p, slot)}
            <a href="${productPath(p)}" tabindex="-1">${photo(p)}</a>
            <p class="compare-sub">${esc([p.storage, p.color].filter(Boolean).join(' · '))}</p>
            <p class="compare-price">${price(p)}</p>
            ${cheaper === p ? `<p class="compare-tag">Rẻ hơn ${money(Math.abs(a.price - b.price))}</p>` : '<p class="compare-tag"></p>'}
            <a class="btn" href="${productPath(p)}">Xem máy</a>
            ${guideFor(p.name) ? `<a class="go" href="${guideFor(p.name).path}">Tìm hiểu</a>` : ''}
          </div>`).join('')}
        </div>

        <h2 class="compare-section">Tổng quan</h2>${COMPARE_ROWS.map(([key, title]) => `
        ${label(title)}${cols(spec(key))}`).join('')}

        <h2 class="compare-section">Máy tại shop</h2>
        ${label('Ngoại hình')}${cols((p) => esc(p.condition || ''))}
        ${label('Pin')}${cols((p) => (p.battery !== null && p.battery !== undefined ? `<b class="compare-big">${p.battery}%</b>${p.cycles ? `<span>Đã sạc ${p.cycles} lần</span>` : ''}` : ''))}
        ${label('Xuất xứ')}${cols((p) => esc(p.origin || ''))}
        ${label('Bảo hành')}${cols((p) => esc(p.warranty || ''))}
        ${label('Kèm theo')}${cols((p) => lines(p.included))}
        ${label('Tình trạng máy')}${cols((p) => lines(p.features))}

        <h2 class="compare-section">Cần biết trước khi mua</h2>
        ${cols((p) => (guideFor(p.name)?.caveats.facts ?? []).map(([big, text]) => `<p><b>${big}</b><br>${text}</p>`).join(''))}

        <div class="compare-ask">
          <p><b>Vẫn phân vân?</b> Nhắn Zalo, shop tư vấn theo nhu cầu của bạn và để sẵn cả hai máy cho bạn xem.</p>
          <div class="actions contact-actions">${chatButtons(ask)}</div>
        </div>
      </div>
    </section>`;
}

// Điều khách cần biết suy ra từ đời máy và xuất xứ, để chủ cửa hàng không phải tự ghi.
// iPhone 14 trở về sau bản Mỹ không có khe SIM (theo trang thông số của Apple); iPhone Air thì bản nào cũng chỉ eSIM.
function modelNotes(p) {
  const notes = [];
  const usOnlyEsim = /^iphone (1[4-9]|[2-9]\d)\b/i.test(p.name) && /(^|\s)mỹ(\s|$)|\bLL\/A\b|\bUSA?\b/i.test(p.origin ?? '');
  if (usOnlyEsim) notes.push('Máy bản Mỹ không có khe SIM, chỉ dùng eSIM (tối đa 2 eSIM). Bạn mang CCCD ra cửa hàng nhà mạng để đổi sang eSIM, giữ nguyên số.');
  return notes;
}

// Cam kết thật của Happyphone bổ sung tự động khi chủ shop up vội ít dòng (không tự bịa tình trạng phần cứng máy)
function fullFeatures(p) {
  const raw = (p.features ?? '').split('\n').map((line) => line.trim()).filter(Boolean);
  if (p.sold) return raw;
  const joined = raw.join(' ');
  const extra = [
    !/kiểm tra|chức năng/i.test(joined) && 'Đã kiểm tra kỹ đầy đủ chức năng trước khi bán',
    kindOf(p) === 'iphone'
      ? (!/icloud|đặt lại|reset/i.test(joined) && 'Không dính iCloud, đặt lại máy sạch trước mặt khách')
      : (!/tài khoản|đặt lại|reset/i.test(joined) && 'Không dính tài khoản ẩn, đặt lại máy sạch trước mặt khách'),
    !/bao test|đổi trả|hoàn tiền/i.test(joined) && 'Bao test 7 ngày — lỗi phần cứng trả máy hoàn tiền',
  ].filter(Boolean);
  return [...raw, ...extra];
}

function fullDelivery(p) {
  const raw = (p.delivery ?? '').split('\n').map((line) => line.trim()).filter(Boolean);
  const joined = raw.join(' ');
  const extra = [
    !/nghĩa tân|hàm tân/i.test(joined) && 'Xem và thử máy trực tiếp tại thôn Nghĩa Tân, xã Hàm Tân, tỉnh Lâm Đồng (8h00 – 20h00 hằng ngày)',
    !/hỗ trợ chép|cài đặt/i.test(joined) && 'Hỗ trợ chép dữ liệu và cài đặt máy tại chỗ',
    !/sài gòn|hồ chí minh|tp\.?\s*hcm|ba tháng hai/i.test(joined) && 'Khách ở TP.HCM: nhắn Zalo trước để anh Trọng sắp xếp xem máy khu vực đường Ba Tháng Hai, phường Diên Hồng',
  ].filter(Boolean);
  return [...raw, ...extra];
}

// Nội dung trang từng máy, `others` là các máy khác để khách xem tiếp
function renderProduct(p, others, link) {
  const bullets = (text, className = '') => `<ul class="${className}">${text.split('\n').filter((line) => line.trim()).map((line) => `<li>${esc(line)}</li>`).join('')}</ul>`;
  const listHtml = (items, className = '') => `<ul class="${className}">${items.map((line) => `<li>${esc(line)}</li>`).join('')}</ul>`;
  const guide = guideFor(p.name);
  const notes = modelNotes(p);
  const similar = p.sold ? [] : sameRange(p, others);
  const featureLines = fullFeatures(p);
  const deliveryLines = fullDelivery(p);
  // Bố cục cố định cho mọi máy, mục nào chưa có thông tin thì ẩn
  const blocks = [
    featureLines.length && ['Tình trạng máy', listHtml(featureLines)],
    p.included && ['Kèm theo máy', bullets(p.included, 'ticks')],
    !p.sold && ['Nhận máy', listHtml(deliveryLines)],
    notes.length && ['Cần biết', `<ul>${notes.map((note) => `<li>${note}</li>`).join('')}</ul>`],
    !p.sold && ['Khi nhận máy nên kiểm', `${bullets(checklist(p).join('\n'), 'ticks')}${kindOf(p) === 'iphone' ? '<a class="go" href="/kien-thuc/kiem-tra-iphone-cu-truoc-khi-mua">Cách kiểm tra từng bước</a>' : ''}`],
    similar.length && ['Cùng tầm giá tại shop', `<ul class="similar">${similar.map((item) => similarItem(p, item)).join('')}</ul>`, true],
    // Thông số chung của dòng máy, lấy từ trang tìm hiểu (src/guides.js) nên chủ cửa hàng không phải nhập
    guide && [`Thông số ${esc(guide.model)}`, `<ul class="model-specs">${guide.highlights.map(([big, text]) => `<li><b>${big}</b> ${text}</li>`).join('')}</ul>
              <a class="go" href="${guide.path}">Xem đầy đủ thông số</a>`, true],
    p.description && ['Thông tin thêm', `<p class="description">${esc(p.description)}</p>`],
  ].filter(Boolean);

  return `<div class="detail-page">
      <div class="container">
        <a href="/san-pham" class="back">Tất cả máy đang bán</a>
        <article class="detail" data-id="${esc(p.id)}"${p.posted ? ' data-fanpage' : ''}>
          <div class="detail-photos${p.sold ? ' sold' : ''}">
            ${gallery(p)}
            ${reactionBar(p.reactions)}
          </div>
          <div class="detail-info">
            <p class="eyebrow${p.sold ? ' gone' : ''}">${p.sold ? 'Đã bán' : 'Còn hàng'}</p>
            <h1>${esc(p.name)}</h1>
            <p class="detail-price">${price(p)}</p>
            ${features(p)}
            ${p.sold ? '<p class="gone-note">Máy này đã bán. Bạn nhắn mình để tìm máy tương tự nhé.</p>' : ''}
            <div class="actions contact-actions">
            ${chatButtons(askAbout(p, link))}
            <a class="btn btn-soft" href="tel:0933309192">Gọi ngay</a>
            </div>
            <div class="share-row">
              <button type="button" class="share-link" data-url="${esc(link)}" data-title="${esc(p.name)}">Gửi máy này cho người khác</button>
              <p class="share-note" role="status"></p>
            </div>
            ${guideFor(p.name) ? `<a class="go guide-link" href="${guideFor(p.name).path}">Tìm hiểu thêm về dòng ${guideFor(p.name).model}</a>` : ''}
            <form class="callback" data-done="${p.sold ? 'Đã lưu số Zalo! Khi về máy tương tự shop nhắn bạn sớm nhé.' : 'Đã nhận số Zalo! Anh Trọng sẽ gửi video quay thực tế máy này cho bạn sớm nhé.'}">
              <label for="so-goi-lai">${p.sold ? 'Báo Zalo khi về máy tương tự' : 'Nhận video quay thực tế máy này qua Zalo'}</label>
              <div class="callback-row">
                <input id="so-goi-lai" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="16" placeholder="Số điện thoại Zalo của bạn" required>
                <button class="btn btn-soft">${p.sold ? 'Báo khi có máy' : 'Nhận video'}</button>
              </div>
              <input name="website" class="trap" tabindex="-1" autocomplete="off" aria-hidden="true">
              <p class="callback-note" role="status"></p>
            </form>
          </div>
          ${benefits(p)}
          ${blocks.length ? `<div class="detail-more">${blocks.map(([title, body, wide]) => `
            <div${wide ? ' class="wide"' : ''}><h2>${title}</h2>${body}</div>`).join('')}
          </div>` : ''}
        </article>
      </div>
    </div>
    <div class="sticky-cta" data-id="${esc(p.id)}" aria-label="Liên hệ nhanh" hidden>
      <div class="sticky-cta-info">
        <b>${p.sold ? 'Đã bán' : price(p)}</b>
        <span>${esc([p.name, p.storage].filter(Boolean).join(' '))}</span>
      </div>
      <div class="sticky-cta-actions">
        <a class="btn" href="https://zalo.me/0933309192" target="_blank" rel="noopener" data-message="${esc(askAbout(p, link))}">${p.sold ? 'Hỏi máy khác' : 'Nhắn Zalo'}</a>
        <a class="btn btn-soft" href="tel:0933309192">Gọi</a>
      </div>
    </div>
${renderStrip(others, 'Máy khác đang bán', 'others')}`;
}

// Ghép ảnh, giá thấp nhất và các máy đang bán của một dòng vào trang tìm hiểu dòng máy đó (src/guides.js)
export function fillModelPage(page, { model, match, showcaseImage }, products, origin) {
  const mine = products.filter((p) => match.test(p.name.trim()));
  const available = mine.filter((p) => !p.sold);
  const priced = available.filter((p) => p.price !== null);
  const photo = [...available, ...mine].find((p) => p.images.length);
  const from = priced.length ? `<p class="model-price">Máy tại shop từ <b>${price(priced.reduce((a, b) => (b.price < a.price ? b : a)))}</b></p>` : '<p class="model-price">Nhắn Zalo để shop tìm máy cho bạn</p>';
  // Ưu tiên ảnh minh hoạ 4:3 (thấy trọn máy, không bị cắt mất đầu đuôi); không có mới dùng ảnh thật của shop
  const hero = showcaseImage
    ? `<a class="model-photo" href="${photo ? productPath(photo) : '#may-dang-ban'}"><span class="photo"><img src="${showcaseImage}" alt="${esc(model)}"></span><span class="showcase-note">Ảnh minh hoạ</span></a>`
    : (photo ? `<a class="model-photo" href="${productPath(photo)}">${framed(photo.images[0], `${photo.name} tại Happyphone`, false, photo.focus?.[photo.images[0]], 4 / 3)}</a>` : '');
  const stock = available.length
    ? `<ul class="products">${available.map((p) => `
          <li>${card(p, 'h3')}</li>`).join('')}
        </ul>`
    : `<div class="empty"><p>Hiện shop chưa có sẵn ${esc(model)}. Bạn nhắn Zalo hoặc Facebook để shop tìm máy cho bạn nhé.</p>
          <div class="actions contact-actions">${chatButtons(`Chào shop, mình đang tìm ${model}. Shop tìm giúp mình máy nhé.`)}</div></div>`;
  return page
    .replace('<!-- GIA_TU -->', () => from)
    .replace('<!-- ANH_MAY -->', () => hero)
    .replace('<!-- MAY_DANG_BAN -->', () => stock)
    .replace('{{ANH_CHIA_SE}}', () => esc(origin + (showcaseImage ?? photo?.images[0] ?? '/images/icon.png')));
}

// Ghép vào khung trang. Phần đầu trang có ảnh và giá để khi gửi link qua Zalo, Facebook sẽ hiện ảnh máy.
export function fillProductPage(page, p, products, origin) {
  const title = [p.name, p.storage, p.color].filter(Boolean).join(' ');
  const summary = p.sold ? 'Máy này đã bán. Xem các máy khác tại Happyphone.' : [`Giá ${price(p)}`, p.condition, p.battery !== null && `pin ${p.battery}%`, p.origin].filter(Boolean).join(', ') + (p.warranty ? `. Bảo hành ${p.warranty}` : '');
  const values = {
    TIEU_DE: esc(title),
    TOM_TAT: esc(summary),
    DUONG_DAN: esc(origin + productPath(p)),
    ANH: esc(origin + (p.images[0] ?? '/images/icon.png')),
    CHI_TIET_MAY: renderProduct(p, products.filter((other) => other.id !== p.id), origin + productPath(p)),
  };
  return page.replace(/<!-- CHI_TIET_MAY -->|\{\{(\w+)\}\}/g, (_, key) => values[key ?? 'CHI_TIET_MAY']);
}
