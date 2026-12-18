// Trang sửa chữa, phần "Quy trình sửa máy": lần lượt sáng từng bước, đường nối tô xanh tới bước đang sáng.
// Chỉ chạy khi phần này nằm trong màn hình. Bấm vào một bước thì sáng bước đó và dừng một lúc.
// Khách bật "Giảm chuyển động" thì không tự chạy, mọi bước hiện như đã xong.
(() => {
  const list = document.querySelector('.steps');
  if (!list) return;
  const items = [...list.children];
  const show = (index) => items.forEach((item, i) => {
    item.classList.toggle('done', i < index);
    item.classList.toggle('on', i === index);
  });

  if (!matchMedia('(prefers-reduced-motion: no-preference)').matches) {
    items.forEach((item, i) => item.classList.toggle('done', i < items.length - 1));
    return;
  }

  const STEP = 2200;
  let current = -1;
  let visible = false;
  let pausedUntil = 0;
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; }, { threshold: 0.5 }).observe(list);

  setInterval(() => {
    if (!visible || document.hidden || Date.now() < pausedUntil) return;
    current = (current + 1) % items.length;
    show(current);
  }, STEP);

  items.forEach((item, i) => item.addEventListener('click', () => {
    current = i;
    show(i);
    pausedUntil = Date.now() + 6000;
  }));
})();
