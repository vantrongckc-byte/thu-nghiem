// Chạy nền trên máy chủ cửa hàng: nhận thông báo đẩy (src/push.js) và hiện lên màn hình,
// kể cả khi đã đóng trang quản lý. Bấm vào thông báo thì mở trang quản lý.
self.addEventListener('push', (event) => {
  let data = {};
  try {
    data = event.data?.json() ?? {};
  } catch { /* nội dung lạ: vẫn báo chung chung */ }
  event.waitUntil(self.registration.showNotification(data.title || 'Happyphone có khách mới', {
    body: data.body || 'Mở trang quản lý để xem.',
    icon: '/images/icon.png',
    tag: data.tag,
    renotify: Boolean(data.tag),
    data: { url: data.url || '/quan-ly' },
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  const url = new URL(event.notification.data?.url || '/quan-ly', self.location.origin).href;
  event.waitUntil((async () => {
    const open = (await self.clients.matchAll({ type: 'window', includeUncontrolled: true }))
      .find((client) => new URL(client.url).pathname.startsWith('/quan-ly'));
    if (!open) return self.clients.openWindow(url);
    open.postMessage('tai-lai');
    return open.focus();
  })());
});
