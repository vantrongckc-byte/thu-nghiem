// Nút Zalo hoặc Facebook có kèm tin nhắn soạn sẵn (data-message) về nhu cầu của khách.
// Zalo và Messenger không cho website điền chữ vào khung chat, nên tin nhắn được chép sẵn,
// khách mở ứng dụng lên chỉ cần dán rồi gửi.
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
      <a class="btn" target="_blank" rel="noopener"></a>
    </div>`;
  document.body.append(dialog);
  const $ = (selector) => dialog.querySelector(selector);
  const message = $('.zalo-message');
  // iPad tự nhận là máy Mac nên phải xem thêm màn hình cảm ứng
  const ipad = /Macintosh/.test(navigator.userAgent) && navigator.maxTouchPoints > 1;
  const computer = !ipad && !/Android|iPhone|iPad/i.test(navigator.userAgent);
  // Máy Mac dán bằng phím Command, máy Windows bằng Ctrl
  const paste = /Mac/.test(navigator.platform || navigator.userAgent) ? '⌘ + V' : 'Ctrl + V';
  $('.zalo-demo b').textContent = computer ? paste : 'Dán';
  let app = 'Zalo';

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
    $('.zalo-how').innerHTML = `${done ? '' : 'Bấm giữ đoạn trên để chép. '}Vào ${app}, ${computer ? `bấm vào ô chat rồi nhấn <b>${paste}</b>` : 'bấm giữ ô chat rồi chọn <b>Dán</b>'}`;
  }

  document.addEventListener('click', (event) => {
    const link = event.target.closest('a[data-message]');
    if (!link) return;
    event.preventDefault();
    message.textContent = link.dataset.message;
    app = /zalo/.test(link.hostname) ? 'Zalo' : 'Messenger';
    $('a').href = link.href;
    $('a').textContent = `Mở ${app} để dán`;
    dialog.showModal();
    $('a').focus();
    copy();
  }, true);

  $('a').addEventListener('click', () => dialog.close());
  $('button').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (event) => { if (event.target === dialog) dialog.close(); });
})();
