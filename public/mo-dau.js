// Trang chủ, bốn con số dưới phần mở đầu: đếm từ 0 lên số thật khi khách nhìn thấy.
// Giữ nguyên cách viết của số (7,3K; 100%; 1.234), chỉ chạy một lần.
// Khách bật "Giảm chuyển động" thì số hiện sẵn như thường.
(() => {
  if (!matchMedia('(prefers-reduced-motion: no-preference)').matches) return;
  const seen = document.documentElement.classList.contains('seen');
  const ease = (t) => 1 - (1 - t) ** 3;

  document.querySelectorAll('.trust strong').forEach((strong) => {
    const node = strong.firstChild;
    const match = node?.nodeType === 3 && node.textContent.match(/^(\d[\d.,]*)(.*)$/);
    if (!match) return;
    const [, digits, suffix] = match;
    // 7,3 là số thập phân; 1.234 là hàng nghìn kiểu Việt Nam
    const decimals = digits.includes(',') ? digits.split(',')[1].length : 0;
    const target = Number(digits.replaceAll('.', '').replace(',', '.'));
    const thousands = digits.includes('.');
    const show = (value) => {
      const text = decimals
        ? value.toFixed(decimals).replace('.', ',')
        : thousands ? Math.round(value).toLocaleString('vi-VN') : String(Math.round(value));
      node.textContent = text + suffix;
    };
    // Giữ bề rộng cố định để chữ bên cạnh không nhảy khi số đổi
    strong.style.minWidth = `${strong.getBoundingClientRect().width}px`;
    show(0);

    const run = () => {
      const duration = 1600;
      const start = performance.now() + (seen ? 0 : 1100); // chờ phần mở đầu hiện xong
      const tick = (now) => {
        const t = Math.min(Math.max((now - start) / duration, 0), 1);
        show(target * ease(t));
        if (t < 1) requestAnimationFrame(tick);
        else node.textContent = digits + suffix;
      };
      requestAnimationFrame(tick);
    };
    const watcher = new IntersectionObserver(([entry]) => {
      if (!entry.isIntersecting) return;
      watcher.disconnect();
      run();
    }, { threshold: 0.6 });
    watcher.observe(strong);
  });
})();
