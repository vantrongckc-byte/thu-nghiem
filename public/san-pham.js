// Nút lọc Tất cả / Còn hàng / Đã bán
const buttons = document.querySelectorAll('[data-filter]');
const items = document.querySelectorAll('.product');

buttons.forEach((button) => button.addEventListener('click', () => {
  buttons.forEach((b) => b.setAttribute('aria-pressed', String(b === button)));
  let shown = 0;
  items.forEach((item) => {
    item.hidden = button.dataset.filter !== 'all' && item.dataset.sold !== button.dataset.filter;
    if (!item.hidden) shown += 1;
  });
  document.getElementById('no-match').hidden = shown > 0;
}));

// Số thứ tự ảnh đang xem khi vuốt
document.querySelectorAll('.photo-count').forEach((count) => {
  const photos = count.parentElement.querySelector('.photos');
  photos.addEventListener('scroll', () => {
    const index = Math.round(photos.scrollLeft / photos.clientWidth) + 1;
    count.textContent = `${index}/${photos.children.length}`;
  }, { passive: true });
});

// Điện thoại: mở hoặc thu gọn phần mô tả dài
document.querySelectorAll('.more').forEach((button) => {
  button.addEventListener('click', () => {
    const open = button.closest('.product').classList.toggle('open');
    button.setAttribute('aria-expanded', open);
    button.textContent = open ? 'Thu gọn' : 'Xem thêm';
  });
});
