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

// Nút "Gửi máy này": điện thoại mở bảng chia sẻ (Zalo, Messenger...), máy tính chép link để dán vào Zalo.
// Bắt sự kiện ở cả trang nên chạy được cả trong khung xem nhanh của danh sách máy.
document.addEventListener('click', async (event) => {
  const button = event.target.closest('.share-link');
  if (!button) return;
  const note = button.parentElement.querySelector('.share-note');
  const { url, title } = button.dataset;
  const say = (text) => { if (note) note.textContent = text; };
  if (navigator.share) {
    try {
      await navigator.share({ title, url });
      return;
    } catch (error) {
      if (error.name === 'AbortError') return;
    }
  }
  try {
    await navigator.clipboard.writeText(url);
    say('Đã chép link. Bạn dán vào Zalo hoặc Messenger để gửi.');
  } catch {
    say(`Link của máy: ${url}`);
  }
});

// Thanh chốt đơn nổi ở đáy màn hình điện thoại: chỉ hiện khi khách đã cuộn qua cụm nút Zalo/Gọi ở đầu trang
(() => {
  const bar = document.querySelector('.sticky-cta');
  const mainActions = document.querySelector('.detail-info .contact-actions');
  if (!bar || !mainActions || !('IntersectionObserver' in window)) return;
  const mobile = matchMedia('(max-width: 760px)');
  let passed = false;
  const sync = () => {
    const show = mobile.matches && passed;
    bar.hidden = !show;
    document.body.classList.toggle('has-sticky-cta', show);
  };
  new IntersectionObserver(([entry]) => {
    passed = !entry.isIntersecting && entry.boundingClientRect.top < 0;
    sync();
  }, { threshold: 0 }).observe(mainActions);
  mobile.addEventListener('change', sync);
})();
