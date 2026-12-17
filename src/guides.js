// Trang tìm hiểu từng dòng máy, bố cục giống trang giới thiệu sản phẩm của hãng (views/dong-may.html).
// Thêm dòng máy mới: thêm một mục vào GUIDES. Thông số phải lấy từ trang của hãng hoặc Wikipedia, ghi nguồn ở `source`.
// `photo`: ảnh máy đã tách nền (giữ bàn tay), làm từ ảnh máy của shop bằng .claude/skills/dang-bai-fanpage/tach-nen.swift.
// Chữ trong các mục do mình viết sẵn (không lấy từ người dùng) nên được phép chứa thẻ HTML đơn giản như <br>.

const ZALO = 'https://zalo.me/0933309192';

export const GUIDES = [
  {
    path: '/iphone-air',
    model: 'iPhone Air',
    match: /^iphone air\b/i,
    photo: ['/images/dong-may/iphone-air.jpg', 1085, 1136],
    description: 'iPhone Air mỏng 5,64 mm, nặng 165 g, chip A19 Pro, màn 6,5 inch 120Hz. Thông số, điểm cần lưu ý trước khi mua và máy đang có tại Happyphone, xã Hàm Tân.',
    share: 'Mỏng 5,64 mm, nặng 165 g, chip A19 Pro. Xem thông số và máy đang có tại shop.',
    lead: 'Mỏng chỉ 5,64 mm, nặng 165 g.<br>Bên trong là chip A19 Pro của dòng Pro.',
    highlights: [
      ['5,64 mm', 'iPhone mỏng nhất lúc ra mắt, mỏng hơn cả iPhone 6.'],
      ['165 g', 'Nhẹ hơn iPhone 17 (177 g) dù màn hình lớn hơn.'],
      ['6,5 inch', 'Màn OLED ProMotion 120Hz, có chế độ luôn bật.'],
      ['A19 Pro', 'Chip dòng Pro, RAM 12 GB, chơi game và dùng AI mượt.'],
      ['48MP', 'Camera Fusion, zoom 2x chất lượng quang học.'],
      ['IP68', 'Chống nước ở độ sâu 6 m trong 30 phút.'],
    ],
    design: {
      title: 'Mỏng đến mức phải cầm mới tin',
      text: 'Khung titan, mặt trước Ceramic Shield 2 và mặt lưng Ceramic Shield. Phần dày nhất là cụm camera ở trên cùng, thân máy còn lại chỉ 5,64 mm.',
      colors: [['#d3e9f7', 'Xanh da trời'], ['#fffaf4', 'Vàng nhạt'], ['#fefefe', 'Trắng mây'], ['#262631', 'Đen không gian']],
      compare: {
        title: 'Độ dày thân máy',
        unit: 'mm',
        rows: [['iPhone Air', 5.64], ['iPhone 13', 7.65], ['iPhone 17', 7.95], ['iPhone 17 Pro', 8.75]],
      },
    },
    sections: [
      {
        id: 'camera',
        nav: 'Camera',
        title: 'Một camera, làm được hai việc',
        facts: [
          ['48MP Fusion', 'Ống kính 26 mm, khẩu f/1.6, chống rung quang học. Ảnh nét tới 48MP.'],
          ['Zoom 2x', 'Lấy phần giữa cảm biến 48MP nên ảnh 2x (12MP) đạt chất lượng tương đương zoom quang.'],
          ['Camera trước 18MP', 'Center Stage tự mở rộng khung khi chụp nhóm, quay video chống rung tốt.'],
        ],
      },
      {
        id: 'hieu-nang',
        nav: 'Hiệu năng và pin',
        title: 'Mạnh như dòng Pro, pin dùng cả ngày',
        facts: [
          ['Chip A19 Pro', 'CPU 6 nhân, GPU 5 nhân, RAM 12 GB. Kèm chip mạng N1 (Wi‑Fi 7) và modem C1X do Apple tự làm.'],
          ['Tới 27 giờ', 'Thời gian xem video theo Apple công bố. Gắn thêm pin MagSafe riêng của iPhone Air thì tới 40 giờ.'],
          ['50% trong 30 phút', 'Sạc nhanh bằng củ 20W trở lên (không kèm trong hộp). Sạc không dây MagSafe tới 20W.'],
        ],
      },
    ],
    caveats: {
      note: 'Máy mỏng nên Apple lược bớt vài thứ. Shop ghi rõ để bạn chọn đúng máy.',
      facts: [
        ['Chỉ dùng eSIM', 'Không có khe SIM thường. Bạn mang CCCD ra cửa hàng nhà mạng để đổi sang eSIM, dùng được 2 eSIM cùng lúc.'],
        ['1 camera sau', 'Không có ống kính góc siêu rộng như iPhone 17 hay 17 Pro.'],
        ['1 loa ngoài', 'Âm thanh mono, trong khi iPhone 17 và 17 Pro có 2 loa.'],
        ['Pin 3.149 mAh', 'Pin nhỏ vì máy mỏng. Dùng nặng cả ngày thì nên mua kèm pin MagSafe.'],
        ['Cổng USB‑C 2.0', 'Chép dữ liệu bằng dây chậm hơn bản Pro, sạc vẫn nhanh.'],
      ],
    },
    faq: [
      ['Đang dùng SIM thường thì chuyển sang iPhone Air thế nào?', 'Bạn mang CCCD ra cửa hàng của nhà mạng (Viettel, VinaPhone, MobiFone…) để đổi sang eSIM, giữ nguyên số điện thoại. Nhà mạng sẽ cài eSIM vào máy cho bạn.'],
      ['iPhone Air có chống nước không?', 'Có, đạt chuẩn IP68: ngâm ở độ sâu tối đa 6 m trong 30 phút. Bạn vẫn không nên cố ý ngâm máy hay mang đi bơi, vì nước vào máy không được bảo hành.'],
      ['Pin iPhone Air có đủ dùng cả ngày không?', 'Apple công bố xem video tới 27 giờ. Dùng bình thường (lướt mạng, nhắn tin, gọi điện) thì đủ một ngày. Nếu bạn chơi game hay quay video nhiều, nên mua thêm pin MagSafe.'],
      ['Máy mỏng như vậy có dễ cong không?', 'Máy dùng khung titan và kính Ceramic Shield ở cả hai mặt. Bạn nên dùng ốp lưng như với mọi điện thoại khác để tránh rơi vỡ.'],
    ],
    source: 'Thông số theo trang thông số kỹ thuật của Apple và Wikipedia, cập nhật ngày 17/12/2026.',
  },
  {
    path: '/oppo-find-x9s',
    model: 'Oppo Find X9s',
    match: /^oppo find x9s\b(?!\s*pro)/i,
    photo: ['/images/dong-may/oppo-find-x9s.jpg', 490, 717],
    description: 'Oppo Find X9s pin 7.025 mAh, sạc nhanh 80W, ba camera 50MP có zoom quang 3x, chip Dimensity 9500s. Thông số, điểm cần lưu ý và máy đang có tại Happyphone, xã Hàm Tân.',
    share: 'Pin 7.025 mAh, ba camera 50MP zoom quang 3x, chip Dimensity 9500s. Xem thông số và máy đang có tại shop.',
    lead: 'Pin 7.025 mAh trong thân máy dày 7,99 mm.<br>Ba camera 50MP, zoom quang học 3x.',
    highlights: [
      ['7.025 mAh', 'Pin rất lớn, dùng thoải mái cả ngày dài.'],
      ['80W', 'Sạc nhanh SUPERVOOC khi dùng củ sạc 80W của Oppo.'],
      ['3x', 'Camera tele 50MP zoom quang học 3x, có chống rung quang học.'],
      ['6,59 inch', 'Màn AMOLED 120Hz, độ sáng tới 1.800 nit ngoài trời.'],
      ['Dimensity 9500s', 'Chip 3 nm, RAM 12 GB LPDDR5X, bộ nhớ UFS 4.1.'],
      ['IP68 · IP69', 'Chống bụi, chống ngâm nước và tia nước áp lực cao.'],
    ],
    design: {
      title: 'Pin lớn mà máy vẫn gọn',
      text: 'Màn hình 6,59 inch, kính Gorilla Glass 7i, thân máy dày 7,99 mm và nặng 202 g. Mở khóa bằng vân tay siêu âm dưới màn hình hoặc khuôn mặt.',
      colors: [['#3b3d42', 'Xám đêm'], ['#c9c3e3', 'Tím oải hương'], ['#e8875a', 'Cam hoàng hôn']],
      compare: {
        title: 'Dung lượng pin',
        unit: 'mAh',
        rows: [['Oppo Find X9s', 7025], ['Galaxy A16 5G', 5000], ['iPhone Air', 3149]],
      },
    },
    sections: [
      {
        id: 'camera',
        nav: 'Camera',
        title: 'Ba camera 50MP, chụp xa vẫn nét',
        facts: [
          ['Chính 50MP', 'Khẩu f/1.8, chống rung quang học. Có cảm biến quang phổ giúp màu da và màu trời đúng hơn.'],
          ['Tele 50MP, zoom 3x', 'Zoom quang học 3x để chụp chân dung, chụp xa. Quay video zoom tới 18x.'],
          ['Góc rộng 50MP', 'Góc nhìn 120°, chụp phong cảnh, nhóm đông người. Camera trước 32MP.'],
        ],
      },
      {
        id: 'hieu-nang',
        nav: 'Hiệu năng và pin',
        title: 'Mạnh và sạc rất nhanh',
        facts: [
          ['Dimensity 9500s', 'Chip 3 nm, CPU 8 nhân, GPU Immortalis G925. Chơi game nặng và quay 4K 60fps thoải mái.'],
          ['12 GB RAM', 'RAM LPDDR5X, bộ nhớ UFS 4.1 bản 256 GB hoặc 512 GB.'],
          ['Sạc 80W', 'Sạc nhanh SUPERVOOC 80W. Dùng được cả sạc PPS 55W và PD 13,5W.'],
        ],
      },
    ],
    caveats: {
      note: 'Vài điểm shop ghi rõ để bạn chọn đúng máy.',
      facts: [
        ['Không sạc không dây', 'Bản Find X9s không có sạc không dây, chỉ sạc bằng dây.'],
        ['Không có thẻ nhớ', 'Không gắn thêm thẻ nhớ được, nên chọn bộ nhớ đủ dùng ngay từ đầu.'],
        ['Sạc 80W cần đúng củ', 'Muốn sạc nhanh nhất phải dùng củ và cáp SUPERVOOC 80W. Củ sạc thường thì sạc chậm hơn.'],
        ['Nặng 202 g', 'Nặng hơn các máy mỏng nhẹ vì pin lớn.'],
      ],
    },
    faq: [
      ['Oppo Find X9s dùng được 2 SIM không?', 'Được. Máy có 2 khe nano SIM và hỗ trợ eSIM, dùng tối đa 2 số cùng lúc.'],
      ['Máy có chống nước không?', 'Có, đạt chuẩn IP68 và IP69. Bạn vẫn không nên cố ý ngâm máy hay mang đi bơi, vì nước vào máy không được bảo hành.'],
      ['Pin 7.025 mAh dùng được bao lâu?', 'Dùng bình thường (lướt mạng, nhắn tin, xem video) thì thoải mái cả ngày dài. Chơi game nặng sẽ hao nhanh hơn.'],
      ['Find X9s khác Find X9s Pro thế nào?', 'Đây là hai máy khác nhau. Trang này nói về Find X9s, máy đang bán tại shop. Bạn nhắn Zalo nếu muốn shop so sánh giúp.'],
    ],
    source: 'Thông số theo trang thông số kỹ thuật của Oppo và Wikipedia, cập nhật ngày 17/12/2026.',
  },
  {
    path: '/samsung-galaxy-a16-5g',
    model: 'Samsung Galaxy A16 5G',
    match: /^samsung galaxy a16 5g\b/i,
    photo: ['/images/dong-may/samsung-galaxy-a16-5g.jpg', 878, 1200],
    description: 'Samsung Galaxy A16 5G màn 6,7 inch Super AMOLED 90Hz, pin 5.000 mAh, 6 lần nâng cấp Android. Thông số, điểm cần lưu ý và máy đang có tại Happyphone, xã Hàm Tân.',
    share: 'Màn 6,7 inch Super AMOLED, pin 5.000 mAh, 6 lần nâng cấp Android. Xem thông số và máy đang có tại shop.',
    lead: 'Màn hình lớn 6,7 inch, pin 5.000 mAh.<br>Được Samsung nâng cấp Android tới 6 lần.',
    highlights: [
      ['6,7 inch', 'Màn Super AMOLED 90Hz, xem phim và lướt mạng sướng mắt.'],
      ['5.000 mAh', 'Pin đủ dùng cả ngày, sạc nhanh 25W.'],
      ['6 lần', 'Nâng cấp Android trong 6 năm, dùng lâu vẫn được cập nhật.'],
      ['5G', 'Bắt được mạng 5G, 2 SIM.'],
      ['50MP', 'Camera chính 50MP, kèm camera góc rộng và macro.'],
      ['IP54', 'Chống bụi và chống nước bắn nhẹ.'],
    ],
    design: {
      title: 'Màn hình lớn, dễ nhìn',
      text: 'Màn hình 6,7 inch, thân máy dày 7,9 mm và nặng 200 g. Mặt lưng bóng, mở khóa bằng vân tay hoặc khuôn mặt.',
      colors: [['#e9e4c5', 'Vàng'], ['#edeeec', 'Xám nhạt'], ['#aadcd9', 'Xanh lá nhạt'], ['#444e5a', 'Xanh đen']],
      compare: {
        title: 'Kích thước màn hình',
        unit: 'inch',
        rows: [['Galaxy A16 5G', 6.7], ['Oppo Find X9s', 6.59], ['iPhone Air', 6.5]],
      },
    },
    sections: [
      {
        id: 'camera',
        nav: 'Camera',
        title: 'Camera chính 50MP cho ảnh hằng ngày',
        facts: [
          ['Chính 50MP', 'Khẩu f/1.8, chụp đủ sáng ban ngày, ảnh rõ để đăng mạng xã hội.'],
          ['Góc rộng 5MP', 'Chụp phong cảnh, nhóm đông người. Thêm camera macro 2MP chụp cận.'],
          ['Camera trước 13MP', 'Gọi video, chụp selfie. Quay video tối đa Full HD 30fps.'],
        ],
      },
      {
        id: 'hieu-nang',
        nav: 'Hiệu năng và pin',
        title: 'Đủ mượt cho nhu cầu hằng ngày',
        facts: [
          ['Dimensity 6300', 'Chip 5G 6 nm, lướt Facebook, Zalo, TikTok, xem YouTube mượt.'],
          ['Pin 5.000 mAh', 'Đủ dùng cả ngày. Sạc nhanh 25W.'],
          ['Thẻ nhớ microSD', 'Gắn thêm thẻ nhớ để lưu ảnh và video khi bộ nhớ đầy.'],
        ],
      },
    ],
    caveats: {
      note: 'Máy giá phổ thông nên có vài giới hạn. Shop ghi rõ để bạn chọn đúng máy.',
      facts: [
        ['Chống nước IP54', 'Chỉ chịu được nước bắn và mưa nhẹ, không ngâm nước được.'],
        ['1 loa ngoài', 'Âm thanh mono, nghe nhạc to vẫn rõ nhưng không có loa kép.'],
        ['Quay video Full HD', 'Không quay được 4K. Camera phụ 5MP và 2MP chủ yếu để chụp phụ.'],
        ['Màn 90Hz', 'Mượt hơn màn 60Hz nhưng chưa bằng các máy 120Hz.'],
      ],
    },
    faq: [
      ['Galaxy A16 5G có NFC không?', 'Có. Máy shop đang bán có NFC, dùng để quét CCCD gắn chip khi cài VNeID hay mở tài khoản ngân hàng.'],
      ['Máy dùng được bao lâu?', 'Samsung công bố máy được nâng cấp Android 6 lần trong 6 năm, nên bạn dùng lâu vẫn có bản cập nhật và vá bảo mật.'],
      ['Máy có hợp cho người lớn tuổi không?', 'Có. Màn hình lớn 6,7 inch dễ nhìn, pin trâu, giao diện One UI có chế độ chữ to và đơn giản.'],
      ['Máy có chống nước không?', 'Chỉ đạt IP54, chịu được nước bắn và mưa nhẹ. Bạn tránh để máy rơi xuống nước.'],
    ],
    source: 'Thông số theo Wikipedia và trang tin công bố của Samsung, cập nhật ngày 17/12/2026.',
  },
];

export const guideFor = (name) => GUIDES.find((guide) => guide.match.test(name.trim()));

const tiles = (items) => items.map(([big, text]) => `
          <li><b>${big}</b><span>${text}</span></li>`).join('');

const facts = (items, warn = false) => `<ul class="model-facts${warn ? ' warn' : ''}">${tiles(items)}
        </ul>`;

function compare({ title, unit, rows }) {
  const max = Math.max(...rows.map(([, value]) => value));
  const shown = (value) => `${value.toLocaleString('vi-VN')} ${unit}`;
  return `<div class="thin-compare">
          <p class="thin-title">${title}</p>
          <ul class="thin-bars">${rows.map(([name, value], i) => `
            <li${i === 0 ? ' class="ours"' : ''} style="--share:${(value / max).toFixed(3)}"><span>${name}</span><i></i><b>${shown(value)}</b></li>`).join('')}
          </ul>
        </div>`;
}

const colors = (list) => (list?.length ? `<div class="finishes">
            <p>${list.length} màu</p>
            <ul>${list.map(([hex, name]) => `
              <li><i style="background:${hex}"></i>${name}</li>`).join('')}
            </ul>
          </div>` : '');

export function renderGuide(template, guide) {
  const nav = [...guide.sections.map((s) => [s.id, s.nav]), ['luu-y', 'Lưu ý'], ['hoi-dap', 'Hỏi đáp']];
  const ask = `Chào shop, mình đang tìm hiểu ${guide.model}. Shop đang có máy nào, giá bao nhiêu ạ?`;
  const bar = `<nav class="model-nav" aria-label="${guide.model}">
    <div class="container">
      <strong>${guide.model}</strong>
      <div class="model-links">
        <a href="#thiet-ke">Thiết kế</a>${nav.map(([id, label]) => `
        <a href="#${id}">${label}</a>`).join('')}
      </div>
      <a class="btn" href="#may-dang-ban">Xem máy</a>
    </div>
  </nav>`;
  const main = `<section class="model-hero" id="tong-quan">
      <div class="container">
        <p class="eyebrow">Có tại Happyphone</p>
        <h1>${guide.model}</h1>
        <p class="model-lead">${guide.lead}</p>
        <!-- GIA_TU -->
        <div class="model-cta">
          <a class="btn" href="#may-dang-ban">Xem máy đang bán</a>
          <a class="btn btn-outline" href="${ZALO}" target="_blank" rel="noopener" data-what="Tìm hiểu ${guide.model}" data-message="${ask}">Nhắn Zalo</a>
        </div>
        <!-- ANH_MAY -->
      </div>
    </section>

    <section class="model-highlights soft">
      <div class="container">
        <h2>Điểm nổi bật</h2>
        <ul class="air-tiles">${tiles(guide.highlights)}
        </ul>
      </div>
    </section>

    <section id="thiet-ke">
      <div class="container model-split">
        <div>
          <h2>${guide.design.title}</h2>
          <p>${guide.design.text}</p>
          ${colors(guide.design.colors)}
        </div>
        ${compare(guide.design.compare)}
      </div>
    </section>
${guide.sections.map((s, i) => `
    <section id="${s.id}"${i % 2 === 0 ? ' class="soft"' : ''}>
      <div class="container">
        <h2>${s.title}</h2>
        ${facts(s.facts)}
      </div>
    </section>`).join('\n')}

    <section id="luu-y" class="soft">
      <div class="container">
        <h2>Cần biết trước khi mua</h2>
        <p class="model-note">${guide.caveats.note}</p>
        ${facts(guide.caveats.facts, true)}
      </div>
    </section>

    <section id="may-dang-ban" class="model-stock">
      <div class="container">
        <h2>${guide.model} đang có tại shop</h2>
        <!-- MAY_DANG_BAN -->
      </div>
    </section>

    <section id="hoi-dap" class="soft">
      <div class="container">
        <h2>Hỏi đáp</h2>
        <div class="faq">${[...guide.faq, ['Mình xem máy trực tiếp ở đâu?', 'Bạn ghé Happyphone ở thôn Nghĩa Tân, xã Hàm Tân, tỉnh Lâm Đồng, mở cửa 9h30 – 20h00. Nhắn Zalo 09 3330 9192 trước để shop để sẵn máy cho bạn xem.']].map(([q, a]) => `
          <details>
            <summary>${q}</summary>
            <p>${a}</p>
          </details>`).join('')}
        </div>
        <p class="model-source">${guide.source}</p>
      </div>
    </section>`;
  return template
    .replaceAll('{{DONG_MAY}}', () => guide.model)
    .replace('{{MO_TA}}', () => guide.description)
    .replace('{{MO_TA_NGAN}}', () => guide.share)
    .replace('<!-- THANH_MUC -->', () => bar)
    .replace('<!-- NOI_DUNG -->', () => main);
}
