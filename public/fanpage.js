// Màn hình "Đăng lên fanpage" trong trang quản lý: soạn bài (bán máy hoặc chia sẻ kiến thức),
// canh ảnh gắn logo, xem thử, đăng ngay hoặc hẹn lịch 07:00 sáng mỗi ngày qua Facebook Pages API.
// Dùng chung các hàm $, el, api, show, renderList với quan-ly.js.
import { STYLE_NAMES, randomStyle, writePost } from '/bai-dang.js';

const MAX_PHOTOS = 4;
const view = $('fanpage');

let kind = 'product'; // 'product' | 'article'
let product = null;
let article = null;
let articles = [];
let photos = []; // [{ image, zoom, shift, canvas }]
let chosen = []; // các ảnh sẽ đăng, theo thứ tự
let focused = null; // ảnh đang canh
let connected = false;
let fbMode = 'now'; // 'now' | 'schedule'
let currentStyle = -1;
let lastAiStyle = '';

const logo = loadImage('/images/logo.png');

async function loadImage(url) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
}

/* ---------- Ngày giờ hẹn lịch (mặc định 07:00 sáng mỗi ngày) ---------- */

const pad = (n) => String(n).padStart(2, '0');
const toLocalInput = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
const localDayKey = (iso) => {
  const d = new Date(iso);
  return Number.isFinite(d.getTime()) ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : '';
};
const formatDay = (time) => new Date(time).toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric', year: 'numeric' });
const formatShort = (time) => {
  const d = new Date(time);
  return `${pad(d.getHours())}:${pad(d.getMinutes())} ngày ${d.getDate()}/${d.getMonth() + 1}`;
};

// Tự tìm 07:00 sáng gần nhất (từ ngày mai) chưa có bài nào hẹn lịch
function nextSevenAm() {
  const used = new Set(articles.map((a) => a.posted?.scheduled && localDayKey(a.posted.scheduled)).filter(Boolean));
  const d = new Date();
  d.setHours(7, 0, 0, 0);
  d.setDate(d.getDate() + 1);
  for (let i = 0; i < 30; i += 1) {
    const key = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
    if (!used.has(key)) break;
    d.setDate(d.getDate() + 1);
  }
  return toLocalInput(d);
}

/* ---------- Ảnh ---------- */

// Giống cách Facebook xếp ảnh. Ảnh đầu chụp ngang: một ảnh ngang lớn ở trên, các ảnh vuông ở dưới.
// Ảnh đầu vuông hoặc đứng: mọi ảnh đều vuông để không mất đầu và đuôi máy, 4 ảnh xếp 2 hàng 2 cột.
const isWide = (index) => index === 0 && chosen.length !== 2 && chosen[0].image.naturalWidth / chosen[0].image.naturalHeight >= 1.25;

function cropOf({ image }, wide) {
  const ratio = wide ? 1.5 : 1;
  const { naturalWidth: w, naturalHeight: h } = image;
  return w / h > ratio ? { w: h * ratio, h, free: w - h * ratio, axis: 'x' } : { w, h: w / ratio, free: h - w / ratio, axis: 'y' };
}

// Nền mờ lấy từ chính tấm ảnh: thu thật nhỏ rồi phóng dần lên. Không dùng context.filter vì iPhone chưa hỗ trợ.
function drawBackdrop(context, image, crop) {
  const { width, height } = context.canvas;
  let from = document.createElement('canvas');
  from.width = 12;
  from.height = Math.round((12 * height) / width);
  from.getContext('2d').drawImage(image, crop.axis === 'x' ? crop.free / 2 : 0, crop.axis === 'y' ? crop.free / 2 : 0, crop.w, crop.h, 0, 0, from.width, from.height);
  while (from.width * 2 < width) {
    const to = document.createElement('canvas');
    to.width = from.width * 2;
    to.height = from.height * 2;
    to.getContext('2d').drawImage(from, 0, 0, to.width, to.height);
    from = to;
  }
  context.drawImage(from, 0, 0, width, height);
}

async function draw(photo, index) {
  const wide = isWide(index);
  const { canvas, image, zoom, shift } = photo;
  const mark = await logo;
  canvas.width = wide ? 1620 : 1080;
  canvas.height = 1080;
  const context = canvas.getContext('2d');
  const crop = cropOf(photo, wide);
  if (zoom) {
    const start = (crop.free * shift) / 100;
    context.drawImage(image, crop.axis === 'x' ? start : 0, crop.axis === 'y' ? start : 0, crop.w, crop.h, 0, 0, canvas.width, canvas.height);
  } else {
    // Mặc định giữ trọn ảnh để không bao giờ mất một phần máy hoặc chủ thể
    drawBackdrop(context, image, crop);
    const scale = Math.min(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
    const [w, h] = [image.naturalWidth * scale, image.naturalHeight * scale];
    context.drawImage(image, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
  }

  if ($('fb-logo')?.checked !== false) {
    // Logo trong khung trắng ở góc dưới bên phải
    const width = 300;
    const height = (width * mark.naturalHeight) / mark.naturalWidth;
    const box = { w: width + 48, h: height + 36 };
    const x = canvas.width - box.w - 40;
    const y = canvas.height - box.h - 40;
    context.save();
    context.shadowColor = 'rgba(0, 0, 0, 0.27)';
    context.shadowBlur = 22;
    context.shadowOffsetY = 6;
    context.fillStyle = 'rgba(255, 255, 255, 0.94)';
    context.beginPath();
    context.roundRect(x, y, box.w, box.h, 18);
    context.fill();
    context.restore();
    context.drawImage(mark, x + 24, y + 18, width, height);
  }
}

function renderPhotos() {
  if (!chosen.includes(focused)) focused = chosen[0] ?? null;
  $('fb-preview').dataset.count = chosen.length;
  $('fb-preview').classList.toggle('pairs', chosen.length === 2 || (chosen.length === 4 && !isWide(0)));
  $('fb-preview').replaceChildren(...chosen.map((photo, i) => {
    draw(photo, i);
    const button = el('button', { type: 'button', onclick: () => { focused = photo; renderPhotos(); } }, photo.canvas);
    button.setAttribute('aria-label', `Canh ảnh ${i + 1}`);
    button.setAttribute('aria-pressed', String(photo === focused && chosen.length > 1));
    return button;
  }));

  const index = chosen.indexOf(focused);
  $('fb-crop').hidden = !focused || cropOf(focused, isWide(index)).free < 2;
  $('fb-zoom').textContent = focused?.zoom ? `Giữ trọn ảnh ${index + 1}` : `Cắt sát ảnh ${index + 1}`;
  $('fb-shift').hidden = !focused?.zoom;
  $('fb-shift').setAttribute('aria-label', `Canh ảnh ${index + 1}`);
  if (focused) $('fb-shift').value = focused.shift;

  $('fb-choices').hidden = photos.length < 2;
  $('fb-thumbs').replaceChildren(...photos.map((photo, i) => {
    const order = chosen.indexOf(photo);
    const button = el('button', { type: 'button', onclick: () => toggle(photo) }, el('img', { src: photo.image.src, alt: '' }), order < 0 ? '' : el('b', { textContent: order + 1 }));
    button.setAttribute('aria-label', `Ảnh ${i + 1}`);
    button.setAttribute('aria-pressed', String(order >= 0));
    return button;
  }));
}

function toggle(photo) {
  setError('');
  if (chosen.includes(photo)) chosen = chosen.filter((other) => other !== photo);
  else if (chosen.length < MAX_PHOTOS) chosen.push(photo);
  else return setError(`Tối đa ${MAX_PHOTOS} ảnh. Bạn chạm vào một ảnh đã chọn để bỏ ra trước.`);
  renderPhotos();
}

$('fb-zoom').addEventListener('click', () => {
  focused.zoom = !focused.zoom;
  renderPhotos();
});

$('fb-shift').addEventListener('input', () => {
  focused.shift = Number($('fb-shift').value);
  draw(focused, chosen.indexOf(focused));
});

$('fb-logo').addEventListener('change', () => {
  chosen.forEach((photo, i) => draw(photo, i));
});

async function exportPhotos() {
  await Promise.all(chosen.map(draw));
  return Promise.all(chosen.map((photo) => new Promise((resolve) => { photo.canvas.toBlob(resolve, 'image/jpeg', 0.9); })));
}

/* ---------- Chế độ đăng ngay / hẹn lịch ---------- */

function setMode(mode) {
  fbMode = mode;
  document.querySelectorAll('[data-fb-mode]').forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.fbMode === mode)));
  $('fb-schedule-pick').hidden = mode !== 'schedule';
  if (mode === 'schedule' && !$('fb-schedule').value) $('fb-schedule').value = nextSevenAm();
  renderState();
}

document.querySelectorAll('[data-fb-mode]').forEach((button) => {
  button.addEventListener('click', () => setMode(button.dataset.fbMode));
});

$('fb-schedule').addEventListener('change', renderState);
$('fb-next-day').addEventListener('click', () => {
  const base = $('fb-schedule').value ? new Date($('fb-schedule').value) : new Date();
  base.setDate(base.getDate() + 1);
  base.setHours(7, 0, 0, 0);
  $('fb-schedule').value = toLocalInput(base);
  renderState();
});

/* ---------- Màn hình ---------- */

const setError = (text) => { $('fb-error').textContent = text; };
const link = (href, text) => el('a', { href, textContent: text, target: '_blank', rel: 'noopener' });
const currentItem = () => (kind === 'article' ? article : product);
const nextUnpostedArticle = () => articles.find((a) => !a.posted && a !== article);

function renderState() {
  const item = currentItem();
  if (!item) return;
  const { posted } = item;
  const scheduled = fbMode === 'schedule';
  const scheduleVal = $('fb-schedule').value;
  const sendLabel = !connected
    ? 'Nối Facebook'
    : scheduled
      ? (scheduleVal ? `Hẹn lịch ${formatShort(scheduleVal)}` : 'Hẹn lịch đăng')
      : posted ? 'Đăng lại' : 'Đăng công khai';
  $('fb-send').textContent = sendLabel;
  $('fb-hint').textContent = scheduled
    ? 'Facebook tự đăng công khai đúng giờ đã hẹn.'
    : 'Bài hiện ra ngay cho mọi người.';
  $('fb-mark').hidden = Boolean(posted);
  $('fb-mark').textContent = kind === 'article' ? 'Bài này đã đăng rồi' : 'Máy này đã đăng rồi';
  $('fb-next-article').hidden = !(kind === 'article' && posted && nextUnpostedArticle());

  const doneNodes = [];
  if (posted) {
    if (posted.scheduled && new Date(posted.scheduled).getTime() > Date.now()) {
      doneNodes.push(el('p', {}, `Đã hẹn đăng lúc ${formatShort(posted.scheduled)}. `, link('https://business.facebook.com/latest/posts/scheduled_posts', 'Xem trong Meta Business Suite')));
    } else {
      doneNodes.push(el('p', {}, `Đã đăng fanpage ngày ${formatDay(posted.at)}. `, posted.url ? link(posted.url, 'Xem bài') : ''));
      if (posted.url) doneNodes.push(el('p', {}, link(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(posted.url)}`, 'Chia sẻ về trang cá nhân')));
    }
  }
  $('fb-done').replaceChildren(...doneNodes);
}

async function openComposer({ targetKind, item, title, text, imageUrls, defaultSchedule, lackText = '' }) {
  kind = targetKind;
  product = targetKind === 'product' ? item : null;
  article = targetKind === 'article' ? item : null;
  photos = [];
  chosen = [];
  setError('');
  $('fb-connect').hidden = true;
  $('fb-name').textContent = title;
  $('fb-text').value = text;
  $('fb-lack').textContent = lackText;
  if ($('fb-writer')) $('fb-writer').hidden = targetKind !== 'product';
  $('fb-logo').checked = true;
  $('fb-schedule').value = defaultSchedule ? nextSevenAm() : '';
  setMode(defaultSchedule ? 'schedule' : 'now');
  renderPhotos();
  renderState();
  show('fanpage');
  $('fb-send').disabled = true;
  try {
    const [status, ...images] = await Promise.all([api('GET', '/fanpage'), ...imageUrls.map(loadImage)]);
    if (currentItem() !== item) return;
    connected = status.connected;
    photos = images.map((image) => ({ image, zoom: targetKind === 'article', shift: 50, canvas: document.createElement('canvas') }));
    chosen = photos.slice(0, MAX_PHOTOS);
    renderPhotos();
    renderState();
  } catch (error) {
    if (error.status === 401) return show('login');
    setError(error.message || 'Chưa mở được ảnh, bạn thử lại nhé.');
  } finally {
    $('fb-send').disabled = false;
  }
}

window.openFanpage = (item) => {
  const lack = lackNote(item)[0]?.textContent;
  currentStyle = randomStyle(currentStyle);
  lastAiStyle = '';
  if ($('fb-style-note')) $('fb-style-note').textContent = `Kiểu đang chọn: ${STYLE_NAMES[currentStyle]}`;
  return openComposer({
    targetKind: 'product',
    item,
    title: [item.name, item.storage, item.color].filter(Boolean).join(' '),
    text: writePost(item, location.origin + item.path, { style: currentStyle }),
    imageUrls: item.images,
    defaultSchedule: false,
    lackText: lack ? `${lack}. Bạn bổ sung ở mục Sửa thì bài sẽ đủ thông tin hơn.` : '',
  });
};

$('fb-shuffle')?.addEventListener('click', () => {
  if (!product) return;
  currentStyle = randomStyle(currentStyle);
  $('fb-text').value = writePost(product, location.origin + product.path, { style: currentStyle });
  $('fb-style-note').textContent = `Kiểu đang chọn: ${STYLE_NAMES[currentStyle]}`;
  setError('');
});

$('fb-ai-draft')?.addEventListener('click', async () => {
  if (!product) return;
  const btn = $('fb-ai-draft');
  const shuffle = $('fb-shuffle');
  const note = $('fb-style-note');
  btn.disabled = shuffle.disabled = true;
  btn.textContent = '✨ Đang viết bài mới...';
  note.textContent = 'AI đang soạn giọng văn tự nhiên từ đúng thông số máy...';
  setError('');
  try {
    const res = await api('POST', `/products/${product.id}/fanpage/draft`, { prevStyle: lastAiStyle });
    if (product && res.text) {
      $('fb-text').value = res.text;
      lastAiStyle = res.style || '';
      note.textContent = `AI vừa viết mới · ${res.styleLabel || 'Tự do'}`;
    }
  } catch (error) {
    if (error.status === 401) return show('login');
    setError(error.message);
    note.textContent = '';
  } finally {
    btn.disabled = shuffle.disabled = false;
    btn.textContent = '✨ AI viết bài mới';
  }
});

function openArticle(item) {
  return openComposer({
    targetKind: 'article',
    item,
    title: item.title,
    text: item.postText,
    imageUrls: item.image ? [item.image] : [],
    defaultSchedule: !item.posted,
  });
}

$('fb-next-article').addEventListener('click', () => {
  const next = nextUnpostedArticle();
  if (next) openArticle(next);
});

/* ---------- Danh sách bài Chia sẻ kiến thức trong trang quản lý ---------- */

function articleStatus(posted) {
  if (!posted) return el('span', { className: 'art-badge is-new', textContent: 'Chưa đăng' });
  if (posted.scheduled && new Date(posted.scheduled).getTime() > Date.now()) {
    return el('span', { className: 'art-badge is-scheduled', textContent: `Đã hẹn ${formatShort(posted.scheduled)}` });
  }
  return el('span', { className: 'art-badge is-done', textContent: `Đã đăng ${formatDay(posted.at)}` });
}

function renderArticles() {
  const list = $('articles-list');
  if (!list) return;
  list.replaceChildren(...articles.map((item) => {
    const actions = el('div', { className: 'art-actions' },
      el('button', {
        type: 'button',
        className: item.posted ? 'link' : 'btn btn-soft',
        textContent: item.posted ? 'Xem / hẹn lại' : 'Hẹn lịch 07:00',
        onclick: () => openArticle(item),
      }),
    );
    if (!item.posted) {
      actions.append(el('button', {
        type: 'button',
        className: 'link',
        textContent: 'Đã đăng',
        onclick: async () => {
          try {
            item.posted = await api('POST', `/articles/${item.slug}/fanpage/done`);
            renderArticles();
          } catch (error) {
            $('articles-error').textContent = error.message;
          }
        },
      }));
    }
    return el('li', {},
      el('img', { src: item.image, alt: '', loading: 'lazy' }),
      el('div', { className: 'art-info' },
        el('strong', {}, el('a', { href: item.path, target: '_blank', rel: 'noopener', textContent: item.title })),
        articleStatus(item.posted),
      ),
      actions,
    );
  }));
}

let loadingArticles = false;
async function loadArticles() {
  if (loadingArticles) return;
  loadingArticles = true;
  try {
    articles = await api('GET', '/articles');
    $('articles-error').textContent = '';
    renderArticles();
  } catch (error) {
    if (error.status !== 401 && $('articles-error')) $('articles-error').textContent = `Chưa tải được bài kiến thức. ${error.message}`;
  } finally {
    loadingArticles = false;
  }
}

window.articlesFanpage = { load: loadArticles };
// fanpage.js chạy dạng module (sau quan-ly.js): nếu trang danh sách đã hiện sẵn thì tải bài viết ngay
if (!$('list-view').hidden) loadArticles();

/* ---------- Đổi hàng loạt link cũ workers.dev sang happyphonehamtan.com trên fanpage ---------- */

$('fb-migrate-btn')?.addEventListener('click', async () => {
  const btn = $('fb-migrate-btn');
  const err = $('fb-migrate-error');
  const out = $('fb-migrate-result');
  err.textContent = '';
  out.replaceChildren();
  btn.disabled = true;
  btn.textContent = 'Đang quét & đổi link...';
  try {
    const res = await api('POST', '/fanpage/migrate-links');
    if (!res.total) {
      out.append(el('p', { className: 'saved', textContent: 'Tất cả bài trên fanpage đều đã sạch link cũ rồi!' }));
      return;
    }
    if (res.updated.length) {
      out.append(
        el('p', { className: 'saved', textContent: `Đã tự động đổi xong ${res.updated.length}/${res.total} bài sang happyphonehamtan.com:` }),
        el('ul', { className: 'migrate-list' }, ...res.updated.map((p) =>
          el('li', {}, el('span', { textContent: `${p.isScheduled ? '[Hẹn lịch] ' : ''}${p.title}` }), link(p.url, 'Xem bài')))),
      );
    }
    if (res.manual.length) {
      out.append(
        el('p', { className: 'hint', textContent: `${res.manual.length} bài đăng tay trực tiếp trên Facebook không cho sửa qua API — bạn bấm "Chép chữ mới" rồi "Mở bài" dán lại nhé:` }),
        el('ul', { className: 'migrate-list is-manual' }, ...res.manual.map((p) => {
          const copyBtn = el('button', {
            type: 'button',
            className: 'link',
            textContent: 'Chép chữ mới',
            onclick: async () => {
              await navigator.clipboard.writeText(p.newMessage).catch(() => {});
              say(copyBtn, 'Đã chép');
            },
          });
          return el('li', {},
            el('span', { textContent: `${p.isScheduled ? '[Hẹn lịch] ' : ''}${p.title}` }),
            el('span', { className: 'migrate-acts' }, copyBtn, link(p.url, 'Mở bài')),
          );
        })),
      );
    }
  } catch (error) {
    err.textContent = error.status === 401 ? 'Phiên đăng nhập đã hết hạn, bạn đăng nhập lại nhé.' : error.message;
  } finally {
    btn.disabled = false;
    btn.textContent = 'Quét & đổi link cũ';
  }
});

/* ---------- Đăng / Hẹn lịch ---------- */

let sure = false; // đăng lại thì hỏi thêm một lần

async function send() {
  if (!connected) {
    $('fb-connect').hidden = false;
    $('fb-connect').scrollIntoView({ block: 'start' });
    return;
  }
  if (!chosen.length) return setError('Bạn chọn ít nhất 1 ảnh nhé.');
  let scheduleAt = null;
  if (fbMode === 'schedule') {
    const val = $('fb-schedule').value;
    if (!val) return setError('Bạn chọn ngày giờ hẹn đăng nhé.');
    const ms = new Date(val).getTime();
    if (!Number.isFinite(ms) || ms < Date.now() + 15 * 60 * 1000) {
      return setError('Facebook yêu cầu giờ hẹn cách hiện tại ít nhất 15 phút.');
    }
    scheduleAt = new Date(ms).toISOString();
  }

  const item = currentItem();
  if (item.posted && !sure) {
    sure = true;
    $('fb-send').textContent = fbMode === 'schedule' ? 'Hẹn thêm bài nữa?' : 'Đăng thêm bài nữa?';
    setTimeout(() => { sure = false; if (!$('fb-send').disabled) renderState(); }, 4000);
    return;
  }
  setError('');
  view.classList.add('busy');
  $('fb-send').disabled = true;
  try {
    const ids = [];
    for (const [i, blob] of (await exportPhotos()).entries()) {
      $('fb-send').textContent = `Đang gửi ảnh ${i + 1}/${chosen.length}...`;
      ids.push((await api('POST', '/fanpage/photos', blob)).id);
    }
    $('fb-send').textContent = scheduleAt ? 'Đang hẹn lịch...' : 'Đang đăng...';
    const endpoint = kind === 'article' ? `/articles/${item.slug}/fanpage` : `/products/${item.id}/fanpage`;
    const post = await api('POST', endpoint, { message: $('fb-text').value, photos: ids, again: Boolean(item.posted), scheduleAt });
    item.posted = post;
    if (kind === 'article') renderArticles();
    else renderList();
    const lack = [!post.checkin && 'vị trí Hàm Tân', !post.feeling && 'cảm xúc hạnh phúc'].filter(Boolean).join(' và ');
    if (lack) setError(`Bài đã ${scheduleAt ? 'lên lịch' : 'đăng'} nhưng Facebook không nhận ${lack}.`);
    window.scrollTo(0, 0);
  } catch (error) {
    setError(error.status === 401 ? 'Phiên đăng nhập đã hết hạn. Bạn đăng nhập lại rồi thử lại nhé.' : error.message);
    connected = (await api('GET', '/fanpage').catch(() => ({ connected }))).connected;
  } finally {
    sure = false;
    view.classList.remove('busy');
    $('fb-send').disabled = false;
    renderState();
  }
}

$('fb-send').addEventListener('click', send);
$('fb-back').addEventListener('click', () => show('list-view'));

$('fb-mark').addEventListener('click', async () => {
  const item = currentItem();
  try {
    const endpoint = kind === 'article' ? `/articles/${item.slug}/fanpage/done` : `/products/${item.id}/fanpage/done`;
    item.posted = await api('POST', endpoint);
    if (kind === 'article') renderArticles();
    else renderList();
    renderState();
  } catch (error) {
    setError(error.message);
  }
});

/* ---------- Đăng ở nơi khác: nhóm, Zalo ---------- */

function say(button, text) {
  const old = button.dataset.label ??= button.textContent;
  button.textContent = text;
  setTimeout(() => { button.textContent = old; }, 2000);
}

$('fb-copy').addEventListener('click', async () => {
  try {
    await navigator.clipboard.writeText($('fb-text').value);
    say($('fb-copy'), 'Đã chép');
  } catch {
    $('fb-text').select();
    setError('Bạn bấm giữ vào ô nội dung rồi chọn Sao chép nhé.');
  }
});

// Điện thoại thì mở bảng chia sẻ để lưu ảnh hoặc gửi thẳng sang Zalo, Facebook. Máy tính thì tải ảnh về.
$('fb-save').addEventListener('click', async () => {
  const files = (await exportPhotos()).map((blob, i) => new File([blob], `happyphone-${i + 1}.jpg`, { type: 'image/jpeg' }));
  if (!files.length) return setError('Bạn chọn ít nhất 1 ảnh nhé.');
  if (/Android|iPhone|iPad/i.test(navigator.userAgent) && navigator.canShare?.({ files })) {
    return navigator.share({ files }).catch((error) => { if (error.name !== 'AbortError') setError('Chưa mở được bảng chia sẻ, bạn thử lại nhé.'); });
  }
  for (const file of files) {
    const url = URL.createObjectURL(file);
    el('a', { href: url, download: file.name }).click();
    setTimeout(() => URL.revokeObjectURL(url), 10_000);
  }
  say($('fb-save'), 'Đã tải về');
});

/* ---------- Nối với Facebook ---------- */

$('fb-connect').addEventListener('submit', async (event) => {
  event.preventDefault();
  const message = $('fb-connect').querySelector('.error');
  const button = $('fb-connect').querySelector('button');
  message.textContent = '';
  button.disabled = true;
  try {
    ({ connected } = await api('POST', '/fanpage', { token: $('fb-token').value }));
    $('fb-connect').reset();
    $('fb-connect').hidden = true;
    renderState();
  } catch (error) {
    message.textContent = error.message;
  } finally {
    button.disabled = false;
  }
});
