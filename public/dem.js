// Báo cho máy chủ đếm lượt xem trang và lượt bấm nút liên hệ. Không dùng cookie, không lưu gì trên máy khách.
const send = (data) => navigator.sendBeacon?.('/api/hit', JSON.stringify(data));

let from = '';
try {
  from = new URL(document.referrer).hostname;
} catch { /* vào thẳng trang, không có trang trước */ }
send({ page: location.pathname, from });

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="https://zalo.me"], a[href^="https://m.me"], a[href^="tel:"]');
  if (!link || event.defaultPrevented) return;
  const channel = link.href.startsWith('tel:') ? 'call' : link.hostname === 'zalo.me' ? 'zalo' : 'facebook';
  send({ channel, product: link.closest('[data-id]')?.dataset.id });
});
