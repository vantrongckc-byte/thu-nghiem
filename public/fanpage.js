// Màn hình "Đăng lên fanpage" trong trang quản lý: soạn bài, cắt ảnh, gắn logo, xem thử rồi đăng.
// Dùng chung các hàm $, el, api, show, renderList với quan-ly.js.
import { writePost } from '/bai-dang.js';

const MAX_PHOTOS = 4;
const view = $('fanpage');

let product = null;
let photos = []; // [{ image, zoom, shift, canvas }] mọi ảnh của máy. `zoom`: cắt sát thay vì giữ trọn ảnh, `shift`: phần được giữ lại khi cắt, từ 0 đến 100
let chosen = []; // các ảnh sẽ đăng, theo thứ tự
let focused = null; // ảnh đang canh
let connected = false;

const logo = loadImage('/images/logo.png');

async function loadImage(url) {
  const image = new Image();
  image.src = url;
  await image.decode();
  return image;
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
  from.height = Math.round(12 * height / width);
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
    const start = crop.free * shift / 100;
    context.drawImage(image, crop.axis === 'x' ? start : 0, crop.axis === 'y' ? start : 0, crop.w, crop.h, 0, 0, canvas.width, canvas.height);
  } else {
    // Mặc định giữ trọn ảnh để không bao giờ mất một phần máy
    drawBackdrop(context, image, crop);
    const scale = Math.min(canvas.width / image.naturalWidth, canvas.height / image.naturalHeight);
    const [w, h] = [image.naturalWidth * scale, image.naturalHeight * scale];
    context.drawImage(image, (canvas.width - w) / 2, (canvas.height - h) / 2, w, h);
  }

  // Logo trong khung trắng ở góc dưới bên phải
  const width = 300;
  const height = width * mark.naturalHeight / mark.naturalWidth;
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

async function exportPhotos() {
  await Promise.all(chosen.map(draw));
  return Promise.all(chosen.map((photo) => new Promise((resolve) => { photo.canvas.toBlob(resolve, 'image/jpeg', 0.9); })));
}

/* ---------- Màn hình ---------- */

const setError = (text) => { $('fb-error').textContent = text; };
const day = (time) => new Date(time).toLocaleDateString('vi-VN', { day: 'numeric', month: 'numeric', year: 'numeric' });
const link = (href, text) => el('a', { href, textContent: text, target: '_blank', rel: 'noopener' });

function renderState() {
  const { posted } = product;
  $('fb-send').textContent = !connected ? 'Nối Facebook' : posted ? 'Đăng lại' : 'Đăng công khai';
  $('fb-mark').hidden = Boolean(posted);
  $('fb-done').replaceChildren(...(posted ? [
    el('p', {}, `Đã đăng fanpage ngày ${day(posted.at)}. `, posted.url ? link(posted.url, 'Xem bài') : ''),
    ...(posted.url ? [el('p', {}, link(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(posted.url)}`, 'Chia sẻ về trang cá nhân'))] : []),
  ] : []));
}

async function open(item) {
  product = item;
  photos = [];
  chosen = [];
  setError('');
  $('fb-connect').hidden = true;
  $('fb-name').textContent = [product.name, product.storage, product.color].filter(Boolean).join(' ');
  $('fb-text').value = writePost(product, location.origin + product.path);
  const lack = lackNote(product)[0]?.textContent;
  $('fb-lack').textContent = lack ? `${lack}. Bạn bổ sung ở mục Sửa thì bài sẽ đủ thông tin hơn.` : '';
  renderPhotos();
  renderState();
  show('fanpage');
  $('fb-send').disabled = true;
  try {
    const [status, ...images] = await Promise.all([api('GET', '/fanpage'), ...item.images.map(loadImage)]);
    if (product !== item) return;
    connected = status.connected;
    photos = images.map((image) => ({ image, zoom: false, shift: 50, canvas: document.createElement('canvas') }));
    chosen = photos.slice(0, MAX_PHOTOS);
    renderPhotos();
    renderState();
  } catch (error) {
    if (error.status === 401) return show('login');
    setError(error.message || 'Chưa mở được ảnh của máy, bạn thử lại nhé.');
  } finally {
    $('fb-send').disabled = false;
  }
}
window.openFanpage = open;

/* ---------- Đăng ---------- */

let sure = false; // đăng lại thì hỏi thêm một lần

async function send() {
  if (!connected) {
    $('fb-connect').hidden = false;
    $('fb-connect').scrollIntoView({ block: 'start' });
    return;
  }
  if (!chosen.length) return setError('Bạn chọn ít nhất 1 ảnh nhé.');
  if (product.posted && !sure) {
    sure = true;
    $('fb-send').textContent = 'Đăng thêm bài nữa?';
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
    $('fb-send').textContent = 'Đang đăng...';
    const post = await api('POST', `/products/${product.id}/fanpage`, { message: $('fb-text').value, photos: ids, again: Boolean(product.posted) });
    product.posted = post;
    renderList();
    const lack = [!post.checkin && 'vị trí Hàm Tân', !post.feeling && 'cảm xúc hạnh phúc'].filter(Boolean).join(' và ');
    if (lack) setError(`Bài đã lên nhưng Facebook không nhận ${lack}. Bạn thêm trên Facebook nhé.`);
    window.scrollTo(0, 0);
  } catch (error) {
    setError(error.status === 401 ? 'Phiên đăng nhập đã hết hạn. Bạn đăng nhập lại rồi đăng nhé.' : error.message);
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
  try {
    product.posted = await api('POST', `/products/${product.id}/fanpage/done`);
    renderList();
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
