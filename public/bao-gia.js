// Báo giá thay pin hoặc thay màn hình cho khách hỏi qua Zalo: chọn dịch vụ, chọn dòng máy (hoặc đúng máy của khách)
// là có ngay một ảnh gọn, chữ to, chỉ có giá, bảo hành và cách liên hệ. Giá lấy từ bảng giá trên web (src/prices.js),
// sửa giá một chỗ là ảnh đúng theo.
window.quoteMaker = (() => {
  const $ = (id) => document.getElementById(id);
  const W = 1080;
  const PAD = 64;
  const FONT = 'Inter, -apple-system, BlinkMacSystemFont, "Helvetica Neue", Arial, sans-serif';
  const COLORS = { text: '#1d1d1f', muted: '#6e6e73', soft: '#f5f5f7', accent: '#0071e3', green: '#1b7a35' };
  // Trên điện thoại mở bảng chia sẻ để chọn Zalo; trên máy tính chép ảnh để dán vào Zalo PC
  const touch = matchMedia('(pointer: coarse)').matches;
  const canShareFile = touch && navigator.canShare?.({ files: [new File([''], 'a.png', { type: 'image/png' })] });

  let data = null;
  let kind = 'pin'; // 'pin' hoặc 'man-hinh'
  let groups = new Map();
  let chosen = { group: '', model: '' };
  let picture = null; // { blob, name, text }
  let logo = null;
  let brand = null; // logo pin Molithor (public/images/molithor-logo.webp, lấy từ molithor.vn)
  let tiger = null; // logo màn hình Tiger (public/images/tiger-logo.jpg)

  // Mỗi dịch vụ: tiêu đề ảnh, logo hãng, ghi chú dưới bảng giá và các máy (cùng một dạng để vẽ chung)
  const KINDS = {
    pin: {
      title: 'Giá thay pin Molithor',
      file: 'pin',
      logo: () => brand,
      notes: () => ['Giá đã gồm công thay', data.warranty, data.note],
      models: () => data.models.map((m) => ({
        ...m,
        sub: m.capacity ? `Pin ${m.capacity.toLocaleString('vi-VN')} mAh${m.original ? `, cao hơn pin gốc ${percent(m)}` : ''}` : '',
      })),
    },
    'man-hinh': {
      title: 'Giá thay màn hình Tiger',
      file: 'man-hinh',
      logo: () => tiger,
      notes: () => ['Giá trọn gói đã gồm công thay, không phát sinh thêm', data.screens.warranty, 'Thay khoảng 30 phút, kiểm tra máy miễn phí'],
      models: () => data.screens.models.map((m) => ({
        name: m.name,
        group: m.group,
        options: [{ label: '', price: m.price }],
        sub: `Màn Soft OLED, ${m.hz120 ? '120Hz' : '60Hz'}`,
      })),
    },
  };

  const money = (n) => `${n.toLocaleString('vi-VN')}đ`;
  const percent = (m) => `${((m.capacity / m.original - 1) * 100).toLocaleString('vi-VN', { maximumFractionDigits: 1 })}%`;
  const short = (name) => name.replace(/^iPhone\s+/i, '');

  // Giống trang Sửa chữa: "iPhone 13 Pro Max" thuộc dòng 13, "iPhone XS" thuộc dòng X
  function group(models) {
    const map = new Map();
    for (const m of models) {
      const key = m.group ?? short(m.name).match(/^(\d+|X|[^\s]+)/i)[1];
      if (!map.has(key)) map.set(key, []);
      map.get(key).push(m);
    }
    return map;
  }
  const label = (key) => {
    const names = groups.get(key).map((m) => short(m.name));
    return /^\d|^SE/.test(key) || names.includes(key) ? `iPhone ${key}` : [...new Set(names.map((n) => n.split(' ')[0]))].join(', ');
  };

  function chip(text, pressed, onClick) {
    const b = document.createElement('button');
    b.type = 'button';
    b.textContent = text;
    b.setAttribute('aria-pressed', String(pressed));
    b.addEventListener('click', onClick);
    return b;
  }

  function renderChips() {
    $('quote-kind').replaceChildren(
      chip('Thay pin', kind === 'pin', () => choose('pin')),
      chip('Thay màn hình', kind === 'man-hinh', () => choose('man-hinh')),
    );
    $('quote-series').replaceChildren(...[...groups.keys()].map((key) => chip(label(key), key === chosen.group, () => pick(key, ''))));
    const models = groups.get(chosen.group) ?? [];
    $('quote-models').hidden = !chosen.group || models.length < 2;
    $('quote-models').replaceChildren(
      chip('Cả dòng', !chosen.model, () => pick(chosen.group, '')),
      ...models.map((m) => chip(short(m.name), m.name === chosen.model, () => pick(chosen.group, m.name))),
    );
  }

  /* ---------- Vẽ ảnh ---------- */

  function roundRect(ctx, x, y, w, h, r, color) {
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.roundRect(x, y, w, h, r);
    ctx.fill();
  }

  // Chữ dài quá thì thu nhỏ cho vừa chỗ
  function fit(ctx, text, weight, size, maxWidth) {
    let s = size;
    do ctx.font = `${weight} ${s}px ${FONT}`; while (ctx.measureText(text).width > maxWidth && --s > 20);
  }

  function wrap(ctx, text, maxWidth) {
    const lines = [];
    let line = '';
    for (const word of text.split(' ')) {
      const next = line ? `${line} ${word}` : word;
      if (line && ctx.measureText(next).width > maxWidth) {
        lines.push(line);
        line = word;
      } else line = next;
    }
    return line ? [...lines, line] : lines;
  }

  function check(ctx, x, y) {
    ctx.fillStyle = COLORS.green;
    ctx.beginPath();
    ctx.arc(x + 17, y - 12, 17, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#fff';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(x + 9, y - 12);
    ctx.lineTo(x + 15, y - 6);
    ctx.lineTo(x + 26, y - 18);
    ctx.stroke();
  }

  function draw(models, title) {
    const rowH = 150;
    const gap = 18;
    const notes = KINDS[kind].notes().filter(Boolean);
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    // Đo trước phần ghi chú để biết ảnh cao bao nhiêu
    ctx.font = `500 34px ${FONT}`;
    const noteLines = notes.map((n) => wrap(ctx, n, W - PAD * 2 - 56));
    const notesH = noteLines.flat().length * 50;
    const footH = 200;
    const top = 312;
    canvas.width = W;
    canvas.height = top + models.length * (rowH + gap) + 36 + notesH + 48 + footH;

    ctx.fillStyle = '#fff';
    ctx.fillRect(0, 0, W, canvas.height);
    if (logo) ctx.drawImage(logo, PAD, 64, 360, (360 * logo.naturalHeight) / logo.naturalWidth);
    const mark = KINDS[kind].logo();
    if (mark) ctx.drawImage(mark, W - PAD - 132, 40, 132, 132);

    ctx.textBaseline = 'alphabetic';

    ctx.fillStyle = COLORS.text;
    fit(ctx, KINDS[kind].title, 700, 68, W - PAD * 2 - 132 - 24); // chừa chỗ cho logo hãng ở góc phải
    ctx.fillText(KINDS[kind].title, PAD, 214);
    ctx.fillStyle = COLORS.accent;
    ctx.font = `500 28px ${FONT}`;
    const date = `Ngày ${new Date().toLocaleDateString('vi-VN')}`;
    const dateW = ctx.measureText(date).width;
    fit(ctx, title, 700, 42, W - PAD * 2 - dateW - 24);
    ctx.fillText(title, PAD, 272);
    ctx.fillStyle = COLORS.muted;
    ctx.font = `500 28px ${FONT}`;
    ctx.textAlign = 'right';
    ctx.fillText(date, W - PAD, 272);
    ctx.textAlign = 'left';

    let y = top;
    for (const m of models) {
      roundRect(ctx, PAD, y, W - PAD * 2, rowH, 28, COLORS.soft);
      const left = PAD + 36;
      const right = W - PAD - 36;
      // Giá bên phải
      ctx.textAlign = 'right';
      let priceW = 0;
      if (m.options.length === 1) {
        ctx.fillStyle = COLORS.text;
        ctx.font = `700 54px ${FONT}`;
        const text = money(m.options[0].price);
        priceW = ctx.measureText(text).width;
        ctx.fillText(text, right, y + rowH / 2 + 19);
        if (m.options[0].label) {
          ctx.fillStyle = COLORS.muted;
          ctx.font = `500 26px ${FONT}`;
          ctx.fillText(m.options[0].label, right, y + rowH / 2 + 56);
        }
      } else if (m.options.length) {
        ctx.font = `700 34px ${FONT}`;
        const lineH = Math.min(44, (rowH - 30) / m.options.length);
        m.options.forEach((o, i) => {
          const text = `${o.label ? `${o.label}  ` : ''}${money(o.price)}`;
          priceW = Math.max(priceW, ctx.measureText(text).width);
          ctx.fillStyle = COLORS.text;
          ctx.fillText(text, right, y + rowH / 2 + 12 + (i - (m.options.length - 1) / 2) * lineH);
        });
      } else {
        ctx.fillStyle = COLORS.muted;
        ctx.font = `600 34px ${FONT}`;
        const text = 'Nhắn để báo giá';
        priceW = ctx.measureText(text).width;
        ctx.fillText(text, right, y + rowH / 2 + 12);
      }
      // Tên máy bên trái, dưới là dung lượng pin hoặc loại màn
      ctx.textAlign = 'left';
      const room = right - left - priceW - 28;
      ctx.fillStyle = COLORS.text;
      fit(ctx, m.name, 700, 44, room);
      ctx.fillText(m.name, left, m.sub ? y + 66 : y + rowH / 2 + 16);
      if (m.sub) {
        ctx.fillStyle = COLORS.muted;
        fit(ctx, m.sub, 500, 30, room);
        ctx.fillText(m.sub, left, y + 112);
      }
      y += rowH + gap;
    }

    y += 36;
    ctx.font = `500 34px ${FONT}`;
    ctx.fillStyle = COLORS.text;
    noteLines.forEach((lines) => lines.forEach((line, i) => {
      y += 50;
      if (i === 0) check(ctx, PAD, y);
      ctx.fillStyle = COLORS.text;
      ctx.fillText(line, PAD + 56, y);
    }));

    // Chân ảnh: cách liên hệ
    const footY = canvas.height - footH;
    ctx.fillStyle = COLORS.accent;
    ctx.fillRect(0, footY, W, footH);
    ctx.fillStyle = '#fff';
    ctx.textAlign = 'center';
    ctx.font = `700 48px ${FONT}`;
    ctx.fillText('Zalo / Gọi: 09 3330 9192 (Trọng)', W / 2, footY + 86);
    ctx.font = `500 30px ${FONT}`;
    ctx.fillText('Happyphone · Thôn Nghĩa Tân, xã Hàm Tân · 9h30 – 20h00', W / 2, footY + 142);
    return canvas;
  }

  function message(models, title) {
    const lines = models.map((m) => `• ${m.name}: ${m.options.length ? m.options.map((o) => `${o.label ? `${o.label} ` : ''}${money(o.price)}`).join(' / ') : 'nhắn để báo giá'}`);
    const after = kind === 'pin'
      ? `${data.warranty}.${data.note ? ` ${data.note}` : ''}`
      : `Màn Tiger Soft OLED (OLED tấm nền dẻo). ${data.screens.warranty}. Thay khoảng 30 phút.`;
    return [
      `${KINDS[kind].title} ${title} (đã gồm công thay):`,
      ...lines,
      after,
      'Shop báo giá trước, mình đồng ý mới thay. Thay tại thôn Nghĩa Tân, xã Hàm Tân, mở cửa 9h30 – 20h00.',
      `Bảng giá đủ các đời máy: ${location.origin}/sua-chua`,
    ].join('\n');
  }

  // Đổi dịch vụ: giữ đúng dòng máy đang chọn nếu dịch vụ kia cũng có
  function choose(next) {
    kind = next;
    groups = group(KINDS[kind].models());
    $('quote-title').textContent = kind === 'pin' ? 'Báo giá thay pin cho khách' : 'Báo giá thay màn hình cho khách';
    const keep = groups.has(chosen.group) ? chosen.group : '';
    const model = keep && groups.get(keep).some((m) => m.name === chosen.model) ? chosen.model : '';
    if (keep) pick(keep, model);
    else {
      chosen = { group: '', model: '' };
      $('quote-result').hidden = true;
      $('quote-done').textContent = '';
      renderChips();
    }
  }

  async function pick(key, model) {
    chosen = { group: key, model };
    renderChips();
    $('quote-done').textContent = '';
    const models = model ? groups.get(key).filter((m) => m.name === model) : groups.get(key);
    const title = model || `Dòng ${label(key)}`;
    const canvas = draw(models, title);
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, 'image/png'));
    const name = `bao-gia-${KINDS[kind].file}-${(model || label(key)).toLowerCase().replace(/[^a-z0-9]+/g, '-')}.png`;
    picture = { blob, name, text: message(models, model || `dòng ${label(key)}`) };
    const url = URL.createObjectURL(blob);
    const img = $('quote-image');
    if (img.src.startsWith('blob:')) URL.revokeObjectURL(img.src);
    img.src = url;
    $('quote-save').href = url;
    $('quote-save').download = name;
    $('quote-result').hidden = false;
  }

  /* ---------- Gửi ---------- */

  const done = (text) => {
    $('quote-done').textContent = text;
  };

  async function sendImage() {
    if (!picture) return;
    const file = new File([picture.blob], picture.name, { type: 'image/png' });
    if (canShareFile) {
      try {
        await navigator.share({ files: [file] });
        done('Đã gửi ảnh.');
      } catch (error) {
        if (error.name !== 'AbortError') done('Máy này chưa gửi thẳng được, bạn bấm “Tải ảnh về máy” rồi gửi qua Zalo nhé.');
      }
      return;
    }
    try {
      await navigator.clipboard.write([new ClipboardItem({ 'image/png': picture.blob })]);
      done(`Đã chép ảnh. Mở Zalo, bấm vào ô chat của khách rồi dán (${/Mac|iPhone|iPad/.test(navigator.platform) ? '⌘+V' : 'Ctrl+V'}).`);
    } catch {
      $('quote-save').click();
      done('Đã tải ảnh về máy, bạn gửi ảnh này qua Zalo nhé.');
    }
  }

  async function copyText() {
    if (!picture) return;
    try {
      await navigator.clipboard.writeText(picture.text);
      done('Đã chép tin nhắn. Mở Zalo rồi dán vào ô chat của khách.');
    } catch {
      done('Chưa chép được, bạn thử lại nhé.');
    }
  }

  $('quote-share').textContent = canShareFile ? 'Gửi ảnh qua Zalo' : 'Chép ảnh để dán vào Zalo';
  $('quote-share').addEventListener('click', sendImage);
  $('quote-text').addEventListener('click', copyText);

  // Ảnh không tải được thì vẫn vẽ báo giá, chỉ thiếu logo
  const loadImage = (src) => new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = () => resolve(null);
    img.src = src;
  });

  async function load() {
    try {
      const res = await fetch('/api/bao-gia');
      if (!res.ok) throw new Error();
      data = await res.json();
      groups = group(KINDS[kind].models());
      // Chờ phông chữ và logo để ảnh vẽ đúng ngay lần đầu
      await Promise.all([
        document.fonts?.load(`700 40px ${FONT}`, 'Giá thay pin ắ'),
        document.fonts?.load(`500 40px ${FONT}`, 'Giá thay pin ắ'),
        loadImage('/images/logo.png').then((img) => { logo = img; }),
        loadImage('/images/molithor-logo.webp').then((img) => { brand = img; }),
        loadImage('/images/tiger-logo.jpg').then((img) => { tiger = img; }),
      ]);
      $('quote-error').textContent = '';
      renderChips();
    } catch {
      $('quote-error').textContent = 'Chưa tải được bảng giá, bạn tải lại trang nhé.';
    }
  }

  return { load };
})();
