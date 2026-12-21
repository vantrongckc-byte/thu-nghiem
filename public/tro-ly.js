// Khung chat với trợ lý AI ở góc màn hình. Phần trả lời nằm ở src/chat.js.
(() => {
  const STORE = 'tro-ly';
  const ZALO = 'https://zalo.me/0933309192';
  const HELLO = 'Chào bạn, mình là trợ lý AI của Happyphone. Bạn cần hỏi về sửa máy, thay pin hay mua máy?';
  const IDEAS = ['Đang bán máy nào?', 'Thay pin mất bao lâu?', 'Máy rơi vào nước phải làm sao?'];

  document.body.insertAdjacentHTML('beforeend', `
    <button type="button" class="chat-open" aria-expanded="false" aria-controls="tro-ly">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3.5c-5 0-9 3.3-9 7.5 0 2.4 1.3 4.5 3.4 5.9-.1 1.2-.6 2.3-1.4 3.2 1.8-.1 3.4-.7 4.7-1.8.7.1 1.5.2 2.3.2 5 0 9-3.3 9-7.5s-4-7.5-9-7.5Z"/></svg>
      <span>Hỏi trợ lý AI</span>
    </button>
    <section class="chat" id="tro-ly" role="dialog" aria-label="Trợ lý AI của Happyphone" hidden>
      <div class="chat-head">
        <img src="/images/icon.png" width="34" height="34" alt="">
        <div><strong>Trợ lý Happyphone</strong><span>Trả lời tự động bằng AI</span></div>
        <button type="button" class="chat-close" aria-label="Đóng khung chat"></button>
      </div>
      <div class="chat-log" role="log" aria-live="polite" tabindex="0" aria-label="Nội dung trò chuyện"></div>
      <div class="chat-lead">
        <button type="button" class="chat-lead-toggle" aria-expanded="false">Để lại SĐT Zalo, anh Trọng nhắn trực tiếp</button>
        <form class="chat-lead-form" hidden>
          <input name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="16" placeholder="Nhập SĐT Zalo của bạn" aria-label="Số điện thoại Zalo" required>
          <input name="website" class="trap" tabindex="-1" autocomplete="off" aria-hidden="true">
          <button type="submit">Gửi</button>
        </form>
        <p class="chat-lead-note" role="status"></p>
      </div>
      <form class="chat-form">
        <input name="q" maxlength="500" autocomplete="off" enterkeyhint="send" placeholder="Nhập câu hỏi của bạn" aria-label="Câu hỏi của bạn">
        <button type="submit" aria-label="Gửi"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 19V5m-6 6 6-6 6 6"/></svg></button>
      </form>
      <p class="chat-note">AI có thể trả lời sai. Giá và lịch hẹn xin xác nhận qua <a href="${ZALO}" target="_blank" rel="noopener">Zalo</a> hoặc <a href="tel:0933309192">gọi điện</a>.</p>
    </section>`);

  const opener = document.querySelector('.chat-open');
  const panel = document.getElementById('tro-ly');
  const log = panel.querySelector('.chat-log');
  const form = panel.querySelector('.chat-form');
  const leadToggle = panel.querySelector('.chat-lead-toggle');
  const leadForm = panel.querySelector('.chat-lead-form');
  const leadNote = panel.querySelector('.chat-lead-note');
  const input = form.elements.q;
  const phone = matchMedia('(max-width: 600px)');

  let messages = [];
  let busy = false;
  try {
    messages = JSON.parse(sessionStorage.getItem(STORE)) ?? [];
  } catch {}

  function bubble(kind, text = '') {
    const p = document.createElement('p');
    p.className = `chat-${kind}`;
    // Số điện thoại trong câu trả lời bấm được để mở Zalo
    text.split(/(09 ?3330 ?9192)/).forEach((part, i) => {
      if (i % 2 === 0) return p.append(part);
      const a = document.createElement('a');
      Object.assign(a, { href: ZALO, target: '_blank', rel: 'noopener', textContent: part });
      p.append(a);
    });
    log.append(p);
    log.scrollTop = log.scrollHeight;
    return p;
  }

  function showIdeas() {
    const box = document.createElement('div');
    box.className = 'chat-ideas';
    IDEAS.forEach((text) => {
      const button = document.createElement('button');
      button.type = 'button';
      button.textContent = text;
      button.addEventListener('click', () => send(text));
      box.append(button);
    });
    log.append(box);
  }

  async function send(text) {
    if (busy || !text) return;
    busy = true;
    log.querySelector('.chat-ideas')?.remove();
    bubble('me', text);
    messages.push({ role: 'user', content: text });
    const typing = bubble('ai');
    typing.classList.add('typing');
    typing.innerHTML = '<span class="chat-hide">Đang trả lời</span><i></i><i></i><i></i>';
    log.scrollTop = log.scrollHeight;

    let answer;
    let failed = false;
    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: messages.slice(-9) }),
      });
      const data = await response.json();
      failed = !response.ok;
      answer = data.reply ?? data.error;
    } catch {
      failed = true;
    }
    typing.remove();
    bubble('ai', answer || 'Mất kết nối mạng. Bạn thử lại, hoặc nhắn Zalo 09 3330 9192 nhé.');
    if (failed) {
      messages.pop();
      if (!input.value) input.value = text;
    } else {
      messages.push({ role: 'assistant', content: answer });
    }
    try {
      sessionStorage.setItem(STORE, JSON.stringify(messages.slice(-30)));
    } catch {}
    busy = false;
  }

  // Trên điện thoại, khung chat chiếm đúng phần màn hình còn lại khi bàn phím hiện lên
  function fit() {
    const view = window.visualViewport;
    const on = phone.matches && view && !panel.hidden;
    panel.style.height = on ? `${view.height}px` : '';
    panel.style.top = on ? `${view.offsetTop}px` : '';
    log.scrollTop = log.scrollHeight;
  }

  function toggle(open) {
    panel.hidden = !open;
    opener.hidden = open;
    opener.setAttribute('aria-expanded', open);
    document.documentElement.classList.toggle('chat-on', open);
    if (open && !log.childElementCount) {
      bubble('ai', HELLO);
      messages.forEach((m) => bubble(m.role === 'user' ? 'me' : 'ai', m.content));
      if (!messages.length) showIdeas();
    }
    fit();
    // Điện thoại không tự bật bàn phím, để khách đọc lời chào và câu gợi ý trước
    if (!open) opener.focus();
    else if (phone.matches) panel.querySelector('.chat-close').focus();
    else input.focus();
  }

  // Cuộn xuống thì nút thu lại thành hình tròn để không che chữ, về đầu trang thì hiện đủ tên
  const shrink = () => opener.classList.toggle('small', scrollY > 40);
  addEventListener('scroll', shrink, { passive: true });
  shrink();

  opener.addEventListener('click', () => toggle(true));
  panel.querySelector('.chat-close').addEventListener('click', () => toggle(false));
  panel.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') toggle(false);
  });
  form.addEventListener('submit', (event) => {
    event.preventDefault();
    const text = input.value.trim();
    if (busy || !text) return;
    input.value = '';
    send(text);
  });

  leadToggle.addEventListener('click', () => {
    const showForm = leadForm.hidden;
    leadForm.hidden = !showForm;
    leadToggle.setAttribute('aria-expanded', String(showForm));
    leadNote.textContent = '';
    if (showForm) leadForm.elements.phone.focus();
  });

  leadForm.addEventListener('submit', async (event) => {
    event.preventDefault();
    const raw = leadForm.elements.phone.value;
    if (!/^\+?[\d\s.()-]{9,16}$/.test(raw.trim())) {
      leadNote.textContent = 'Bạn nhập số điện thoại giúp mình nhé.';
      leadForm.elements.phone.focus();
      return;
    }
    const btn = leadForm.querySelector('button');
    const lastAsk = [...messages].reverse().find((m) => m.role === 'user')?.content || '';
    const need = lastAsk ? `Trợ lý AI: ${lastAsk.slice(0, 140)}` : 'Tư vấn qua trợ lý AI';
    btn.disabled = true;
    leadNote.classList.remove('is-ok');
    leadNote.textContent = 'Đang gửi…';
    try {
      const res = await fetch('/api/goi-lai', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          phone: raw,
          product: document.querySelector('article.detail[data-id]')?.dataset.id,
          need,
          link: location.pathname,
          website: leadForm.elements.website.value,
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) throw new Error(data.error || 'Gửi chưa được, bạn thử lại nhé.');
      leadForm.elements.phone.value = '';
      leadForm.hidden = true;
      leadToggle.setAttribute('aria-expanded', 'false');
      leadNote.classList.add('is-ok');
      leadNote.textContent = 'Đã gửi số Zalo! Anh Trọng sẽ nhắn tư vấn cho bạn sớm nhé.';
      window.fbq?.('track', 'Lead', { content_name: 'Trợ lý AI' });
    } catch (error) {
      leadNote.textContent = error.message.startsWith('Failed') ? 'Mạng đang chập chờn, bạn thử lại nhé.' : error.message;
    } finally {
      btn.disabled = false;
    }
  });

  window.visualViewport?.addEventListener('resize', fit);
  window.visualViewport?.addEventListener('scroll', fit);
})();
