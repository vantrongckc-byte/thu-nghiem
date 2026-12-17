// Trang chủ, dải "Máy đang bán": mỗi thẻ máy tự chuyển qua các ảnh của máy, ảnh sau mờ dần hiện lên.
// Ảnh đầu luôn nằm dưới cùng; ảnh sau hiện đè lên ảnh trước rồi ảnh trước mới ẩn, nên không bị chớp.
// Ảnh được tải và giải mã xong trước khi chuyển để không khựng giữa chừng.
// Chỉ chạy khi thẻ đang nằm trong màn hình. Khách chọn giảm chuyển động thì giữ ảnh đầu.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const STEP = 4500;
  const FADE = 1800; // khớp thời gian mờ dần trong style.css (.photo.slides img)
  const visible = new Set();
  const watcher = new IntersectionObserver((entries) => {
    for (const e of entries) e.isIntersecting ? visible.add(e.target) : visible.delete(e.target);
  }, { threshold: 0.4 });

  // Tải sẵn và giải mã ảnh, trả về true khi ảnh đã sẵn sàng hiện
  const ready = (image) => {
    if (image.dataset.ready) return true;
    image.loading = 'eager';
    if (!image.dataset.decoding) {
      image.dataset.decoding = '1';
      image.decode().then(() => { image.dataset.ready = '1'; }, () => { delete image.dataset.decoding; });
    }
    return false;
  };

  document.querySelectorAll('.photo.slides').forEach((frame, n) => {
    const images = [...frame.querySelectorAll('img')];
    let current = 0;
    images[0].dataset.ready = '1';
    watcher.observe(frame);

    const step = () => {
      if (!visible.has(frame) || document.hidden) return;
      const next = (current + 1) % images.length;
      if (!ready(images[next])) return; // ảnh chưa sẵn sàng thì chờ lượt sau
      const previous = images[current];
      if (next === 0) {
        previous.classList.add('next'); // ảnh trên cùng mờ đi, lộ lại ảnh đầu
      } else {
        images[next].classList.remove('next');
        if (current) setTimeout(() => previous.classList.add('next'), FADE + 100);
      }
      ready(images[(next + 1) % images.length]);
      current = next;
    };
    ready(images[1]);
    // Các thẻ lệch nhịp nhau để không đổi ảnh cùng lúc
    setTimeout(() => setInterval(step, STEP), 1200 + (n % 4) * 1100);
  });
})();
