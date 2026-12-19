// Trang So sánh 2 máy: chọn máy khác ở ô đầu cột thì mở lại trang với cặp máy mới.
document.querySelectorAll('.compare-pick select').forEach((select) => {
  select.addEventListener('change', () => {
    const ids = [...document.querySelectorAll('.compare-pick select')].map((s) => s.value);
    if (ids[0] === ids[1]) return;
    location.href = `/so-sanh?may=${ids.join(',')}`;
  });
});
