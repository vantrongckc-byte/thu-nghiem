// Link kiểu cũ /san-pham#may-... nay mở thẳng trang của máy đó
const old = location.hash.startsWith('#may-') && document.getElementById(location.hash.slice(1));
if (old) location.replace(old.querySelector('a').href);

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
    detail.querySelectorAll('.reactions, form.callback, .detail-more, .sticky-cta').forEach((part) => part.remove());
    const more = Object.assign(document.createElement('a'), { className: 'go quick-more', href: link.href, textContent: 'Xem đầy đủ thông tin máy' });
    detail.querySelector('.detail-info').append(more);
    body.replaceChildren(detail);
    dialog.setAttribute('aria-label', detail.querySelector('h1')?.textContent ?? 'Xem nhanh');
    window.initGallery?.(detail);
    dialog.showModal();
    dialog.scrollTop = 0;
    history.pushState({ quick: true }, '', link.href);
    navigator.sendBeacon?.('/api/hit', JSON.stringify({ page: new URL(link.href).pathname, from: '' }));
    window.fbq?.('track', 'ViewContent', { content_type: 'product', content_name: detail.querySelector('h1')?.textContent?.trim() || '' });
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

// Tìm nhanh theo tên, lọc theo mức giá và sắp xếp máy còn hàng (nút do src/product-list.js tạo). Máy đã bán không bị lọc.
(() => {
  const bar = document.querySelector('.filters');
  if (!bar) return;
  const search = bar.querySelector('#tim-may');
  const select = bar.querySelector('#sap-xep');
  const empty = bar.querySelector('.filter-empty');
  let range = '';
  const clean = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/đ/gi, 'd').toLowerCase().trim();

  function apply() {
    const [min, max] = range ? range.split('-').map((n) => (n === '' ? Infinity : Number(n) * 1e6)) : [0, Infinity];
    const words = search ? clean(search.value).split(/\s+/).filter(Boolean) : [];
    let shown = 0;
    document.querySelectorAll('.shelf:not(#da-ban)').forEach((shelf) => {
      const list = shelf.querySelector('.products');
      const items = [...list.children];
      items.sort((a, b) => {
        if (!select.value) return a.dataset.order - b.dataset.order;
        const pa = Number(a.dataset.price ?? Infinity);
        const pb = Number(b.dataset.price ?? Infinity);
        return select.value === 'asc' ? pa - pb : pb - pa;
      }).forEach((li) => list.append(li));
      let count = 0;
      items.forEach((li) => {
        const price = li.dataset.price === undefined ? null : Number(li.dataset.price);
        const fitsPrice = !range || (price !== null && price >= (min || 0) && price < (max === Infinity ? Infinity : max));
        const hay = li.dataset.search ?? '';
        const fitsText = !words.length || words.every((w) => hay.includes(w));
        const fits = fitsPrice && fitsText;
        li.hidden = !fits;
        if (fits) count += 1;
      });
      shelf.hidden = count === 0;
      shelf.querySelector('.shelf-head span').textContent = `${count} máy`;
      shown += count;
    });
    empty.hidden = shown > 0;
  }

  bar.querySelectorAll('.price-chips button').forEach((button) => button.addEventListener('click', () => {
    range = button.dataset.range;
    bar.querySelectorAll('.price-chips button').forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
    apply();
  }));
  select.addEventListener('change', apply);
  search?.addEventListener('input', apply);
})();
