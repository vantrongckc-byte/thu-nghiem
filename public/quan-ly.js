const $ = (id) => document.getElementById(id);
const MAX_IMAGES = 8;
const MAX_SIDE = 1400; // thu nhỏ ảnh trước khi gửi để tải nhanh, đồng thời bỏ thông tin vị trí chụp

let products = [];
let editing = null; // sản phẩm đang sửa, null là thêm mới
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
  for (const view of ['login', 'list-view', 'editor']) $(view).hidden = view !== id;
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
  pages: ['Trang được xem', { '/': 'Giới thiệu', '/sua-chua': 'Sửa chữa', '/san-pham': 'Sản phẩm' }],
  clicks: ['Bấm nút liên hệ', { zalo: 'Zalo', facebook: 'Facebook', call: 'Gọi điện' }],
  sources: ['Khách đến từ', { facebook: 'Facebook', zalo: 'Zalo', google: 'Google', direct: 'Vào thẳng', other: 'Trang khác' }],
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

const lines = (entries) => entries.map(([label, value]) => el('div', {}, el('dt', { textContent: label }), el('dd', { textContent: number(value) })));

function renderStats() {
  const now = stats[range];
  $('stats-main').replaceChildren(...lines([['Khách', now.visitors], ['Lượt xem', now.views], ['Bấm liên hệ', now.contacts]]));

  const groups = Object.entries(LABELS).map(([key, [title, names]]) => [title, Object.entries(names).map(([id, label]) => [label, now[key][id] ?? 0])]);
  groups.push(['Máy được hỏi nhiều', now.products.slice(0, 10).map((p) => [p.name, p.count])]);
  $('stats-more').replaceChildren(...groups.map(([title, entries]) => el('div', {},
    el('h3', { textContent: title }),
    entries.length ? el('dl', {}, ...lines(entries)) : el('p', { className: 'hint', textContent: 'Chưa có ai bấm hỏi máy nào.' }))));
}

document.querySelectorAll('[data-range]').forEach((button) => button.addEventListener('click', () => {
  range = button.dataset.range;
  document.querySelectorAll('[data-range]').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
  if (stats) renderStats();
}));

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

function row(product) {
  const status = el('div', { className: 'status' }, statusButton(product, false), statusButton(product, true));
  status.setAttribute('role', 'group');
  status.setAttribute('aria-label', `Trạng thái ${product.name}`);
  return el('li', {},
    el('img', { src: product.images[0] || '/images/iphone-back.svg', alt: '', className: product.images.length ? '' : 'no-photo' }),
    el('div', { className: 'info' },
      el('strong', { textContent: product.name }),
      el('span', { textContent: [product.storage, product.color, formatPrice(product.price)].filter(Boolean).join(' · ') })),
    el('div', { className: 'row-actions' },
      status,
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
  editing = product;
  photos = product ? product.images.map((url) => ({ url })) : [];
  $('editor').reset();
  $('editor-error').textContent = '';
  $('editor-title').textContent = product ? 'Sửa thông tin máy' : 'Thêm máy';
  if (product) {
    for (const field of ['name', 'storage', 'color', 'condition', 'description']) $(field).value = product[field];
    $('battery').value = product.battery ?? '';
    $('price').value = product.price === null ? '' : product.price.toLocaleString('vi-VN');
    $('sold').checked = product.sold;
  }
  renderPhotos();
  show('editor');
}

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
    return el('figure', {}, el('img', { src: photo.url || photo.preview, alt: `Ảnh ${i + 1}` }), caption);
  }));
}

async function shrink(file) {
  const source = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = source;
    await image.decode();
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
  } catch {
    throw new Error(`Không đọc được ảnh “${file.name}”. Hãy dùng ảnh JPG hoặc PNG.`);
  } finally {
    URL.revokeObjectURL(source);
  }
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

$('files').addEventListener('change', () => {
  const files = [...$('files').files];
  $('files').value = '';
  addPhotos(files);
});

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
    try {
      photos.push(await shrink(file));
      renderPhotos();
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
  $('save').disabled = true;
  $('save').textContent = 'Đang lưu...';
  try {
    for (const [i, photo] of photos.entries()) {
      $('save').textContent = `Đang tải ảnh ${i + 1}/${photos.length}...`;
      if (!photo.url) photo.url = (await api('POST', '/images', photo.blob)).url;
    }
    $('save').textContent = 'Đang lưu...';
    const digits = $('price').value.replace(/\D/g, '');
    const product = {
      name: $('name').value,
      storage: $('storage').value,
      color: $('color').value,
      condition: $('condition').value,
      battery: $('battery').value === '' ? null : Number($('battery').value),
      price: digits ? Number(digits) : null,
      description: $('description').value,
      images: photos.map((photo) => photo.url),
      sold: $('sold').checked,
    };
    await (editing ? api('PATCH', `/products/${editing.id}`, product) : api('POST', '/products', product));
    await loadList();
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

loadList();
