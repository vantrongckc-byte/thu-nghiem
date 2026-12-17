// Trang chủ, dải "Máy đang bán": mỗi thẻ máy tự chuyển qua các ảnh của máy, ảnh sau mờ dần hiện lên.
// Ảnh đầu luôn nằm dưới cùng; ảnh sau hiện đè lên ảnh trước rồi ảnh trước mới ẩn, nên không bị chớp.
// Chỉ chạy khi thẻ đang nằm trong màn hình. Khách chọn giảm chuyển động thì giữ ảnh đầu.
(() => {
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const STEP = 3500;
  const FADE = 1300; // khớp thời gian mờ dần trong style.css (.photo.slides img)
  const visible = new Set();
  const watcher = new IntersectionObserver((entries) => {
    for (const e of entries) e.isIntersecting ? visible.add(e.target) : visible.delete(e.target);
  }, { threshold: 0.4 });

  document.querySelectorAll('.photo.slides').forEach((frame, n) => {
    const images = [...frame.querySelectorAll('img')];
    let current = 0;
    images[0].classList.add('on');
    images[1].loading = 'eager';
    watcher.observe(frame);

    const step = () => {
      if (!visible.has(frame) || document.hidden) return;
      const next = (current + 1) % images.length;
      const image = images[next];
      if (!image.complete || !image.naturalWidth) {
        image.loading = 'eager'; // ảnh chưa tải xong thì chờ lượt sau
        return;
      }
      const previous = images[current];
      if (next === 0) {
        previous.classList.replace('on', 'next'); // ảnh trên cùng mờ đi, lộ lại ảnh đầu
        images[0].classList.add('on');
      } else {
        image.classList.replace('next', 'on');
        if (current) setTimeout(() => previous.classList.replace('on', 'next'), FADE);
      }
      images[(next + 1) % images.length].loading = 'eager';
      current = next;
    };
    // Các thẻ lệch nhịp nhau để không đổi ảnh cùng lúc
    setTimeout(() => setInterval(step, STEP), 600 + (n % 4) * 800);
  });
})();
