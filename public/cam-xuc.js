// Nút cảm xúc ở trang từng máy (src/reactions.js). Mỗi người một cảm xúc cho mỗi máy:
// bấm để thả, bấm lại để bỏ, bấm cái khác để đổi. Trình duyệt nhớ một mã ngẫu nhiên và cảm xúc đã chọn
// (không phải thông tin cá nhân) để lần sau vào lại vẫn thấy mình đã thả gì.
(() => {
  const bar = document.querySelector('.reactions');
  const id = bar?.closest('[data-id]')?.dataset.id;
  if (!id) return;
  const buttons = [...bar.querySelectorAll('[data-kind]')];
  const note = bar.querySelector('.reaction-note');
  const KEY = 'cam-xuc';

  let saved = {};
  try {
    saved = JSON.parse(localStorage.getItem(KEY)) || {};
  } catch { /* trình duyệt chặn lưu: vẫn thả được, chỉ không nhớ lần sau */ }
  saved.picks ??= {};
  saved.reactor ??= crypto.randomUUID?.() ?? Array.from(crypto.getRandomValues(new Uint8Array(16)), (b) => b.toString(16).padStart(2, '0')).join('');
  const remember = () => {
    try {
      localStorage.setItem(KEY, JSON.stringify(saved));
    } catch { /* như trên */ }
  };

  const count = (button) => Number(button.querySelector('b').textContent) || 0;
  const show = (counts, mine) => {
    for (const button of buttons) {
      const n = counts[button.dataset.kind] || 0;
      button.querySelector('b').textContent = n || '';
      button.setAttribute('aria-pressed', String(button.dataset.kind === mine));
    }
  };
  const current = () => Object.fromEntries(buttons.map((button) => [button.dataset.kind, count(button)]));

  show(current(), saved.picks[id]);
  let busy = false;

  bar.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-kind]');
    if (!button || busy) return;
    const before = current();
    const old = saved.picks[id] || '';
    const kind = button.dataset.kind === old ? '' : button.dataset.kind;
    // Đổi ngay trên màn hình cho nhanh, máy chủ trả số chính xác sau
    const guess = { ...before };
    if (old) guess[old] = Math.max(0, guess[old] - 1);
    if (kind) guess[kind] = (guess[kind] || 0) + 1;
    show(guess, kind);
    note.textContent = '';
    busy = true;
    try {
      const res = await fetch('/api/cam-xuc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ product: id, kind, reactor: saved.reactor }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Chưa thả được cảm xúc, bạn thử lại nhé.');
      if (kind) saved.picks[id] = kind;
      else delete saved.picks[id];
      remember();
      show(data.counts, kind);
    } catch (error) {
      show(before, old);
      note.textContent = error.message.startsWith('Failed') ? 'Mạng đang chập chờn, bạn thử lại nhé.' : error.message;
    } finally {
      busy = false;
    }
  });
})();
