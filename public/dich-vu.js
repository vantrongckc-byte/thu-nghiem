// Trang sửa chữa: chọn dịch vụ nào thì chỉ hiện phần của dịch vụ đó. Mỗi dịch vụ có đường dẫn riêng, ví dụ /sua-chua#ep-kinh
(() => {
  const menu = document.querySelector('.services');
  const again = document.getElementById('dich-vu-khac');
  const copy = menu.cloneNode(true);
  copy.setAttribute('aria-label', 'Chọn dịch vụ khác');
  again.append(copy);
  again.hidden = false;
  const parts = [...document.querySelectorAll('[data-part]')];

  function show(id) {
    const chosen = parts.find((part) => part.id === id) ?? parts.find((part) => part.id === 'thay-pin');
    parts.forEach((part) => { part.classList.toggle('is-open', part === chosen); });
    // Quy trình và câu hỏi thường gặp dùng chung: chỉ hiện dòng thuộc dịch vụ đang chọn
    document.querySelectorAll('[data-for]').forEach((item) => {
      item.hidden = !item.dataset.for.split(' ').includes(chosen.id);
    });
    document.querySelectorAll('.services a').forEach((link) => {
      if (link.hash === `#${chosen.id}`) link.setAttribute('aria-current', 'true');
      else link.removeAttribute('aria-current');
    });
    return chosen;
  }

  document.querySelector('main').addEventListener('click', (event) => {
    const link = event.target.closest('a[href^="#"]');
    if (!link || !parts.some((part) => `#${part.id}` === link.hash)) return;
    event.preventDefault();
    history.replaceState(null, '', link.hash);
    const chosen = show(link.hash.slice(1));
    // Phần vừa chọn còn nằm thấp thì cuộn lên, vẫn giữ hàng dịch vụ để đổi sang mục khác
    const top = chosen.getBoundingClientRect().top;
    if (top < 0 || top > innerHeight * 0.5) menu.scrollIntoView();
  });

  addEventListener('hashchange', () => show(location.hash.slice(1)));
  show(location.hash.slice(1));
  if (parts.some((part) => `#${part.id}` === location.hash)) menu.scrollIntoView({ behavior: 'instant' });
})();
