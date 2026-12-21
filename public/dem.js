// Báo cho máy chủ đếm lượt xem trang và lượt bấm nút liên hệ (kèm khách đang xem máy hay dịch vụ nào).
// Không dùng cookie, không lưu gì trên máy khách.
const send = (data) => navigator.sendBeacon?.('/api/hit', JSON.stringify(data));

let from = '';
try {
  from = new URL(document.referrer).hostname;
} catch { /* vào thẳng trang, không có trang trước */ }
send({ page: location.pathname, from });
if (/^\/san-pham\/.+/.test(location.pathname)) {
  window.fbq?.('track', 'ViewContent', {
    content_type: 'product',
    content_name: document.querySelector('h1')?.textContent?.trim() || '',
  });
}

document.addEventListener('click', (event) => {
  const link = event.target.closest('a[href^="https://zalo.me"], a[href^="https://m.me"], a[href^="tel:"]');
  // Nút có tin nhắn soạn sẵn bị public/nhan-tin.js chặn mở ngay để hiện hộp chép tin, vẫn phải đếm
  if (!link || (event.defaultPrevented && !link.dataset.message)) return;
  const channel = link.href.startsWith('tel:') ? 'call' : link.hostname === 'zalo.me' ? 'zalo' : 'facebook';
  // Khách đang xem gì: ghi sẵn trên nút, hoặc tên mục chứa nút (vd. "Thay màn hình")
  const what = link.dataset.what || link.closest('section')?.querySelector('h2')?.textContent || '';
  send({ channel, product: link.closest('[data-id]')?.dataset.id, where: location.pathname, what });
  window.fbq?.('track', 'Contact', { content_name: what || channel });
});
