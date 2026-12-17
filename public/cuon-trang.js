// Nội dung hiện dần và trượt nhẹ lên khi cuộn tới.
// Không chạy nếu khách bật "Giảm chuyển động" trên máy; khi đó trang hiện đầy đủ như thường.
const TARGETS = 'section .split > *, section h2, .repairs, .about .container > *, .tiles li, .certificates li, .warranty > *, .steps li, .faq details, .contact > *, .products li, .air-tiles li, .model-facts li, .thin-compare';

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

  // Đoạn giới thiệu: từng chữ sáng dần theo tay cuộn, sáng rồi thì giữ nguyên
  document.querySelectorAll('.lit').forEach((paragraph) => {
    const words = paragraph.textContent.trim().split(/\s+/).map((text) => {
      const word = document.createElement('span');
      word.textContent = text;
      return word;
    });
    paragraph.replaceChildren(...words.flatMap((word, i) => (i ? [' ', word] : [word])));

    let lit = 0;
    let waiting = false;
    const update = () => {
      waiting = false;
      const { top, height } = paragraph.getBoundingClientRect();
      // Bắt đầu khi đoạn chữ vừa vào màn hình, sáng hết khi cuối đoạn lên tới giữa màn hình
      const progress = (innerHeight * 0.85 - top) / (innerHeight * 0.35 + height);
      const target = Math.min(words.length, Math.round(progress * words.length));
      while (lit < target) words[lit++].classList.add('on');
      if (lit === words.length) removeEventListener('scroll', onScroll);
    };
    const onScroll = () => {
      if (!waiting) requestAnimationFrame(update);
      waiting = true;
    };
    paragraph.classList.add('ready');
    addEventListener('scroll', onScroll, { passive: true });
    update();
  });
}

// Safari trên iPhone chỉ cho nút lún xuống khi chạm (:active) nếu trang có nghe sự kiện chạm
document.addEventListener('touchstart', () => {}, { passive: true });
