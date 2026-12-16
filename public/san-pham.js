// Link kiểu cũ /san-pham#may-... nay mở thẳng trang của máy đó
const old = location.hash.startsWith('#may-') && document.getElementById(location.hash.slice(1));
if (old) location.replace(old.querySelector('a').href);

// Nút lọc Tất cả / Còn hàng / Đã bán
const buttons = document.querySelectorAll('[data-filter]');
const items = document.querySelectorAll('.products li');

buttons.forEach((button) => button.addEventListener('click', () => {
  buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
  let shown = 0;
  items.forEach((item) => {
    item.hidden = button.dataset.filter !== 'all' && item.dataset.sold !== button.dataset.filter;
    if (!item.hidden) shown += 1;
  });
  document.getElementById('no-match').hidden = shown > 0;
}));
