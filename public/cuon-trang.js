// Nội dung hiện dần và trượt nhẹ lên khi cuộn tới.
// Không chạy nếu khách bật "Giảm chuyển động" trên máy; khi đó trang hiện đầy đủ như thường.
const TARGETS = 'section .split > *, section h2, .text p, .card, .services li, .steps li, .faq details, .contact > *, .product';

if ('IntersectionObserver' in window && matchMedia('(prefers-reduced-motion: no-preference)').matches) {
  const observer = new IntersectionObserver((entries) => {
    entries.filter((entry) => entry.isIntersecting).forEach(({ target }, i) => {
      observer.unobserve(target);
      // Các khối hiện cùng lúc thì lần lượt nối nhau
      target.style.transitionDelay = `${Math.min(i, 4) * 90}ms`;
      target.classList.add('shown');
      target.addEventListener('transitionend', function done(event) {
        if (event.target !== target || event.propertyName !== 'transform') return;
        target.removeEventListener('transitionend', done);
        target.classList.remove('reveal', 'shown');
        target.style.transitionDelay = '';
      });
    });
  }, { rootMargin: '0px 0px -6% 0px' });

  // Chỉ ẩn những khối nằm dưới màn hình, để phần khách thấy đầu tiên không bị nhấp nháy
  const below = [...document.querySelectorAll(TARGETS)].filter((el) => el.getBoundingClientRect().top > innerHeight);
  below.forEach((el) => {
    if (el.parentElement.closest('.reveal')) return;
    el.classList.add('reveal');
    observer.observe(el);
  });
}
