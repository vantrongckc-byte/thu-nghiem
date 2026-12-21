const $ = (id) => document.getElementById(id);
const MAX_IMAGES = 8;
const MAX_SIDE = 1400; // thu nhỏ ảnh trước khi gửi để tải nhanh, đồng thời bỏ thông tin vị trí chụp

let products = [];
let editing = null; // sản phẩm đang sửa, null là thêm mới
let sorted = ''; // bài đăng đã chia vào các ô, để không lưu nhầm khi bài mới dán chưa kịp chia
let photos = []; // [{ url }] ảnh đã lưu, hoặc [{ blob, preview }] ảnh mới chọn

async function api(method, path, body) {
  const isBlob = body instanceof Blob;
  let res;
  try {
    res = await fetch(`/api${path}`, {
      method,
      headers: body ? { 'Content-Type': isBlob ? body.type : 'application/json' } : {},
      body: isBlob || !body ? body : JSON.stringify(body),
    });
  } catch {
    throw new Error('Không kết nối được máy chủ. Hãy kiểm tra mạng rồi thử lại.');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const error = new Error(data.error || 'Có lỗi xảy ra, hãy thử lại.');
    error.status = res.status;
    throw error;
  }
  return data;
}

function show(id) {
  for (const view of ['login', 'list-view', 'editor', 'fanpage']) $(view).hidden = view !== id;
  $('logout').hidden = id === 'login';
  window.scrollTo(0, 0);
}

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

/* ---------- Đăng nhập ---------- */

async function loadList() {
  try {
    products = await api('GET', '/products');
    $('list-error').textContent = '';
    renderList();
    show('list-view');
    loadStats();
    loadLeads();
    loadPixel();
    window.quoteMaker?.load();
    window.articlesFanpage?.load();
    checkPush().catch((error) => pushState(`Chưa kiểm tra được thông báo. ${error.message}`));
  } catch (error) {
    if (error.status === 401) return show('login');
    show('list-view');
    $('list-error').textContent = error.message;
  }
}

$('login').addEventListener('submit', async (event) => {
  event.preventDefault();
  const message = $('login').querySelector('.error');
  message.textContent = '';
  try {
    await api('POST', '/login', { password: $('password').value });
    $('login').reset();
    await loadList();
  } catch (error) {
    message.textContent = error.message;
  }
});

$('logout').addEventListener('click', async () => {
  await api('POST', '/logout').catch(() => {});
  show('login');
});

/* ---------- Thống kê ---------- */

const LABELS = {
  pages: ['Trang được xem', { '/': 'Giới thiệu', '/sua-chua': 'Sửa chữa', '/san-pham': 'Sản phẩm', '/san-pham/': 'Chi tiết từng máy', '/iphone-air': 'Tìm hiểu iPhone Air', '/oppo-find-x9s': 'Tìm hiểu Oppo Find X9s', '/samsung-galaxy-a16-5g': 'Tìm hiểu Galaxy A16 5G', '/xiaomi-17': 'Tìm hiểu Xiaomi 17', '/honor-pad-x8a': 'Tìm hiểu Honor Pad X8a', '/iphone-16-pro-max': 'Tìm hiểu iPhone 16 Pro Max', '/iphone-15-pro-max': 'Tìm hiểu iPhone 15 Pro Max', '/vivo-v60-lite': 'Tìm hiểu Vivo V60 Lite', '/iphone-17-pro-max': 'Tìm hiểu iPhone 17 Pro Max', '/iphone-14-pro-max': 'Tìm hiểu iPhone 14 Pro Max', '/iphone-12-pro-max': 'Tìm hiểu iPhone 12 Pro Max', '/kien-thuc': 'Chia sẻ kiến thức', '/bao-hanh': 'Chính sách bảo hành', '/so-sanh': 'So sánh máy' }],
  clicks: ['Bấm nút liên hệ', { zalo: 'Zalo', facebook: 'Facebook', call: 'Gọi điện' }],
  sources: ['Khách đến từ', { facebook: 'Facebook', zalo: 'Zalo', tiktok: 'TikTok', youtube: 'YouTube', google: 'Google', direct: 'Vào thẳng', other: 'Trang khác' }],
  devices: ['Thiết bị', { phone: 'Điện thoại', computer: 'Máy tính' }],
};
const number = (value) => value.toLocaleString('vi-VN');

let stats = null;
let range = 'today';

async function loadStats() {
  try {
    stats = await api('GET', '/stats');
    $('stats-error').textContent = '';
    renderStats();
  } catch (error) {
    $('stats-error').textContent = `Chưa xem được thống kê. ${error.message}`;
  }
}

const SOURCE_COLORS = { facebook: '#1877f2', zalo: '#0068ff', tiktok: '#111111', youtube: '#dc2626', google: '#188038', direct: '#52525b', other: '#7c3aed' };
const pct = (part, total) => (total ? `${Math.round((part / total) * 100)}%` : '0%');

function statCard(title, ...children) {
  return el('section', { className: 'stat-card' }, el('h3', { textContent: title }), ...children);
}

// Danh sách thanh ngang gọn: chỉ hiện mục có lượt > 0, xếp từ cao xuống thấp để liếc là thấy ngay
function barList(entries, { total, empty, colors = {}, hiddenCount = 0 } = {}) {
  const active = entries.filter(([, v]) => v > 0).sort((a, b) => b[1] - a[1]);
  if (!active.length) return [el('p', { className: 'stat-empty', textContent: empty })];
  const sum = total || active.reduce((acc, [, v]) => acc + v, 0);
  const max = active[0][1];
  const list = el('ul', { className: 'stat-bars' }, ...active.map(([label, value, key]) => {
    const fill = el('span', { className: 'stat-fill' });
    fill.style.width = `${Math.max(4, Math.round((value / max) * 100))}%`;
    if (colors[key]) fill.style.background = colors[key];
    return el('li', {},
      el('div', { className: 'stat-row' },
        el('span', { className: 'stat-label', textContent: label }),
        el('span', { className: 'stat-val' }, el('b', { textContent: number(value) }), el('small', { textContent: pct(value, sum) })),
      ),
      el('div', { className: 'stat-track' }, fill),
    );
  }));
  return hiddenCount > 0 ? [list, el('p', { className: 'stat-foot', textContent: `${hiddenCount} mục khác chưa có lượt xem` })] : [list];
}

// Thanh chia tỷ lệ 2 màu cho Điện thoại / Máy tính
function deviceSplit(devices) {
  const phone = devices.phone ?? 0;
  const computer = devices.computer ?? 0;
  const total = phone + computer;
  if (!total) return [el('p', { className: 'stat-empty', textContent: 'Chưa có lượt ghé.' })];
  const phonePct = Math.round((phone / total) * 100);
  const computerPct = 100 - phonePct;
  const bar = el('div', { className: 'stat-split', role: 'img', ariaLabel: `Điện thoại ${phonePct}%, Máy tính ${computerPct}%` });
  if (phone) {
    const seg = el('span', { className: 'is-phone' });
    seg.style.width = `${phonePct}%`;
    bar.append(seg);
  }
  if (computer) {
    const seg = el('span', { className: 'is-computer' });
    seg.style.width = `${computerPct}%`;
    bar.append(seg);
  }
  const legend = el('div', { className: 'stat-legend' },
    el('span', {}, el('i', { className: 'dot is-phone' }), `Điện thoại `, el('b', { textContent: `${number(phone)} (${phonePct}%)` })),
    el('span', {}, el('i', { className: 'dot is-computer' }), `Máy tính `, el('b', { textContent: `${number(computer)} (${computerPct}%)` })),
  );
  return [bar, legend];
}

function contactBlock(clicks, products) {
  const items = [];
  const activeClicks = Object.entries(LABELS.clicks[1]).map(([id, label]) => [id, label, clicks[id] ?? 0]).filter(([, , v]) => v > 0);
  if (activeClicks.length) {
    items.push(el('div', { className: 'stat-pills' }, ...activeClicks.map(([id, label, v]) =>
      el('span', { className: `stat-pill is-${id}` }, label, ' ', el('b', { textContent: number(v) })))));
  } else {
    items.push(el('p', { className: 'stat-empty', textContent: 'Chưa có lượt bấm liên hệ.' }));
  }
  if (products.length) {
    items.push(
      el('h4', { className: 'stat-sub', textContent: 'Máy được hỏi nhiều' }),
      el('ul', { className: 'stat-asked' }, ...products.slice(0, 6).map((p) =>
        el('li', {}, el('span', { textContent: p.name }), el('b', { textContent: number(p.count) })))),
    );
  }
  return items;
}

function renderStats() {
  const now = stats[range];
  $('stats-main').replaceChildren(
    ...[
      ['Khách', now.visitors, ''],
      ['Lượt xem', now.views, ''],
      ['Bấm liên hệ', now.contacts, now.contacts > 0 ? 'is-accent' : ''],
    ].map(([label, value, cls]) => el('div', { className: cls }, el('dt', { textContent: label }), el('dd', { textContent: number(value) }))),
  );

  // Trang tìm hiểu dòng máy mới chưa có tên ở trên thì vẫn hiện, đặt tên theo địa chỉ trang
  const pageNames = { ...LABELS.pages[1], ...Object.fromEntries(Object.keys(now.pages ?? {}).filter((id) => !(id in LABELS.pages[1])).map((id) => [id, `Tìm hiểu ${id.slice(1).replace(/-/g, ' ')}`])) };
  const pageEntries = Object.entries(pageNames).map(([id, label]) => [label, now.pages[id] ?? 0, id]);
  const hiddenPages = pageEntries.filter(([, v]) => v === 0).length;
  const sourceEntries = Object.entries(LABELS.sources[1]).map(([id, label]) => [label, now.sources[id] ?? 0, id]);

  const viewedProducts = (now.viewedProducts ?? []).slice(0, 6).map((p) => [p.name, p.count, p.name]);
  const viewedArticles = (now.viewedArticles ?? []).slice(0, 6).map((a) => [a.name, a.count, a.name]);

  $('stats-more').replaceChildren(
    statCard('Trang được xem', ...barList(pageEntries, { total: now.views, empty: 'Chưa có lượt xem.', hiddenCount: hiddenPages })),
    statCard('Khách đến từ', ...barList(sourceEntries, { total: now.visitors, empty: 'Chưa có dữ liệu nguồn.', colors: SOURCE_COLORS })),
    statCard('Máy được xem nhiều', ...barList(viewedProducts, { empty: 'Chưa có lượt xem chi tiết máy.' })),
    statCard('Bài viết được đọc nhiều', ...barList(viewedArticles, { empty: 'Chưa có lượt đọc bài viết.' })),
    statCard('Thiết bị', ...deviceSplit(now.devices ?? {})),
    statCard('Liên hệ & máy được hỏi', ...contactBlock(now.clicks ?? {}, now.products ?? [])),
  );
}

document.querySelectorAll('[data-range]').forEach((button) => button.addEventListener('click', () => {
  range = button.dataset.range;
  document.querySelectorAll('[data-range]').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
  if (stats) renderStats();
}));

/* ---------- Khách để lại số và lượt bấm liên hệ ---------- */

const PAGE_NAMES = { '/': 'Trang chủ', '/sua-chua': 'Sửa chữa', '/san-pham': 'Danh sách máy', '/san-pham/': 'Trang máy', '/iphone-air': 'Tìm hiểu iPhone Air', '/oppo-find-x9s': 'Tìm hiểu Oppo Find X9s', '/samsung-galaxy-a16-5g': 'Tìm hiểu Galaxy A16 5G', '/xiaomi-17': 'Tìm hiểu Xiaomi 17', '/honor-pad-x8a': 'Tìm hiểu Honor Pad X8a', '/iphone-16-pro-max': 'Tìm hiểu iPhone 16 Pro Max', '/iphone-15-pro-max': 'Tìm hiểu iPhone 15 Pro Max', '/vivo-v60-lite': 'Tìm hiểu Vivo V60 Lite', '/iphone-17-pro-max': 'Tìm hiểu iPhone 17 Pro Max', '/iphone-14-pro-max': 'Tìm hiểu iPhone 14 Pro Max', '/iphone-12-pro-max': 'Tìm hiểu iPhone 12 Pro Max', '/kien-thuc': 'Chia sẻ kiến thức', '/bao-hanh': 'Chính sách bảo hành', '/so-sanh': 'So sánh máy' };
const CHANNEL_NAMES = { zalo: 'Zalo', facebook: 'Facebook', call: 'Gọi điện' };
const TITLE = document.title;
const SHORT = 5; // số dòng đã gọi hiện sẵn

// "14:02 hôm nay" hoặc "14:02 · 16/12", theo giờ Việt Nam
function when(at) {
  const zone = { timeZone: 'Asia/Ho_Chi_Minh' };
  const time = new Date(at).toLocaleTimeString('vi-VN', { ...zone, hour: '2-digit', minute: '2-digit' });
  const day = (date) => date.toLocaleDateString('vi-VN', { ...zone, day: 'numeric', month: 'numeric' });
  return day(new Date(at)) === day(new Date()) ? `${time} hôm nay` : `${time} · ${day(new Date(at))}`;
}

function leadRow(lead) {
  const done = el('button', { type: 'button', className: 'link', textContent: lead.done ? 'Đã gọi ✓' : 'Gọi xong' });
  done.setAttribute('aria-pressed', String(lead.done));
  done.onclick = async () => {
    done.disabled = true;
    try {
      await api('PATCH', `/leads/${lead.id}`, { done: !lead.done });
      await loadLeads();
    } catch (error) {
      if (error.status === 401) return show('login');
      $('leads-error').textContent = error.message;
      done.disabled = false;
    }
  };
  const spaced = lead.phone.replace(/^(\d{4})(\d{3})(\d+)$/, '$1 $2 $3');
  return el('li', { className: lead.done ? 'done' : '' },
    el('div', { className: 'lead-top' },
      el('a', { href: `tel:${lead.phone}`, className: 'lead-phone', textContent: spaced }),
      el('span', { textContent: when(lead.at) })),
    el('p', { textContent: lead.need }),
    el('div', { className: 'lead-actions' },
      el('a', { href: `tel:${lead.phone}`, textContent: 'Gọi' }),
      el('a', { href: `https://zalo.me/${lead.phone}`, target: '_blank', rel: 'noopener', textContent: 'Nhắn Zalo' }),
      ...(lead.link ? [el('a', { href: lead.link, target: '_blank', textContent: lead.link.startsWith('/san-pham/') ? 'Xem máy' : 'Xem trang' })] : []),
      done));
}

function clickRow(click) {
  const what = click.product || [PAGE_NAMES[click.page], click.what].filter(Boolean).join(': ') || 'Không rõ trang';
  return el('li', {},
    el('span', { textContent: when(click.at) }),
    el('b', { textContent: CHANNEL_NAMES[click.channel] ?? click.channel }),
    click.link ? el('a', { href: click.link, target: '_blank', textContent: what }) : el('span', { textContent: what }));
}

async function loadLeads() {
  try {
    const { leads, clicks } = await api('GET', '/leads');
    $('leads-error').textContent = '';
    const waiting = leads.filter((lead) => !lead.done).length;
    $('leads-new').textContent = waiting ? `${waiting} chưa gọi` : '';
    document.title = waiting ? `(${waiting}) ${TITLE}` : TITLE;
    // Hiện các số chưa gọi và vài số mới nhất, còn lại bấm "Xem thêm"
    const shown = leads.filter((lead, i) => !lead.done || i < SHORT);
    const rows = (all) => (all.length ? all.map(leadRow) : [el('li', { className: 'none', textContent: 'Chưa có khách nào để lại số.' })]);
    const more = leads.length > shown.length
      ? [el('li', { className: 'none' }, el('button', { type: 'button', className: 'link', textContent: `Xem thêm ${leads.length - shown.length} số đã gọi`, onclick: () => $('leads').replaceChildren(...rows(leads)) }))]
      : [];
    $('leads').replaceChildren(...rows(shown), ...more);
    $('clicks').replaceChildren(...(clicks.length ? clicks.map(clickRow) : [el('li', { className: 'none', textContent: 'Chưa có lượt bấm nào.' })]));
  } catch (error) {
    if (error.status === 401) return show('login');
    $('leads-error').textContent = `Chưa xem được danh sách. ${error.message}`;
  }
}

$('leads-reload').addEventListener('click', loadLeads);
// Quay lại trang (vd. mở từ màn hình chính) thì xem ngay có khách mới không
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && !$('list-view').hidden) loadLeads();
});

/* ---------- Thông báo về điện thoại khi có khách để lại số (public/sw-quan-ly.js, src/push.js) ---------- */

const iphone = /iPhone|iPad/.test(navigator.userAgent) || (/Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1);
const standalone = matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const canPush = 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window;
const fromB64url = (text) => {
  const plain = text.replace(/-/g, '+').replace(/_/g, '/');
  return Uint8Array.from(atob(plain + '='.repeat((4 - (plain.length % 4)) % 4)), (c) => c.charCodeAt(0));
};

function pushState(text, buttons = []) {
  $('push').hidden = false;
  $('push-text').textContent = text;
  for (const id of ['push-on', 'push-test', 'push-off']) $(id).hidden = !buttons.includes(id);
}

async function pushRegistration() {
  return navigator.serviceWorker.register('/sw-quan-ly.js', { scope: '/quan-ly' });
}

async function checkPush() {
  if (!canPush) {
    return pushState(iphone && !standalone
      ? 'Muốn iPhone báo khi có khách: mở trang này bằng Safari, bấm nút Chia sẻ rồi chọn “Thêm vào MH chính”. Sau đó mở Happyphone từ màn hình chính, đăng nhập và bật thông báo ở đây.'
      : 'Trình duyệt này chưa nhận được thông báo. Bạn mở trang quản lý bằng Chrome hoặc Safari nhé.');
  }
  if (Notification.permission === 'denied') return pushState('Máy này đang chặn thông báo của trang. Bạn vào Cài đặt, mục Thông báo, cho phép Happyphone rồi tải lại trang nhé.');
  const subscription = await (await pushRegistration()).pushManager.getSubscription();
  if (!subscription) return pushState('Bật để máy này báo ngay khi có khách để lại số, kể cả khi đã đóng trang.', ['push-on']);
  // Gửi lại cho chắc máy chủ vẫn nhớ máy này
  api('POST', '/push', { subscription: subscription.toJSON() }).catch(() => {});
  pushState('Máy này sẽ báo khi có khách để lại số.', ['push-test', 'push-off']);
}

$('push-on').addEventListener('click', async () => {
  $('push-on').disabled = true;
  try {
    if (await Notification.requestPermission() !== 'granted') return checkPush();
    const [{ key }, registration] = await Promise.all([api('GET', '/push'), pushRegistration()]);
    await navigator.serviceWorker.ready;
    const subscription = await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: fromB64url(key) });
    await api('POST', '/push', { subscription: subscription.toJSON() });
    await checkPush();
    $('push-text').textContent = 'Đã bật! Bấm “Gửi thử” để xem thông báo trông thế nào.';
  } catch (error) {
    if (error.status === 401) return show('login');
    // Android báo "push service error" khi máy không nối được dịch vụ thông báo của Google
    // (hay gặp ở Xiaomi, Oppo: dùng trình duyệt riêng của hãng, hoặc Chrome bị chặn chạy nền)
    $('push-text').textContent = error.name === 'AbortError' || /push service/i.test(error.message)
      ? 'Máy chưa nối được dịch vụ thông báo của Google. Bạn mở trang này bằng Chrome (không dùng trình duyệt của hãng), vào Cài đặt > Ứng dụng > Chrome bật “Tự khởi động” và để Pin ở “Không giới hạn”, cập nhật Dịch vụ Google Play, rồi bấm bật lại.'
      : `Chưa bật được thông báo. ${error.message}`;
  } finally {
    $('push-on').disabled = false;
  }
});

$('push-test').addEventListener('click', async () => {
  try {
    const { sent } = await api('POST', '/push/test');
    $('push-text').textContent = sent ? 'Đã gửi thử, vài giây nữa máy sẽ hiện thông báo.' : 'Chưa gửi được. Bạn tắt rồi bật lại thông báo nhé.';
  } catch (error) {
    if (error.status === 401) return show('login');
    $('push-text').textContent = error.message;
  }
});

$('push-off').addEventListener('click', async () => {
  const subscription = await (await pushRegistration()).pushManager.getSubscription();
  if (subscription) {
    await api('DELETE', '/push', { endpoint: subscription.endpoint }).catch(() => {});
    await subscription.unsubscribe();
  }
  checkPush();
});

navigator.serviceWorker?.addEventListener('message', (event) => {
  if (event.data === 'tai-lai') loadLeads();
});
// Để trang mở thì cứ mỗi phút tự xem có khách mới không
setInterval(() => {
  if (!$('list-view').hidden && document.visibilityState === 'visible') loadLeads();
}, 60000);

/* ---------- Danh sách ---------- */

const formatPrice = (price) => (price === null ? 'Liên hệ' : `${price.toLocaleString('vi-VN')}đ`);

function statusButton(product, sold) {
  const button = el('button', {
    type: 'button',
    textContent: sold ? 'Đã bán' : 'Còn hàng',
    className: sold ? 'is-sold' : '',
    onclick: () => product.sold !== sold && change(() => api('PATCH', `/products/${product.id}`, { sold })),
  });
  button.setAttribute('aria-pressed', String(product.sold === sold));
  return button;
}

// Bấm lần đầu để hỏi lại, bấm lần hai mới xoá
function deleteButton(product) {
  const button = el('button', { type: 'button', className: 'link danger', textContent: 'Xoá' });
  let timer;
  button.onclick = () => {
    if (timer) {
      clearTimeout(timer);
      return change(() => api('DELETE', `/products/${product.id}`));
    }
    button.textContent = 'Xoá hẳn?';
    timer = setTimeout(() => {
      timer = null;
      button.textContent = 'Xoá';
    }, 4000);
  };
  return button;
}

// Chép link trang của máy để gửi khách qua Zalo, đăng Facebook
function copyButton(product) {
  const button = el('button', { type: 'button', className: 'link', textContent: 'Chép link' });
  button.onclick = async () => {
    const link = location.origin + product.path;
    try {
      await navigator.clipboard.writeText(link);
      button.textContent = 'Đã chép';
      setTimeout(() => { button.textContent = 'Chép link'; }, 2000);
    } catch {
      prompt('Bạn chép link này nhé:', link);
    }
  };
  return button;
}

function lackNote(product) {
  if (product.sold) return [];
  const lack = IMPORTANT.filter(([field]) => product[field] === null || product[field] === '').map(([, label]) => label);
  if (!product.images.length) lack.unshift('ảnh');
  return lack.length ? [el('span', { className: 'lack', textContent: `Chưa có: ${lack.join(', ')}` })] : [];
}

// Mở màn hình soạn bài (fanpage.js)
function fanpageButton(product) {
  if (product.sold && !product.posted) return [];
  const textContent = product.posted ? `Đã đăng fanpage ${new Date(product.posted.at).toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric' })}` : 'Đăng lên fanpage';
  return [el('button', { type: 'button', className: 'link to-fanpage', textContent, onclick: () => openFanpage(product) })];
}

// Cảm xúc khách thả cho máy (src/reactions.js), cái nhiều nhất lên trước
const REACTIONS = { thich: '👍', yeu: '❤️', thuong: '🥰', haha: '😆', wow: '😮' };
function reactionNote(product) {
  const list = Object.entries(product.reactions ?? {}).filter(([kind, n]) => REACTIONS[kind] && n > 0).sort((a, b) => b[1] - a[1]);
  if (!list.length) return [];
  const total = list.reduce((sum, [, n]) => sum + n, 0);
  return [el('span', { className: 'reacted', textContent: `${list.map(([kind, n]) => `${REACTIONS[kind]} ${n}`).join('  ')} · ${total} cảm xúc` })];
}

function row(product) {
  const status = el('div', { className: 'status' }, statusButton(product, false), statusButton(product, true));
  status.setAttribute('role', 'group');
  status.setAttribute('aria-label', `Trạng thái ${product.name}`);
  return el('li', {},
    el('img', { src: product.images[0] || '/images/iphone-back.svg', alt: '', className: product.images.length ? '' : 'no-photo' }),
    el('div', { className: 'info' },
      el('a', { href: product.path, target: '_blank', title: 'Xem trang của máy này' }, el('strong', { textContent: product.name })),
      el('span', { textContent: [product.storage, product.color, formatPrice(product.price)].filter(Boolean).join(' · ') }),
      ...lackNote(product),
      ...reactionNote(product),
      ...fanpageButton(product)),
    el('div', { className: 'row-actions' },
      status,
      copyButton(product),
      el('button', { type: 'button', className: 'link', textContent: 'Sửa', onclick: () => openEditor(product) }),
      deleteButton(product)));
}

function renderList() {
  const sold = products.filter((p) => p.sold).length;
  $('summary').textContent = `Còn hàng: ${products.length - sold} · Đã bán: ${sold}`;
  $('rows').replaceChildren(...(products.length
    ? products.map(row)
    : [el('li', { className: 'none', textContent: 'Chưa có máy nào. Bấm “Thêm máy” để đăng máy đầu tiên.' })]));
}

async function change(action) {
  try {
    await action();
    products = await api('GET', '/products');
    $('list-error').textContent = '';
    renderList();
  } catch (error) {
    if (error.status === 401) return show('login');
    $('list-error').textContent = error.message;
  }
}

/* ---------- Thêm / sửa ---------- */

function openEditor(product) {
  $('saved').replaceChildren();
  editing = product;
  photos = product ? product.images.map((url) => ({ url })) : [];
  $('editor').reset();
  markMissing([]);
  $('editor-error').textContent = '';
  $('editor-title').textContent = product ? 'Sửa thông tin máy' : 'Thêm máy';
  sorted = '';
  $('post-hint').textContent = product ? 'Muốn viết lại từ đầu thì dán bài mới vào đây. Chỉ sửa vài chỗ thì sửa thẳng ở bước 3.' : POST_HINT;
  if (product) {
    fill(product);
    $('sold').checked = product.sold;
  }
  renderPhotos();
  show('editor');
}

const TEXTS = ['name', 'storage', 'color', 'origin', 'condition', 'warranty', 'features', 'included', 'delivery', 'description'];
const NUMBERS = ['battery', 'cycles'];
const POST_HINT = 'Dán nguyên bài bạn đăng Facebook hay Zalo, hệ thống tự chia vào các ô ở bước 3.';

// Những thông tin khách hay hỏi, thiếu thì nhắc
const IMPORTANT = [['name', 'tên máy'], ['price', 'giá'], ['storage', 'dung lượng'], ['color', 'màu'], ['origin', 'xuất xứ'], ['condition', 'ngoại hình'], ['battery', 'pin']];

function markMissing(fields) {
  for (const [field] of IMPORTANT) $(field).classList.toggle('missing', fields.includes(field));
}
$('editor').addEventListener('input', (event) => event.target.classList.remove('missing'));

// Điền các ô từ `data`, ô nào không có thông tin thì để nguyên
function fill(data) {
  for (const field of TEXTS) if (data[field]) $(field).value = data[field];
  for (const field of NUMBERS) if (data[field] !== null) $(field).value = data[field];
  if (data.price !== null) $('price').value = data.price.toLocaleString('vi-VN');
}

async function organize() {
  const text = $('post').value.trim();
  if (!text) return $('post').focus();
  const hint = $('post-hint');
  $('organize').disabled = $('save').disabled = true;
  hint.textContent = 'Đang đọc bài, chờ khoảng vài giây...';
  try {
    const data = await api('POST', '/organize', { text });
    // Các ô chữ lấy theo bài mới, tránh lẫn với nội dung của bài dán trước đó
    for (const field of ['features', 'included', 'delivery', 'description']) $(field).value = '';
    fill(data);
    sorted = text;
    const missing = IMPORTANT.filter(([field]) => !$(field).value);
    markMissing(missing.map(([field]) => field));
    hint.textContent = `Đã chia xong. Bạn xem lại từng ô rồi bấm Lưu.${missing.length ? ` Ô màu vàng là bài chưa ghi: ${missing.map(([, label]) => label).join(', ')}.` : ''}`;
  } catch (error) {
    hint.textContent = error.status === 401 ? 'Phiên đăng nhập đã hết hạn, bạn đăng nhập lại nhé.' : `Chưa đọc được bài. ${error.message}`;
  } finally {
    $('organize').disabled = $('save').disabled = false;
  }
}

$('organize').addEventListener('click', organize);
$('post').addEventListener('paste', () => setTimeout(organize));

function renderPhotos() {
  $('thumbs').replaceChildren(...photos.map((photo, i) => {
    const caption = el('figcaption', {},
      i === 0
        ? el('span', { className: 'main-photo', textContent: 'Ảnh chính' })
        : el('button', {
          type: 'button', className: 'link', textContent: 'Đặt làm ảnh chính',
          onclick: () => { photos.splice(i, 1); photos.unshift(photo); renderPhotos(); },
        }),
      el('button', {
        type: 'button', className: 'link danger', textContent: 'Bỏ ảnh',
        onclick: () => { photos.splice(i, 1); renderPhotos(); },
      }));
    const warning = photo.shows?.length ? el('p', { className: 'private', textContent: `Lộ ${photo.shows.join(', ')}` }) : '';
    return el('figure', {}, el('img', { src: photo.url || photo.preview, alt: `Ảnh ${i + 1}` }), warning, caption);
  }));
}

// Nhờ AI xem ảnh có lộ số IMEI, số sê-ri, số điện thoại không. AI không trả lời được thì bỏ qua, không chặn việc lưu.
async function checkPrivate(photo) {
  photo.shows = (await api('POST', '/images/check', photo.blob).catch(() => ({ shows: [] }))).shows;
  if (photo.shows.length && photos.includes(photo)) renderPhotos();
}

// Mở ảnh để vẽ lại. Ảnh trình duyệt không mở được (HEIC của iPhone, Samsung, Xiaomi; TIFF...) thì nhờ máy chủ đổi sang JPG trước.
async function openImage(blob) {
  const source = URL.createObjectURL(blob);
  try {
    const image = new Image();
    image.src = source;
    await image.decode();
    return image;
  } finally {
    URL.revokeObjectURL(source);
  }
}

async function convert(file) {
  const res = await fetch('/api/images/convert', { method: 'POST', headers: { 'Content-Type': 'application/octet-stream' }, body: file });
  if (!res.ok) throw new Error();
  return res.blob();
}

async function shrink(file) {
  let image;
  try {
    image = await openImage(file);
  } catch {
    try {
      image = await openImage(await convert(file));
    } catch {
      throw new Error(`Không đọc được “${file.name}”. Nếu đây là ảnh, bạn mở ảnh lên, chụp màn hình rồi chọn ảnh chụp màn hình đó.`);
    }
  }
  const scale = Math.min(1, MAX_SIDE / Math.max(image.naturalWidth, image.naturalHeight));
  const canvas = el('canvas', {
    width: Math.round(image.naturalWidth * scale),
    height: Math.round(image.naturalHeight * scale),
  });
  const context = canvas.getContext('2d');
  context.fillStyle = '#fff';
  context.fillRect(0, 0, canvas.width, canvas.height);
  context.drawImage(image, 0, 0, canvas.width, canvas.height);
  const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/jpeg', 0.85));
  return { blob, preview: URL.createObjectURL(blob) };
}

function pickHint() {
  const agent = navigator.userAgent;
  if (/Zalo|FBAN|FBAV/i.test(agent)) return 'Bạn đang mở trong Zalo hoặc Facebook nên có thể chỉ chọn được 1 ảnh. Hãy mở trang này bằng Chrome hoặc Safari.';
  if (/Android/i.test(agent)) return 'Nhấn giữ ảnh đầu tiên, rồi chạm thêm các ảnh khác.';
  if (/iPhone|iPad/i.test(agent)) return 'Chạm lần lượt vào từng ảnh, rồi bấm Thêm (hoặc Xong).';
  const key = /Mac/i.test(agent) ? 'Command (⌘)' : 'Ctrl';
  return `Giữ phím ${key} rồi bấm vào từng ảnh, hoặc kéo nhiều ảnh thả vào đây.`;
}

$('pick-hint').textContent = pickHint();

// Nút chính mở thư viện ảnh của máy. Ảnh Zalo tải về dạng tệp gốc (ảnh lớn) nằm trong thư mục tệp
// (Zalo, Tải về), thư viện ảnh không hiện, nên có thêm nút mở trình chọn tệp, không giới hạn loại tệp.
for (const id of ['files', 'files-any']) {
  $(id).addEventListener('change', () => {
    const files = [...$(id).files];
    $(id).value = '';
    addPhotos(files);
  });
}

const IMAGE_FILE = /\.(jpe?g|jfif|png|webp|gif|bmp|heic|heif|avif|tiff?)$/i;
const isImage = (file) => file.type.startsWith('image/') || IMAGE_FILE.test(file.name);

// Kéo thả nhiều ảnh trên máy tính
$('editor').addEventListener('dragover', (event) => {
  event.preventDefault();
  $('drop').classList.add('over');
});
$('editor').addEventListener('dragleave', (event) => {
  if (!$('editor').contains(event.relatedTarget)) $('drop').classList.remove('over');
});
$('editor').addEventListener('drop', (event) => {
  event.preventDefault();
  $('drop').classList.remove('over');
  if (!$('save').disabled) addPhotos([...event.dataTransfer.files]);
});

async function addPhotos(files) {
  $('editor-error').textContent = '';
  $('save').disabled = true;
  for (const file of files) {
    if (photos.length >= MAX_IMAGES) {
      $('editor-error').textContent = `Mỗi máy tối đa ${MAX_IMAGES} ảnh, các ảnh còn lại không được thêm.`;
      break;
    }
    if (!isImage(file)) {
      $('editor-error').textContent = `“${file.name}” không phải ảnh nên không được thêm.`;
      continue;
    }
    try {
      const photo = await shrink(file);
      photos.push(photo);
      renderPhotos();
      photo.checking = checkPrivate(photo);
    } catch (error) {
      $('editor-error').textContent = error.message;
    }
  }
  $('save').disabled = false;
}

// Tự thêm dấu chấm ngăn cách hàng nghìn khi gõ giá
$('price').addEventListener('input', () => {
  const digits = $('price').value.replace(/\D/g, '');
  $('price').value = digits ? Number(digits).toLocaleString('vi-VN') : '';
});

$('editor').addEventListener('submit', async (event) => {
  event.preventDefault();
  $('editor-error').textContent = '';
  if ($('post').value.trim() && $('post').value.trim() !== sorted) {
    await organize();
    $('editor-error').textContent = 'Bài bạn dán vừa được chia vào các ô. Bạn xem lại rồi bấm Lưu lần nữa.';
    return;
  }
  $('save').disabled = true;
  $('save').textContent = 'Đang xem ảnh...';
  await Promise.all(photos.map((photo) => photo.checking));
  const exposed = photos.filter((photo) => photo.shows?.length && !photo.kept);
  if (exposed.length) {
    exposed.forEach((photo) => { photo.kept = true; });
    $('editor-error').textContent = `Ảnh ${exposed.map((photo) => photos.indexOf(photo) + 1).join(', ')} đang lộ ${[...new Set(exposed.flatMap((photo) => photo.shows))].join(', ')}. Bạn bấm "Bỏ ảnh" ở ảnh đó. Muốn giữ thì bấm Lưu lần nữa.`;
    $('save').disabled = false;
    $('save').textContent = 'Lưu';
    return;
  }
  $('save').textContent = 'Đang lưu...';
  try {
    for (const [i, photo] of photos.entries()) {
      $('save').textContent = `Đang tải ảnh ${i + 1}/${photos.length}...`;
      if (!photo.url) photo.url = (await api('POST', '/images', photo.blob)).url;
    }
    $('save').textContent = 'Đang lưu...';
    const digits = $('price').value.replace(/\D/g, '');
    const product = {
      ...Object.fromEntries(TEXTS.map((field) => [field, $(field).value])),
      ...Object.fromEntries(NUMBERS.map((field) => [field, $(field).value === '' ? null : Number($(field).value)])),
      price: digits ? Number(digits) : null,
      images: photos.map((photo) => photo.url),
      sold: $('sold').checked,
    };
    const { id } = await (editing ? api('PATCH', `/products/${editing.id}`, product) : api('POST', '/products', product));
    await loadList();
    const saved = products.find((p) => p.id === id);
    if (saved) $('saved').replaceChildren(`Đã lưu ${saved.name}. `, el('a', { href: saved.path, target: '_blank', textContent: 'Xem trang của máy' }), ' ', ...fanpageButton(saved));
  } catch (error) {
    $('editor-error').textContent = error.status === 401
      ? 'Phiên đăng nhập đã hết hạn. Hãy mở trang này ở tab khác để đăng nhập lại, rồi quay lại bấm Lưu.'
      : error.message;
  } finally {
    $('save').disabled = false;
    $('save').textContent = 'Lưu';
  }
});

$('add').addEventListener('click', () => openEditor(null));
$('cancel').addEventListener('click', () => show('list-view'));

// Chạm nhanh để thêm/gỡ dòng gợi ý vào ô Tình trạng máy và Nhận máy
document.querySelectorAll('.quick-chips').forEach((group) => {
  const field = $(group.dataset.target);
  if (!field) return;
  const sync = () => {
    const lines = field.value.split('\n').map((s) => s.trim().toLowerCase());
    group.querySelectorAll('button').forEach((btn) => {
      const text = btn.textContent.replace(/^\+\s*/, '').trim();
      btn.setAttribute('aria-pressed', String(lines.includes(text.toLowerCase())));
    });
  };
  group.addEventListener('click', (event) => {
    const btn = event.target.closest('button');
    if (!btn) return;
    const text = btn.textContent.replace(/^\+\s*/, '').trim();
    const lines = field.value.split('\n').map((s) => s.trim()).filter(Boolean);
    const idx = lines.findIndex((s) => s.toLowerCase() === text.toLowerCase());
    if (idx >= 0) lines.splice(idx, 1);
    else lines.push(text);
    field.value = lines.join('\n');
    sync();
  });
  field.addEventListener('input', sync);
  $('editor').addEventListener('reset', () => setTimeout(sync));
  $('organize').addEventListener('click', () => setTimeout(sync, 100));
});

/* ---------- Meta Pixel (chạy quảng cáo Facebook) ---------- */

function paintPixel(id) {
  const badge = $('pixel-badge');
  $('pixel-id').value = id || '';
  badge.textContent = id ? `Đang bật · ${id}` : 'Chưa bật';
  badge.classList.toggle('is-on', Boolean(id));
}

async function loadPixel() {
  try {
    const { id } = await api('GET', '/pixel');
    $('pixel-error').textContent = '';
    paintPixel(id);
  } catch (error) {
    $('pixel-error').textContent = `Chưa kiểm tra được Meta Pixel. ${error.message}`;
  }
}

$('pixel-form').addEventListener('submit', async (event) => {
  event.preventDefault();
  const button = $('pixel-save');
  button.disabled = true;
  $('pixel-error').textContent = '';
  $('pixel-status').textContent = '';
  try {
    const { id } = await api('PUT', '/pixel', { id: $('pixel-id').value.trim() });
    paintPixel(id);
    $('pixel-status').textContent = id
      ? `Đã bật Meta Pixel (${id}) trên toàn bộ website! Facebook sẽ bắt đầu ghi nhận tệp khách từ bây giờ.`
      : 'Đã tắt Meta Pixel trên website.';
  } catch (error) {
    if (error.status === 401) return show('login');
    $('pixel-error').textContent = error.message;
  } finally {
    button.disabled = false;
  }
});

loadList();
