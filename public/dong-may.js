// Trang tìm hiểu dòng máy: ảnh đầu trang đủ ngang (như ảnh 16:9) thì cắt kín khung 4:3.
// Ảnh dọc hoặc vuông giữ nguyên trọn máy, hai bên là nền mờ, để không cắt mất máy và tay.
document.querySelectorAll('.model-photo .photo').forEach((frame) => {
  const image = frame.querySelector('img:not(.backdrop)');
  const fit = () => {
    if (image.naturalWidth / image.naturalHeight >= 1.3) frame.classList.add('fill');
  };
  if (image.complete) fit();
  else image.addEventListener('load', fit, { once: true });
});
