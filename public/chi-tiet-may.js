// Ảnh của máy: vuốt ngang, bấm chấm tròn hoặc nút trái phải để đổi ảnh.
// Dùng cho trang từng máy và khung xem nhanh ở danh sách máy (public/san-pham.js).
window.initGallery = (root) => {
  const photos = root.querySelector('.photos');
  const dots = [...root.querySelectorAll('.dots button')];
  if (!photos || dots.length < 2) return;
  const count = root.querySelector('.photo-count');
  const prev = root.querySelector('.slide.prev');
  const next = root.querySelector('.slide.next');
  const calm = matchMedia('(prefers-reduced-motion: reduce)');
  const current = () => Math.round(photos.scrollLeft / photos.clientWidth);
  const go = (i) => photos.scrollTo({ left: i * photos.clientWidth, behavior: calm.matches ? 'instant' : 'smooth' });

  dots.forEach((dot, i) => dot.addEventListener('click', () => go(i)));
  prev?.addEventListener('click', () => go(current() - 1));
  next?.addEventListener('click', () => go(current() + 1));
  photos.addEventListener('scroll', () => {
    const index = current();
    count.textContent = `${index + 1}/${dots.length}`;
    dots.forEach((dot, i) => dot.setAttribute('aria-pressed', String(i === index)));
    prev.hidden = index === 0;
    next.hidden = index === dots.length - 1;
  }, { passive: true });
};

document.querySelectorAll('.detail-photos').forEach((root) => window.initGallery(root));
