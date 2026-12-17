// Link kiểu cũ /san-pham#may-... nay mở thẳng trang của máy đó
const old = location.hash.startsWith('#may-') && document.getElementById(location.hash.slice(1));
if (old) location.replace(old.querySelector('a').href);

// Hai hàng nút lọc: dòng máy (Tất cả máy / iPhone / Android) và tình trạng (Tất cả / Còn hàng / Đã bán).
// Mở /san-pham#iphone hoặc #android thì chọn sẵn dòng máy đó.
const items = document.querySelectorAll('.products li');
const chosen = { kind: 'all', filter: 'all' };

function show() {
  let shown = 0;
  items.forEach((item) => {
    item.hidden = (chosen.kind !== 'all' && item.dataset.kind !== chosen.kind)
      || (chosen.filter !== 'all' && item.dataset.sold !== chosen.filter);
    if (!item.hidden) shown += 1;
  });
  document.getElementById('no-match').hidden = shown > 0;
}

for (const key of ['kind', 'filter']) {
  const buttons = document.querySelectorAll(`button[data-${key}]`);
  const pick = (button) => {
    buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    chosen[key] = button.dataset[key];
    show();
  };
  buttons.forEach((button) => button.addEventListener('click', () => {
    pick(button);
    if (key === 'kind') history.replaceState(history.state, '', button.dataset.kind === 'all' ? location.pathname : `#${button.dataset.kind}`);
  }));
  if (key === 'kind') {
    const start = [...buttons].find((b) => `#${b.dataset.kind}` === location.hash);
    if (start) pick(start);
  }
}

// Xem nhanh: bấm vào máy thì mở khung nổi có ảnh, giá, thông số và nút nhắn tin, không phải rời danh sách.
// Nội dung lấy từ chính trang của máy. Địa chỉ trên thanh trình duyệt đổi theo máy, nút Quay lại của điện thoại
// sẽ đóng khung. Giữ Ctrl/⌘ khi bấm hoặc lỗi mạng thì mở trang của máy như bình thường.
(() => {
  const dialog = document.createElement('dialog');
  dialog.className = 'quick';
  dialog.innerHTML = '<button type="button" class="quick-close" aria-label="Đóng"></button><div class="quick-body"></div>';
  document.body.append(dialog);
  const body = dialog.querySelector('.quick-body');
  // Không tính phần #iphone / #android, đổi dòng máy không phải là rời danh sách
  const here = () => location.pathname + location.search;
  const list = here();

  async function open(link) {
    const res = await fetch(link.href);
    if (!res.ok) throw new Error();
    const page = new DOMParser().parseFromString(await res.text(), 'text/html');
    const detail = page.querySelector('.detail');
    if (!detail) throw new Error();
    // Khung xem nhanh chỉ giữ phần chính, phần còn lại xem ở trang đầy đủ
    detail.querySelectorAll('.reactions, form.callback, .detail-more').forEach((part) => part.remove());
    const more = Object.assign(document.createElement('a'), { className: 'go quick-more', href: link.href, textContent: 'Xem đầy đủ thông tin máy' });
    detail.querySelector('.detail-info').append(more);
    body.replaceChildren(detail);
    dialog.setAttribute('aria-label', detail.querySelector('h1')?.textContent ?? 'Xem nhanh');
    window.initGallery?.(detail);
    dialog.showModal();
    dialog.scrollTop = 0;
    history.pushState({ quick: true }, '', link.href);
    navigator.sendBeacon?.('/api/hit', JSON.stringify({ page: new URL(link.href).pathname, from: '' }));
  }

  document.addEventListener('click', async (event) => {
    const link = event.target.closest('.products a.phone');
    if (!link || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (link.dataset.loading) return;
    link.dataset.loading = '';
    try {
      await open(link);
    } catch {
      location.href = link.href;
    } finally {
      delete link.dataset.loading;
    }
  });

  dialog.querySelector('.quick-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
  // Đóng khung thì trả địa chỉ về danh sách; bấm Quay lại thì đóng khung
  dialog.addEventListener('close', () => {
    if (history.state?.quick) history.back();
  });
  window.addEventListener('popstate', () => {
    if (dialog.open) dialog.close();
    if (here() !== list && !history.state?.quick) location.reload();
  });
})();
