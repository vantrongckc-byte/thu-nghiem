// Chọn đời máy để xem giá. Thông tin lấy từ danh sách đầy đủ có sẵn trong trang (src/prices.js tạo ra).
(() => {
  const picker = document.querySelector('.picker');
  if (!picker) return;
  const $ = (selector) => picker.querySelector(selector);
  const series = $('.series');
  const versions = $('.versions');
  const all = document.querySelector('.all-prices');

  // "iPhone 13 Pro Max" thuộc dòng 13, "iPhone XS" thuộc dòng X
  const groups = new Map();
  all.querySelectorAll('li').forEach((item) => {
    const name = item.querySelector('h3').textContent;
    const short = name.replace(/^iPhone\s+/i, '');
    const group = short.match(/^(\d+|X|[^\s]+)/i)[1];
    const model = { name, short, item };
    if (!groups.has(group)) groups.set(group, []);
    groups.get(group).push(model);
    // Bấm vào một máy trong danh sách thì xem máy đó ở khung lớn
    const open = document.createElement('button');
    open.type = 'button';
    open.setAttribute('aria-label', `Xem ${name}`);
    open.addEventListener('click', () => {
      showGroup(group, model);
      picker.scrollIntoView();
    });
    item.append(open);
  });

  const press = (box, value) => box.querySelectorAll('button').forEach((b) => {
    b.setAttribute('aria-pressed', String(b.value === value));
  });

  function button(value, content, onClick) {
    const b = document.createElement('button');
    b.type = 'button';
    b.value = value;
    b.innerHTML = content;
    b.addEventListener('click', onClick);
    return b;
  }

  // Tin nhắn đặt lịch: đời máy, dung lượng pin và giá khách đang xem
  function message(name, item) {
    const { molithor } = item.dataset;
    const prices = [...item.querySelectorAll('[data-service="pin"] .option')].map((option) => {
      const parts = [...option.children].map((part) => (part.tagName === 'SMALL' ? `(${part.textContent.toLowerCase()})` : part.textContent));
      return parts.join(' ');
    });
    const battery = molithor ? `Pin Molithor ${Number(molithor).toLocaleString('vi-VN')} mAh` : 'Pin Molithor';
    return `Chào shop, mình muốn đặt lịch thay pin ${name}.\n${battery}, ${prices.length ? `giá pin ${prices.join(' hoặc ')}` : 'nhờ shop báo giá giúp mình'}.`;
  }

  function showModel({ name, item }) {
    press(versions, name);
    $('.quote-name').textContent = name;

    const { molithor, original, higher, photo } = item.dataset;
    const text = message(name, item);
    document.querySelectorAll('.quote-chat a').forEach((link) => {
      link.dataset.message = text;
      link.dataset.what = `Thay pin ${name}`;
    });
    $('.quote-info .callback').dataset.need = text;
    $('.quote').classList.toggle('no-battery', !molithor);
    if (!molithor) return;
    $('.quote-photo').src = photo;
    $('.quote-photo').alt = `Hộp và viên pin Molithor cho ${name}`;
    // Thanh dài nhất là pin Molithor, thanh pin gốc vẽ theo đúng tỉ lệ
    [['.ours', molithor], ['.original', original]].forEach(([line, value]) => {
      $(`${line} i`).style.width = `${(value / molithor) * 100}%`;
      $(`${line} b`).textContent = `${Number(value).toLocaleString('vi-VN')} mAh`;
    });
    $('.gain b').textContent = higher;
    $('.battery-specs dl').innerHTML = item.querySelector('template').innerHTML;
  }

  function showGroup(group, model = groups.get(group)[0]) {
    press(series, group);
    $('.quote-pick .level b').textContent = `Chọn phiên bản ${label(group)}`;
    const models = groups.get(group);
    versions.replaceChildren(...models.map((m) => button(
      m.name,
      `<span>${m.item.querySelector('h3').innerHTML}</span>${m.item.querySelector('[data-service="pin"]').innerHTML}`,
      () => showModel(m),
    )));
    showModel(model);
  }

  // Dòng X không có máy tên "iPhone X" trong bảng thì ghi rõ tên các máy: "XS, XR"
  const label = (group) => {
    const names = groups.get(group).map((m) => m.short);
    return /^\d|^SE/.test(group) || names.includes(group) ? `iPhone ${group}` : [...new Set(names.map((n) => n.split(' ')[0]))].join(', ');
  };
  series.append(...[...groups.keys()].map((group) => button(group, label(group), () => showGroup(group))));
  const models = [...groups.values()].flat();
  const first = models.find((m) => m.name === picker.dataset.first) ?? models[0];
  showGroup([...groups.keys()].find((group) => groups.get(group).includes(first)), first);
  picker.hidden = false;
  all.open = false;
})();
