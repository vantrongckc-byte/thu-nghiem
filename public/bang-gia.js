// Chọn đời máy để xem giá. Thông tin lấy từ danh sách đầy đủ có sẵn trong trang (src/prices.js tạo ra).
// Trang có hai bảng cùng kiểu: thay pin (data-service="pin") và thay màn hình (data-service="man-hinh").
document.querySelectorAll('.picker').forEach((picker) => {
  const service = picker.dataset.service ?? 'pin';
  const $ = (selector) => picker.querySelector(selector);
  const series = $('.series');
  const versions = $('.versions');
  const all = picker.parentElement.querySelector('.all-prices');

  // "iPhone 13 Pro Max" thuộc dòng 13, "iPhone XS" thuộc dòng X
  const groups = new Map();
  all.querySelectorAll('li').forEach((item) => {
    const name = item.querySelector('h3').textContent;
    const short = name.replace(/^iPhone\s+/i, '');
    // data-group cho máy không có số đời trong tên, ví dụ iPhone Air nằm chung dòng 17
    const group = item.dataset.group ?? short.match(/^(\d+|X|[^\s]+)/i)[1];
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

  // Tin nhắn đặt lịch: đời máy, loại linh kiện và giá khách đang xem
  function message(name, item) {
    const prices = [...item.querySelectorAll(`[data-service="${service}"] .option`)].map((option) => {
      const parts = [...option.children].map((part) => (part.tagName === 'SMALL' ? `(${part.textContent.toLowerCase()})` : part.textContent));
      return parts.join(' ');
    });
    const asked = prices.length ? prices.join(' hoặc ') : '';
    if (service === 'man-hinh') {
      return `Chào shop, mình muốn đặt lịch thay màn hình ${name}.\nMàn Soft OLED ${item.dataset.hz}Hz, ${asked ? `giá ${asked}` : 'nhờ shop báo giá giúp mình'}.`;
    }
    const { molithor } = item.dataset;
    const battery = molithor ? `Pin Molithor ${Number(molithor).toLocaleString('vi-VN')} mAh` : 'Pin Molithor';
    return `Chào shop, mình muốn đặt lịch thay pin ${name}.\n${battery}, ${asked ? `giá pin ${asked}` : 'nhờ shop báo giá giúp mình'}.`;
  }

  // Ảnh hộp màn Tiger có nhãn 60Hz / 120Hz theo máy đang chọn
  function showScreen(name, item) {
    const { hz } = item.dataset;
    $('.screen-visual').classList.toggle('fast', hz === '120');
    $('.screen-hz').textContent = `${hz}Hz`;
    $('.gain b').textContent = `${hz}Hz`;
    $('.screen-smooth').textContent = hz === '120' ? 'Tần số quét 120Hz, cuộn và vuốt mượt' : 'Tần số quét 60Hz, đúng như màn gốc của máy';
    $('.battery-specs dl').innerHTML = item.querySelector('template').innerHTML;
  }

  function showModel({ name, item }) {
    press(versions, name);
    $('.quote-name').textContent = name;

    const { molithor, original, higher, photo } = item.dataset;
    const text = message(name, item);
    picker.querySelectorAll('.quote-chat a').forEach((link) => {
      link.dataset.message = text;
      link.dataset.what = `${service === 'man-hinh' ? 'Thay màn hình' : 'Thay pin'} ${name}`;
    });
    $('.quote-info .callback').dataset.need = text;
    if (service === 'man-hinh') {
      showScreen(name, item);
      return;
    }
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
      `<span>${m.item.querySelector('h3').innerHTML}</span>${m.item.querySelector(`[data-service="${service}"]`).innerHTML}`,
      () => showModel(m),
    )));
    showModel(model);
  }

  // Dòng X không có máy tên "iPhone X" trong bảng thì ghi rõ tên các máy: "XS, XR"
  const label = (group) => {
    const names = groups.get(group).map((m) => m.short);
    if (/^\d|^SE/.test(group) || names.includes(group)) return `iPhone ${group}`;
    // Tên dài như XS Max bỏ chữ iPhone cho vừa ô trên điện thoại, giống nhãn XS, XR bên pin
    if (names.length === 1) return names[0].includes(' ') ? names[0] : `iPhone ${names[0]}`;
    return [...new Set(names.map((n) => n.split(' ')[0]))].join(', ');
  };
  series.append(...[...groups.keys()].map((group) => button(group, label(group), () => showGroup(group))));
  const models = [...groups.values()].flat();
  const first = models.find((m) => m.name === picker.dataset.first) ?? models[0];
  showGroup([...groups.keys()].find((group) => groups.get(group).includes(first)), first);
  picker.hidden = false;
  all.open = false;
});
