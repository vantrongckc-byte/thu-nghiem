// Ảnh của máy: vuốt ngang hoặc bấm ảnh nhỏ để đổi ảnh lớn
const photos = document.querySelector('.photos');
const count = document.querySelector('.photo-count');
const previews = [...document.querySelectorAll('.previews button')];
const calm = matchMedia('(prefers-reduced-motion: reduce)');

previews.forEach((button, i) => button.addEventListener('click', () => {
  photos.scrollTo({ left: i * photos.clientWidth, behavior: calm.matches ? 'instant' : 'smooth' });
}));

if (count) {
  photos.addEventListener('scroll', () => {
    const index = Math.round(photos.scrollLeft / photos.clientWidth);
    count.textContent = `${index + 1}/${previews.length}`;
    previews.forEach((button, i) => button.setAttribute('aria-pressed', String(i === index)));
  }, { passive: true });
}
