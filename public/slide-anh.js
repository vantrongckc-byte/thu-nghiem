// Trang chủ, dải "Máy đang bán": mỗi thẻ máy tự chuyển qua các ảnh của máy.
// Ảnh mới trượt vào từ bên phải, ảnh đang hiện trượt ra bên trái (style.css: .photo.slides img).
// Ảnh chờ nằm sẵn bên phải (.next); ảnh vừa trượt ra được đưa thầm về bên phải để dùng lại.
// Ảnh được tải và giải mã xong trước khi chuyển để không khựng giữa chừng.
// Chỉ chạy khi thẻ đang nằm trong màn hình. Khách chọn giảm chuyển động thì giữ ảnh đầu.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const STEP = 4500;
  const SLIDE = 1200; // khớp thời gian trượt trong style.css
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

  // Đưa ảnh về chỗ chờ bên phải mà không chạy hiệu ứng
  const park = (image) => {
    image.style.transition = 'none';
    image.classList.remove('gone');
    image.classList.add('next');
    image.getBoundingClientRect();
    image.style.transition = '';
  };

  const steps = [];
  document.querySelectorAll('.photo.slides').forEach((frame) => {
    const images = [...frame.querySelectorAll('img')];
    let current = 0;
    images[0].dataset.ready = '1';
    watcher.observe(frame);

    const step = () => {
      if (!visible.has(frame) || document.hidden) return;
      const next = (current + 1) % images.length;
      if (!ready(images[next])) return; // ảnh chưa sẵn sàng thì chờ lượt sau
      const previous = images[current];
      images[next].classList.remove('next');
      previous.classList.add('gone');
      setTimeout(() => park(previous), SLIDE + 100);
      ready(images[(next + 1) % images.length]);
      current = next;
    };
    ready(images[1]);
    steps.push(step);
  });
  // Mọi thẻ chuyển ảnh cùng một lúc cho đỡ rối mắt
  setInterval(() => steps.forEach((step) => step()), STEP);
})();
