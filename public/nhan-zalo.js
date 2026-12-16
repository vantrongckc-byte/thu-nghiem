// Nút Zalo có kèm tin nhắn soạn sẵn (data-message). Zalo không cho website điền chữ vào khung chat,
// nên tin nhắn được chép sẵn, khách mở Zalo lên chỉ cần dán rồi gửi.
(() => {
  const dialog = document.createElement('dialog');
  dialog.className = 'zalo-note';
  dialog.innerHTML = `
    <div class="zalo-top">
      <svg viewBox="0 0 48 48" aria-hidden="true"><circle cx="24" cy="24" r="24"/><path d="M14 25l7 7 14-15"/></svg>
      <h2></h2>
      <button type="button" aria-label="Đóng">×</button>
    </div>
    <div class="zalo-body">
      <p class="zalo-message"></p>
      <p class="zalo-how"></p>
      <div class="zalo-demo" aria-hidden="true"><b></b><span>Tin nhắn</span></div>
      <a class="btn" target="_blank" rel="noopener">Mở Zalo để dán</a>
    </div>`;
  document.body.append(dialog);
  const $ = (selector) => dialog.querySelector(selector);
  const message = $('.zalo-message');
  // iPad tự nhận là máy Mac nên phải xem thêm màn hình cảm ứng
  const ipad = /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
  const computer = !ipad && !/Android|iPhone|iPad/i.test(navigator.userAgent);
  $('.zalo-demo b').textContent = computer ? 'Ctrl + V' : 'Dán';

  // Cách chép cũ, dành cho trình duyệt nằm trong ứng dụng Facebook
  function oldCopy() {
    const selection = getSelection();
    selection.selectAllChildren(message);
    const done = document.execCommand('copy');
    if (done) selection.removeAllRanges();
    return done;
  }

  async function copy() {
    let done = false;
    try {
      await navigator.clipboard.writeText(message.textContent);
      done = true;
    } catch {
      done = oldCopy();
    }
    dialog.classList.toggle('copied', done);
    $('h2').textContent = done ? 'Đã chép tin nhắn!' : 'Bạn chép tin nhắn này';
    $('.zalo-how').innerHTML = `${done ? '' : 'Bấm giữ đoạn trên để chép. '}Vào Zalo, ${computer ? 'bấm vào ô chat rồi nhấn <b>Ctrl + V</b>' : 'bấm giữ ô chat rồi chọn <b>Dán</b>'}`;
  }

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-message]');
    if (!link) return;
    event.preventDefault();
    message.textContent = link.dataset.message;
    $('a').href = link.href;
    dialog.showModal();
    $('a').focus();
    copy();
  }, true);

  $('a').addEventListener('click', () => dialog.close());
  $('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
})();
