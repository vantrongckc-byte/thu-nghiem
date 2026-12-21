// Bảng giá sửa chữa theo đời máy cho trang /sua-chua. Giá lưu trong kho (shop.js), không ghi trong mã nguồn.
import { shop } from './shop.js';
import { InvalidProduct } from './store.js';
import { batteries, details, photo, startingPrices } from './batteries.js';
import * as screenData from './screens.js';

const SERVICES = [
  { id: 'pin', name: 'Thay pin', priceName: 'Giá pin', about: 'Pin dung lượng cao Molithor', warranty: 'Bảo hành 12 tháng, 1 đổi 1' },
  { id: 'man-hinh', name: 'Thay màn hình', about: 'Màn sọc, chảy mực, liệt cảm ứng', warranty: 'Bảo hành cảm ứng 12 tháng, không bảo hành hiển thị' },
  { id: 'ep-kinh', name: 'Ép kính', about: 'Chỉ vỡ mặt kính, hình và cảm ứng còn tốt' },
  { id: 'lung', name: 'Thay lưng', about: 'Mặt lưng nứt, vỡ' },
];
const FIRST_SHOWN = 'iPhone 13'; // máy hiện sẵn khi khách mới mở trang
const MAX_MODELS = 80;
const MAX_OPTIONS = 4;

const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (value) => String(value).replace(/[&<>"']/g, (c) => escapes[c]);
const text = (value, max) => (typeof value === 'string' ? value.trim().slice(0, max) : '');

/* ---------- Lưu giá ---------- */

// Mỗi dịch vụ có thể có vài mức giá, ví dụ màn hình loại thường và loại cao cấp.
// Dạng dữ liệu: { note, models: [{ name: 'iPhone 13', pin: [{ label: '', price: 500000, note: 'Đã gồm công thay' }], ... }] }
function cleanOptions(options, where) {
  if (!Array.isArray(options)) return [];
  if (options.length > MAX_OPTIONS) throw new InvalidProduct(`${where}: tối đa ${MAX_OPTIONS} mức giá.`);
  return options.map((option) => {
    const price = Number(option?.price);
    if (!Number.isInteger(price) || price <= 0 || price > 100_000_000) throw new InvalidProduct(`${where}: giá không hợp lệ.`);
    return { label: text(option.label, 40), price, note: text(option.note, 40) };
  });
}

export async function save(env, input) {
  if (!Array.isArray(input.models) || input.models.length > MAX_MODELS) throw new InvalidProduct('Bảng giá không hợp lệ.');
  const models = input.models.map((model) => {
    const name = text(model?.name, 40);
    if (!name) throw new InvalidProduct('Có dòng chưa nhập tên máy.');
    return { name, ...Object.fromEntries(SERVICES.map((s) => [s.id, cleanOptions(model[s.id], `${name}, ${s.name}`)])) };
  });
  const prices = { note: text(input.note, 200), models };
  await shop(env).saveSetting('prices', JSON.stringify(prices));
  return prices;
}

export async function read(env) {
  const saved = JSON.parse(await shop(env).readSetting('prices') ?? 'null');
  return saved?.models.length ? saved : startingPrices;
}

/* ---------- Hiển thị ---------- */

const cell = (options) => (options?.length
  ? options.map((o) => `<span class="option">${o.label ? `<span>${esc(o.label)}</span> ` : ''}<b>${o.price.toLocaleString('vi-VN')}đ</b>${o.note ? `<small>${esc(o.note)}</small>` : ''}</span>`).join('')
  : '<span class="ask">Nhắn để báo giá</span>');

const mAh = (value) => `${value.toLocaleString('vi-VN')} mAh`;
const higher = ({ capacity, original }) => `${((capacity / original - 1) * 100).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%`;

function card(model, services) {
  const battery = batteries.get(model.name);
  const image = battery && photo(battery);
  return `
            <li${battery ? ` data-molithor="${battery.capacity}" data-original="${battery.original}" data-higher="${higher(battery)}" data-photo="${image.large}"` : ''}>
              ${image ? `<img src="${image.small}" width="360" height="360" loading="lazy" alt="Pin Molithor cho ${esc(model.name)}">` : ''}
              <h3>${esc(model.name)}</h3>
              ${battery ? `<p>${mAh(battery.capacity)}</p>` : ''}
              ${services.map((s) => `<div data-service="${s.id}">${cell(model[s.id])}</div>`).join('')}
              ${battery ? `<template>${details(battery).map(([label, value]) => `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</template>` : ''}
            </li>`;
}

// Danh sách đầy đủ luôn có sẵn trong trang. bang-gia.js đọc danh sách này để làm phần chọn đời máy.
export function renderPrices({ note, models }) {
  if (!models.length) {
    return `
        <h2 class="brand-title"><img src="/images/molithor-logo.webp" width="120" height="120" alt="">Giá thay pin Molithor</h2>
        <p>Bạn nhắn Zalo đời máy đang dùng để mình báo giá nhé.</p>`;
  }
  // Phần này dành cho thay pin, dịch vụ khác có phần riêng trong trang
  const services = SERVICES.filter((s) => s.id === 'pin');
  return `
        <h2 class="brand-title"><img src="/images/molithor-logo.webp" width="120" height="120" alt="">Giá thay pin Molithor</h2>
        <div class="picker" data-first="${FIRST_SHOWN}" hidden>
          <h3 class="level"><span>1</span>Chọn dòng máy</h3>
          <div class="series" role="group" aria-label="Chọn dòng iPhone"></div>
          <div class="quote">
            <div class="quote-media"><img class="quote-photo" width="1254" height="1254" alt=""></div>
            <div class="quote-pick">
              <h3 class="level"><span>2</span><b>Chọn phiên bản</b></h3>
              <div class="versions" role="group" aria-label="Chọn phiên bản"></div>
              <p class="quote-note">Giá đã gồm công thay và bảo hành 12 tháng, 1 đổi 1. ${esc(note ?? '')}</p>
            </div>
            <div class="quote-info" aria-live="polite">
              <div class="capacity">
                <p class="gain"><span class="quote-name"></span>: cao hơn pin gốc <b></b></p>
                <dl>
                  <div class="ours"><dt>Molithor</dt><dd><i></i><b></b></dd></div>
                  <div class="original"><dt>Pin gốc</dt><dd><i></i><b></b></dd></div>
                </dl>
              </div>
              <div class="quote-chat">
                <a href="https://zalo.me/0933309192" class="btn" target="_blank" rel="noopener">Nhắn Zalo đặt lịch</a>
                <a href="https://m.me/molithorhcm" class="btn btn-light" target="_blank" rel="noopener">Facebook</a>
              </div>
              <form class="callback" data-done="Đã nhận số Zalo của bạn! Shop sẽ nhắn xác nhận lịch làm lấy ngay nhé.">
                <label for="so-goi-lai">Để lại SĐT Zalo — giữ lịch thay lấy ngay 30 phút</label>
                <div class="callback-row">
                  <input id="so-goi-lai" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="16" placeholder="Số điện thoại Zalo" required>
                  <button class="btn btn-soft">Giữ lịch</button>
                </div>
                <input name="website" class="trap" tabindex="-1" autocomplete="off" aria-hidden="true">
                <p class="callback-note" role="status"></p>
              </form>
            </div>
            <details class="battery-specs"><summary class="go">Thông số chi tiết</summary><dl></dl></details>
          </div>
        </div>
        <details class="all-prices" open>
          <summary class="go">Xem tất cả ${models.length} đời máy</summary>
          <ul class="batteries">${models.map((m) => card(m, services)).join('')}
          </ul>
        </details>`;
}

/* ---------- Thay màn hình ---------- */

const price = (value) => `${value.toLocaleString('vi-VN')}đ`;

function screenCard(s) {
  return `
            <li data-hz="${s.hz120 ? 120 : 60}" data-island="${s.island ? 1 : 0}"${s.group ? ` data-group="${s.group}"` : ''}>
              <h3><span class="pre">iPhone </span>${esc(s.name.replace(/^iPhone\s+/i, ''))}</h3>
              <p>${screenData.summary(s)}</p>
              <div data-service="man-hinh"><span class="option"><b>${price(s.price)}</b><small>Đã gồm công thay</small></span></div>
              <template>${screenData.details(s).map(([label, value]) => `<div><dt>${label}</dt><dd>${esc(value)}</dd></div>`).join('')}</template>
            </li>`;
}

// Danh sách đầy đủ gom theo dòng máy (17, 16, ... XS), cùng cách gom với public/bang-gia.js
function seriesOf(list) {
  const groups = new Map();
  for (const s of list) {
    const group = s.group ?? s.name.replace(/^iPhone\s+/i, '').match(/^(\d+|X|[^\s]+)/i)[1];
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(s);
  }
  return [...groups].map(([group, items]) => [group === 'X' ? 'XS Max' : group, items]);
}

// Bảng giá thay màn hình, cùng kiểu với bảng giá pin: chọn dòng máy, chọn phiên bản, xem giá và đặt lịch.
// Thay cho ảnh viên pin là ảnh hộp màn Tiger (public/images/man-tiger.jpg) có nhãn Soft OLED và tần số quét.
export function renderScreens() {
  const list = screenData.screenList;
  return `
        <h2 class="brand-title"><img class="tiger" src="/images/tiger-logo.jpg" width="240" height="240" alt="">Giá thay màn hình Tiger Soft OLED</h2>
        <div class="picker" data-service="man-hinh" data-first="${FIRST_SHOWN}" hidden>
          <h3 class="level"><span>1</span>Chọn dòng máy</h3>
          <div class="series" role="group" aria-label="Chọn dòng iPhone"></div>
          <div class="quote screen-quote">
            <div class="screen-visual">
              <img src="/images/man-tiger.jpg" width="1000" height="1000" loading="lazy" alt="Hộp màn hình Tiger TGR Screen, công nghệ Soft OLED">
              <p class="screen-tag"><span class="screen-kind">Màn hình</span><b class="screen-oled">Soft<br>OLED</b><span class="screen-hz"></span><span class="screen-flex">Tấm nền dẻo</span></p>
              <span class="price-badge"><span><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 2l2.3 7.7L22 12l-7.7 2.3L12 22l-2.3-7.7L2 12l7.7-2.3z"/></svg>Giá cực tốt</span></span>
            </div>
            <div class="quote-pick">
              <h3 class="level"><span>2</span><b>Chọn phiên bản</b></h3>
              <div class="versions" role="group" aria-label="Chọn phiên bản"></div>
              <p class="quote-note">Giá trọn gói đã gồm công thay, không phát sinh thêm. ${screenData.WARRANTY}.</p>
            </div>
            <div class="quote-info" aria-live="polite">
              <div class="screen-facts">
                <p class="gain"><span class="quote-name"></span>: màn Soft OLED <b></b></p>
                <ul>
                  <li>OLED phôi dẻo, viền mỏng gần như màn zin</li>
                  <li class="screen-smooth"></li>
                  <li>Bảo hành cảm ứng 12 tháng, lỗi 1 đổi 1</li>
                  <li>Thay khoảng 30 phút, kiểm tra máy miễn phí</li>
                </ul>
              </div>
              <div class="quote-chat">
                <a href="https://zalo.me/0933309192" class="btn" target="_blank" rel="noopener">Nhắn Zalo đặt lịch</a>
                <a href="https://m.me/molithorhcm" class="btn btn-light" target="_blank" rel="noopener">Facebook</a>
              </div>
              <form class="callback" data-done="Đã nhận số Zalo của bạn! Shop sẽ nhắn xác nhận lịch làm lấy ngay nhé.">
                <label for="so-goi-lai-man-hinh">Để lại SĐT Zalo — giữ lịch thay lấy ngay 30 phút</label>
                <div class="callback-row">
                  <input id="so-goi-lai-man-hinh" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="16" placeholder="Số điện thoại Zalo" required>
                  <button class="btn btn-soft">Giữ lịch</button>
                </div>
                <input name="website" class="trap" tabindex="-1" autocomplete="off" aria-hidden="true">
                <p class="callback-note" role="status"></p>
              </form>
            </div>
            <details class="battery-specs"><summary class="go">Thông số chi tiết</summary><dl></dl></details>
          </div>
        </div>
        <details class="all-prices" open>
          <summary class="go">Xem tất cả ${list.length} đời máy</summary>
          <p class="screen-rows-note">Tất cả là màn Tiger Soft OLED, giá đã gồm công thay. Bấm vào máy để xem chi tiết.</p>
          <div class="screen-table">${seriesOf(list).map(([group, items]) => `
            <section>
              <p class="series-name">iPhone ${esc(group)}</p>
              <ul class="screen-rows">${items.map(screenCard).join('')}
              </ul>
            </section>`).join('')}
          </div>
        </details>`;
}

/* ---------- Ảnh báo giá gửi khách (public/bao-gia.js) ---------- */

// Giá thay pin (kèm dung lượng pin) và giá thay màn từng đời máy, để trang quản lý vẽ ảnh báo giá gửi qua Zalo
export async function quote(env) {
  const { note, models } = await read(env);
  return {
    note: note ?? '',
    warranty: SERVICES.find((s) => s.id === 'pin').warranty,
    models: models.map((m) => {
      const battery = batteries.get(m.name);
      return { name: m.name, options: m.pin ?? [], capacity: battery?.capacity ?? null, original: battery?.original ?? null };
    }),
    // Giá thay màn hình Tiger Soft OLED, cho phần báo giá thay màn
    screens: {
      warranty: screenData.WARRANTY,
      models: screenData.screenList.map((s) => ({ name: s.name, price: s.price, hz120: Boolean(s.hz120), group: s.group ?? null })),
    },
  };
}

/* ---------- Cho trợ lý AI ---------- */

// Chỉ đưa giá của đời máy khách nhắc tới, để không tốn phần miễn phí mỗi ngày
export function pricesFor(messages, { note, models }) {
  let asked = messages.filter((m) => m.role === 'user').map((m) => m.content).join(' . ').toLowerCase()
    .replace(/(iphone|ip)(?=\d|x|se)/g, '$1 ')
    .replace(/pro\s*max|prm\b|promax/g, 'pro max')
    .replace(/(\d)(?=pro|plus|mini)/g, '$1 ')
    .replace(/\bse\s*2\b/g, 'se 2020').replace(/\bse\s*3\b/g, 'se 2022').replace(/\bxsm(ax)?\b/g, 'xs max');
  const found = [];
  // Thêm các đời máy chỉ có giá thay màn hình (ví dụ iPhone 17), để trợ lý cũng báo được giá màn hình
  const names = new Set(models.map((m) => m.name));
  const all = [...models, ...screenData.screenList.filter((sc) => !names.has(sc.name)).map((sc) => ({ name: sc.name }))];
  for (const model of all.sort((a, b) => b.name.length - a.name.length)) {
    const name = new RegExp(`\\b${model.name.replace(/^iPhone /, '').toLowerCase()}\\b(?!\\s*(pro|plus|mini|max)\\b)`, 'g');
    if (!name.test(asked)) continue;
    asked = asked.replace(name, ' ');
    const size = batteries.get(model.name);
    const list = SERVICES.filter((s) => s.id === 'pin' && model[s.id]?.length)
      .map((s) => `${s.priceName ?? s.name}: ${model[s.id].map((o) => `${o.label} ${o.price.toLocaleString('vi-VN')}đ${o.note ? ` (${o.note.toLowerCase()})` : ''}`.trim()).join(', ')}`);
    const screen = screenData.screens.get(model.name);
    if (screen) list.push(`Thay màn hình Soft OLED ${screen.hz120 ? '120Hz' : '60Hz'}: ${price(screen.price)} (đã gồm công thay, ${screenData.WARRANTY.toLowerCase()})`);
    found.push(`- ${model.name}: ${list.join('; ')}${note ? ` (${note})` : ''}${size ? `. Pin Molithor ${mAh(size.capacity)}, pin gốc ${mAh(size.original)}, cao hơn ${higher(size)}${size.diagnostic ? ', có hỗ trợ chẩn đoán' : ''}` : ''}`);
    if (found.length === 4) break;
  }
  return found.length ? `# Giá theo đời máy khách nhắc tới\n${found.join('\n')}` : '';
}
