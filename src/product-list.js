// Tạo HTML danh sách sản phẩm cho trang /san-pham
const escapes = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
const esc = (value) => String(value).replace(/[&<>"']/g, (c) => escapes[c]);

const price = (p) => (p.price === null ? 'Liên hệ' : `${p.price.toLocaleString('vi-VN')}đ`);

const chatButtons = (zaloText, facebookText) => `<a class="btn" href="https://zalo.me/0933309192" target="_blank" rel="noopener">${zaloText}</a>
            <a class="btn btn-outline" href="https://m.me/molithorhcm" target="_blank" rel="noopener">${facebookText}</a>`;

// Mô tả dài được thu gọn trên điện thoại, bấm "Xem thêm" để đọc hết
function description(text) {
  if (!text) return '';
  const long = text.length > 60 || text.includes('\n');
  return `<p class="description${long ? ' long' : ''}">${esc(text)}</p>${long ? `
            <button type="button" class="more" aria-expanded="false">Xem thêm</button>` : ''}`;
}

function card(p) {
  const specs = [p.storage, p.color, p.condition, p.battery !== null && `Pin ${p.battery}%`].filter(Boolean);
  const photos = p.images.length
    ? p.images.map((url, i) => `<img src="${esc(url)}" alt="${esc(p.name)} – ảnh ${i + 1}" loading="lazy">`).join('')
    : '<img class="no-photo" src="/images/iphone-back.svg" alt="Chưa có ảnh">';

  return `
        <li class="product${p.sold ? ' sold' : ''}" id="may-${esc(p.id)}" data-sold="${p.sold}" data-id="${esc(p.id)}">
          <div class="photos-wrap">
            <div class="photos"${p.images.length > 1 ? ` tabindex="0" role="group" aria-label="Ảnh ${esc(p.name)}, vuốt ngang để xem thêm"` : ''}>${photos}</div>
            <span class="badge">${p.sold ? 'Đã bán' : 'Còn hàng'}</span>
            ${p.images.length > 1 ? `<span class="photo-count">1/${p.images.length}</span>` : ''}
          </div>
          <div class="product-body">
            <h2>${esc(p.name)}</h2>
            <p class="specs">${specs.map(esc).join(' · ')}</p>
            ${description(p.description)}
            <p class="price">${price(p)}</p>
            ${p.sold ? '' : chatButtons('<span class="wide">Hỏi mua qua </span>Zalo', '<span class="wide">Nhắn </span>Facebook')}
          </div>
        </li>`;
}

export function renderProducts(products) {
  if (!products.length) {
    return `
      <div class="empty">
        <p>Danh sách máy đang được cập nhật. Bạn nhắn Zalo hoặc Facebook để hỏi máy đang có nhé.</p>
        <div class="actions contact-actions">${chatButtons('Zalo', 'Facebook')}</div>
      </div>`;
  }
  const sold = products.filter((p) => p.sold).length;
  return `
      <div class="filters" role="group" aria-label="Lọc sản phẩm">
        <button type="button" data-filter="all" aria-pressed="true">Tất cả (${products.length})</button>
        <button type="button" data-filter="false" aria-pressed="false">Còn hàng (${products.length - sold})</button>
        <button type="button" data-filter="true" aria-pressed="false">Đã bán (${sold})</button>
      </div>
      <ul class="products">${products.map(card).join('')}
      </ul>
      <p class="empty" id="no-match" hidden>Hiện không có máy nào trong mục này.</p>`;
}

// Dải máy còn hàng ở trang giới thiệu, vuốt ngang để xem. Không còn máy nào thì ẩn cả phần này.
export function renderStrip(products) {
  const available = products.filter((p) => !p.sold).slice(0, 8);
  if (!available.length) return '';
  return `    <section class="now">
      <div class="container">
        <div class="now-head">
          <h2>Máy đang bán</h2>
          <a href="/san-pham" class="go">Xem tất cả</a>
        </div>
        <ul class="strip">${available.map((p) => `
          <li><a href="/san-pham#may-${esc(p.id)}">
            <span class="thumb"><img src="${esc(p.images[0] ?? '/images/iphone-back.svg')}"${p.images.length ? '' : ' class="no-photo"'} alt=""></span>
            <h3>${esc(p.name)}</h3>
            <p>${[p.storage, p.color].filter(Boolean).map(esc).join(' · ')}</p>
            <strong>${price(p)}</strong>
          </a></li>`).join('')}
        </ul>
      </div>
    </section>
`;
}
