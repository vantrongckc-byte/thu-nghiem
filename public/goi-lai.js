// Ô "để lại số, shop gọi lại" ở trang từng máy và bảng giá thay pin.
// Gửi số điện thoại kèm máy khách đang xem (data-id của trang máy) hoặc nhu cầu soạn sẵn (data-need của ô).
document.addEventListener('submit', async (event) => {
  const form = event.target.closest('form.callback');
  if (!form) return;
  event.preventDefault();
  const note = form.querySelector('.callback-note');
  const button = form.querySelector('button');
  const phone = form.elements.phone.value;
  if (!/^\+?[\d\s.()-]{9,16}$/.test(phone.trim())) {
    note.textContent = 'Bạn nhập số điện thoại giúp mình nhé.';
    form.elements.phone.focus();
    return;
  }
  button.disabled = true;
  note.textContent = 'Đang gửi…';
  try {
    const res = await fetch('/api/goi-lai', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone,
        product: form.closest('[data-id]')?.dataset.id,
        need: form.dataset.need,
        website: form.elements.website.value,
      }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Gửi chưa được, bạn thử lại nhé.');
    form.classList.add('sent');
    note.textContent = 'Shop đã nhận số của bạn, sẽ gọi lại sớm nhé!';
    form.elements.phone.value = '';
  } catch (error) {
    note.textContent = error.message.startsWith('Failed') ? 'Mạng đang chập chờn, bạn thử lại nhé.' : error.message;
  } finally {
    button.disabled = false;
  }
});
