// Đầu trang và chân trang dùng chung cho mọi trang công khai của website.
// Muốn đổi số điện thoại, giờ mở cửa, địa chỉ hay link Google Maps thì sửa một chỗ ở đây.

// Định vị chính xác của shop tại Thôn Nghĩa Tân, xã Hàm Tân. Khi ghim Google Business Profile mới duyệt xong, chỉ cần thay dòng MAPS_URL này.
export const MAPS_URL = 'https://maps.app.goo.gl/URHRFyNfYdSTi1DL9';
export const MAPS_GEO = { latitude: 10.801068, longitude: 107.719261 };

const MENU = [
  ['/', 'Giới thiệu'],
  ['/sua-chua', 'Sửa chữa'],
  ['/san-pham', 'Sản phẩm'],
  ['/kien-thuc', 'Chia sẻ<span class="menu-more"> kiến thức</span>'],
];

export function renderHeader(active = '', exact = true) {
  const links = MENU.map(([href, label]) => {
    const on = href === active;
    const attrs = on ? ` class="active"${exact ? ' aria-current="page"' : ''}` : '';
    return `          <a href="${href}"${attrs}>${label}</a>`;
  }).join('\n');
  return `  <div class="topbar">
    <div class="container">
      <span>Trao niềm vui - Nhận niềm tin</span>
      <a href="tel:0933309192" aria-label="Gọi 09 3330 9192">09 3330 9192</a>
    </div>
  </div>
  <header>
    <div class="container">
      <nav>
        <a href="/" class="logo"><img src="/images/logo.png" width="589" height="90" alt="Happyphone"></a>
        <div class="menu">
${links}
        </div>
      </nav>
    </div>
  </header>`;
}

export const FOOTER = `  <footer>
    <div class="container">
      <div class="foot">
        <div>
          <h2>Happyphone</h2>
          <p>Thôn Nghĩa Tân, xã Hàm Tân, tỉnh Lâm Đồng</p>
          <p>Mở cửa 8h00 – 20h00</p>
          <a href="${MAPS_URL}" target="_blank" rel="noopener">Xem đường đi trên Google Maps</a>
        </div>
        <div>
          <h2>Liên hệ</h2>
          <a href="tel:0933309192">Gọi 09 3330 9192</a>
          <a href="https://zalo.me/0933309192" target="_blank" rel="noopener">Nhắn Zalo</a>
          <a href="https://m.me/molithorhcm" target="_blank" rel="noopener">Nhắn Facebook</a>
        </div>
        <div>
          <h2>Xem thêm</h2>
          <a href="/">Giới thiệu</a>
          <a href="/sua-chua">Sửa chữa</a>
          <a href="/san-pham">Sản phẩm</a>
          <a href="/kien-thuc">Chia sẻ kiến thức</a>
          <a href="/bao-hanh">Chính sách bảo hành</a>
          <a href="https://www.facebook.com/happyphone.com.vn" target="_blank" rel="noopener">Fanpage Happy Phone</a>
          <a href="https://www.tiktok.com/@pinmolithorhcm" target="_blank" rel="noopener">TikTok Pin Molithor</a>
          <a href="https://www.youtube.com/@molithorhcm" target="_blank" rel="noopener">YouTube Pin Molithor</a>
        </div>
      </div>
      <p class="legal">© 2026 Happyphone · Trao niềm vui - Nhận niềm tin<br>Happyphone là cửa hàng độc lập. iPhone là thương hiệu của Apple Inc.</p>
    </div>
  </footer>`;

// Mã Meta Pixel chính thức (chỉ chèn khi chủ shop đã nhập mã Pixel hợp lệ trong /quan-ly)
function pixelSnippet(pixelId) {
  if (!pixelId || !/^\d{10,20}$/.test(pixelId)) return '';
  return `  <script>!function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');fbq('init','${pixelId}');fbq('track','PageView');</script>\n`;
}

export function withLayout(page, active = '', exact = true, pixelId = '') {
  const snippet = pixelSnippet(pixelId);
  const out = page
    .replace('  <!-- HEADER -->', () => renderHeader(active, exact))
    .replace('  <!-- FOOTER -->', () => FOOTER)
    .replaceAll('{{MAPS_URL}}', () => MAPS_URL);
  return snippet ? out.replace('</head>', () => `${snippet}</head>`) : out;
}
