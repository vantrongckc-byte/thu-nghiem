// Trang tìm hiểu từng dòng máy, bố cục giống trang giới thiệu sản phẩm của hãng (views/dong-may.html).
// Thêm dòng máy mới: thêm một mục vào GUIDES. `showcaseImage` (tuỳ chọn): ảnh minh hoạ cho ô máy ở trang chủ,
// không có thì ô dùng ảnh máy thật của shop. `compare`: số liệu cho trang So sánh, lấy từ các ô bên dưới của chính mục đó. Thông số phải lấy từ trang của hãng hoặc Wikipedia, ghi nguồn ở `source`.
// Chữ trong các mục do mình viết sẵn (không lấy từ người dùng) nên được phép chứa thẻ HTML đơn giản như <br>.

const ZALO = 'https://zalo.me/0933309192';

export const GUIDES = [
  {
    path: '/iphone-air',
    compare: { man: ['6,5 inch', 'OLED ProMotion 120Hz'], chip: ['A19 Pro', 'RAM 12 GB'], camera: ['48MP', '1 camera sau, zoom 2x'], pin: ['3.149 mAh', 'Xem video tới 27 giờ'], nang: ['165 g', 'Mỏng 5,64 mm'], nuoc: ['IP68', 'Sâu 6 m trong 30 phút'] },
    showcaseImage: '/images/may/iphone-air.jpg', // ảnh minh hoạ cho ô máy ở trang chủ (Gemini vẽ)
    model: 'iPhone Air',
    match: /^iphone air\b/i,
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
    compare: { man: ['6,59 inch', 'AMOLED 120Hz'], chip: ['Dimensity 9500s', 'RAM 12 GB'], camera: ['50MP', 'Ba camera, tele 3x'], pin: ['7.025 mAh', 'Sạc nhanh 80W'], nang: ['202 g', 'Dày 7,99 mm'], nuoc: ['IP68 · IP69', 'Chống bụi, nước'] },
    showcaseImage: '/images/may/oppo-find-x9s.jpg', // ảnh minh hoạ cho ô máy ở trang chủ
    model: 'Oppo Find X9s',
    match: /^oppo find x9s\b(?!\s*pro)/i,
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
    compare: { man: ['6,7 inch', 'Super AMOLED 90Hz'], chip: ['Dimensity 6300', 'Chip 5G 6 nm'], camera: ['50MP', 'Góc rộng 5MP, macro 2MP'], pin: ['5.000 mAh', 'Sạc nhanh 25W'], nang: ['200 g', 'Dày 7,9 mm'], nuoc: ['IP54', 'Chỉ chịu nước bắn'] },
    showcaseImage: '/images/may/samsung-galaxy-a16-5g.jpg', // ảnh minh hoạ cho ô máy ở trang chủ (Gemini vẽ)
    model: 'Samsung Galaxy A16 5G',
    match: /^samsung galaxy a16 5g\b/i,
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
  {
    path: '/xiaomi-17',
    compare: { man: ['6,3 inch', 'OLED 1–120Hz'], chip: ['Snapdragon 8 Elite Gen 5', 'RAM 12 GB'], camera: ['50MP', 'Ba camera Leica, tele 2,6x'], pin: ['6.330 mAh', 'Sạc nhanh 100W'], nang: ['191 g', 'Dày 8,06 mm'], nuoc: ['IP68', 'Kháng nước, bụi'] },
    showcaseImage: '/images/may/xiaomi-17.jpg', // ảnh minh hoạ cho ô máy ở trang chủ (Gemini vẽ)
    model: 'Xiaomi 17',
    match: /^xiaomi 17\b(?!\s*(pro|ultra|plus)\b)/i,
    description: 'Xiaomi 17 màn 6,3 inch, ba camera Leica 50MP, chip Snapdragon 8 Elite Gen 5, pin 6.330 mAh sạc 100W. Thông số, điểm cần lưu ý và máy đang có tại Happyphone, xã Hàm Tân.',
    share: 'Ba camera Leica 50MP, pin 6.330 mAh sạc 100W, chip Snapdragon 8 Elite Gen 5. Xem thông số và máy đang có tại shop.',
    lead: 'Máy nhỏ gọn 6,3 inch, ba camera Leica 50MP.<br>Pin 6.330 mAh, sạc đầy nhanh với 100W.',
    highlights: [
      ['Leica', 'Ba camera sau đều 50MP: chính, tele 2,6x và góc siêu rộng.'],
      ['6.330 mAh', 'Pin lớn trong thân máy 6,3 inch cầm gọn một tay.'],
      ['100W', 'Sạc nhanh có dây 100W, sạc không dây 50W.'],
      ['3 nm', 'Chip Snapdragon 8 Elite Gen 5, dòng chip cao cấp nhất của Qualcomm năm 2025.'],
      ['3.500 nit', 'Màn OLED 1–120Hz rất sáng, đứng ngoài nắng vẫn nhìn rõ.'],
      ['IP68', 'Kháng nước, kháng bụi. Vân tay siêu âm dưới màn hình.'],
    ],
    design: {
      title: 'Nhỏ gọn mà pin vẫn lớn',
      text: 'Màn hình 6,3 inch, thân máy dày 8,06 mm, nặng 191 g, khung nhôm. Mặt trước là kính cường lực Xiaomi Shield, loa kép Dolby Atmos.',
      colors: [['#1c1c1e', 'Đen'], ['#f2d7d9', 'Hồng Tuyết'], ['#cfe3ee', 'Xanh Băng'], ['#3e5b4a', 'Xanh Rừng']],
      compare: {
        title: 'Dung lượng pin',
        unit: 'mAh',
        rows: [['Xiaomi 17', 6330], ['Galaxy A16 5G', 5000], ['Galaxy S25', 4000]],
      },
    },
    sections: [
      {
        id: 'camera',
        nav: 'Camera',
        title: 'Ba camera Leica, đều 50MP',
        facts: [
          ['Chính 50MP', 'Cảm biến Light Fusion 950 cỡ lớn 1/1,31 inch, khẩu f/1.67, chống rung quang học. Chụp đêm, chụp người rõ nét.'],
          ['Tele 50MP', 'Tiêu cự 60 mm (khoảng 2,6x), có chống rung. Hợp chụp chân dung, chụp xa mà không vỡ ảnh.'],
          ['Quay 8K', 'Quay tối đa 8K 30fps, 4K 60fps có Dolby Vision. Camera trước 50MP cũng quay được 4K 60fps.'],
        ],
      },
      {
        id: 'hieu-nang',
        nav: 'Hiệu năng và pin',
        title: 'Mạnh cho game, bền cho cả ngày',
        facts: [
          ['Snapdragon 8 Elite Gen 5', 'Chip 3 nm, RAM 12 GB LPDDR5X, bộ nhớ UFS 4.1. Chơi game nặng, quay chụp, chạy nhiều ứng dụng đều mượt.'],
          ['Pin 6.330 mAh', 'Sạc có dây 100W, không dây 50W, còn sạc ngược 22,5W cho tai nghe hay máy khác.'],
          ['HyperOS 3', 'Giao diện Xiaomi HyperOS 3 chạy Android 16. Có NFC, Wi-Fi 7, Bluetooth 6.0.'],
        ],
      },
    ],
    caveats: {
      note: 'Vài điều shop nói trước để bạn khỏi bất ngờ.',
      facts: [
        ['Pin bản quốc tế', 'Bản bán ở Việt Nam pin 6.330 mAh. Video đánh giá bản Trung Quốc hay nhắc 7.000 mAh, đó là bản khác.'],
        ['Tele 2,6x', 'Ống tele 60 mm, không phải loại tiềm vọng zoom xa 5x như các máy dòng Ultra.'],
        ['Sạc 100W', 'Cần củ sạc Xiaomi hỗ trợ 100W mới sạc nhanh tối đa. Đế sạc không dây bán riêng.'],
        ['Khung nhôm', 'Khung nhôm, không phải titan. Máy nặng 191 g, hơi đầm tay so với máy cùng cỡ màn.'],
      ],
    },
    faq: [
      ['Xiaomi 17 có NFC không?', 'Có. Dùng được để quét CCCD gắn chip khi cài VNeID, mở tài khoản ngân hàng hay thanh toán.'],
      ['Máy có chống nước không?', 'Máy đạt chuẩn IP68 kháng nước, kháng bụi. Dù vậy bạn vẫn nên tránh để máy ngâm nước lâu.'],
      ['Bản Việt Nam có kèm sạc không?', 'Theo Xiaomi Việt Nam, hộp máy bán ở Việt Nam có củ sạc và ốp lưng. Máy tại shop kèm gì thì ghi ở trang của từng máy.'],
      ['Camera trước có tốt không?', 'Camera trước 50MP có tự lấy nét, quay được 4K 60fps, gọi video và chụp selfie rõ.'],
    ],
    source: 'Thông số theo trang Xiaomi Việt Nam, Xiaomi toàn cầu và Wikipedia, cập nhật ngày 18/12/2026.',
  },
  {
    path: '/honor-pad-x8a',
    compare: { man: ['11 inch', 'Full HD+ 90Hz'], chip: ['Snapdragon 680', 'RAM 4 GB'], camera: ['5MP', 'Camera trước 5MP'], pin: ['8.300 mAh', 'Xem video tới 14 giờ'], nang: ['495 g', 'Dày 7,25 mm'], nuoc: null },
    showcaseImage: '/images/may/honor-pad-x8a.jpg', // ảnh minh hoạ cho ô máy ở trang chủ (Gemini vẽ)
    model: 'Honor Pad X8a',
    match: /^honor pad x8a\b/i,
    description: 'Honor Pad X8a màn 11 inch 90Hz, 4 loa, pin 8.300 mAh, vỏ kim loại mỏng 7,25 mm. Thông số, điểm cần lưu ý và máy đang có tại Happyphone, xã Hàm Tân.',
    share: 'Màn 11 inch, 4 loa, pin 8.300 mAh, vỏ kim loại. Máy tính bảng cho con học online, cả nhà xem phim.',
    lead: 'Màn 11 inch, 4 loa, pin 8.300 mAh.<br>Cho con học online, cả nhà xem phim.',
    highlights: [
      ['11 inch', 'Màn Full HD+ 90Hz, chữ to, xem video và học online đỡ mỏi mắt.'],
      ['4 loa', 'Bốn loa ngoài, xem phim, học tiếng Anh nghe rõ không cần tai nghe.'],
      ['8.300 mAh', 'Hãng công bố xem video tới 14 giờ cho một lần sạc.'],
      ['7,25 mm', 'Vỏ kim loại nguyên khối, mỏng, cầm chắc tay.'],
      ['TÜV', 'Màn đạt chứng nhận TÜV Rheinland giảm ánh sáng xanh và chống nháy.'],
      ['1 TB', 'Gắn thêm thẻ nhớ microSD tới 1 TB để lưu bài học, phim, ảnh.'],
    ],
    design: {
      title: 'Vỏ kim loại, màn lớn cho cả nhà',
      text: 'Thân máy kim loại nguyên khối dày 7,25 mm, nặng khoảng 495 g. Màn 11 inch độ phân giải 1920 x 1200, viền gọn.',
      colors: [['#5d6066', 'Xám Không Gian']],
      compare: {
        title: 'Dung lượng pin',
        unit: 'mAh',
        rows: [['Honor Pad X8a', 8300], ['Galaxy Tab A9+', 7040]],
      },
    },
    sections: [
      {
        id: 'hoc-tap',
        nav: 'Học tập và giải trí',
        title: 'Học online, xem phim đều thoải mái',
        facts: [
          ['Màn 11 inch 90Hz', 'Độ phân giải 1920 x 1200, vuốt chạm mượt. Đọc tài liệu, xem YouTube, học Zoom rõ ràng.'],
          ['4 loa Histen', 'Âm thanh to, rõ, có chứng nhận Hi-Res Audio. Kết nối tai nghe Bluetooth có LDAC.'],
          ['Camera 5MP', 'Camera trước và sau đều 5MP, đủ để gọi video, học online, chụp bài tập.'],
        ],
      },
      {
        id: 'hieu-nang',
        nav: 'Hiệu năng và pin',
        title: 'Đủ dùng cho học tập, giải trí hằng ngày',
        facts: [
          ['Snapdragon 680', 'Chip 6 nm, RAM 4 GB. Chạy mượt YouTube, Zoom, ứng dụng học tập, đọc báo.'],
          ['Pin 8.300 mAh', 'Xem video tới 14 giờ, nghe nhạc tới 85 giờ theo công bố của Honor.'],
          ['MagicOS 8.0', 'Giao diện MagicOS 8.0 chạy Android 14. Wi-Fi 5, Bluetooth 5.1.'],
        ],
      },
    ],
    caveats: {
      note: 'Máy giá mềm nên có vài giới hạn. Shop ghi rõ để bạn chọn đúng máy.',
      facts: [
        ['Chỉ dùng Wi-Fi', 'Bản bán ở Việt Nam không gắn SIM, không dùng 4G. Ra ngoài thì phát Wi-Fi từ điện thoại.'],
        ['RAM 4 GB', 'Hãng ghi "8 GB" là tính cả phần mượn bộ nhớ. RAM thật 4 GB, không hợp chơi game nặng.'],
        ['Sạc khá lâu', 'Không có sạc nhanh, theo đánh giá của Unbox sạc đầy gần 4 tiếng. Nên sạc qua đêm.'],
        ['Không có jack 3,5 mm', 'Dùng tai nghe Bluetooth hoặc tai nghe cổng USB-C.'],
      ],
    },
    faq: [
      ['Máy có gắn SIM, gọi điện được không?', 'Bản bán ở Việt Nam chỉ dùng Wi-Fi, không gắn SIM. Bạn gọi qua Zalo, Messenger khi có Wi-Fi.'],
      ['Con nhỏ học online dùng được không?', 'Được. Màn 11 inch có chứng nhận giảm ánh sáng xanh, 4 loa nghe rõ, chạy Zoom, Google Meet, ứng dụng học tiếng Anh mượt.'],
      ['Có gắn thẻ nhớ được không?', 'Được, máy nhận thẻ microSD tới 1 TB.'],
      ['Có bút cảm ứng, bàn phím không?', 'Honor chưa công bố bút hay bàn phím đi kèm cho máy này. Bạn có thể dùng bàn phím Bluetooth thông thường.'],
    ],
    source: 'Thông số theo trang Honor Việt Nam, Honor toàn cầu và bài đánh giá của Unbox, cập nhật ngày 18/12/2026.',
  },
  {
    path: '/iphone-16-pro-max',
    compare: { man: ['6,9 inch', 'OLED ProMotion 120Hz'], chip: ['A18 Pro', 'RAM 8 GB'], camera: ['48MP', 'Tele 5x, góc rộng 48MP'], pin: ['4.685 mAh', 'Xem video tới 33 giờ'], nang: ['227 g', 'Dày 8,25 mm'], nuoc: ['IP68', 'Sâu 6 m trong 30 phút'] },
    showcaseImage: '/images/may/iphone-16-pro-max.jpg', // ảnh minh hoạ cho ô máy ở trang chủ (Gemini vẽ)
    model: 'iPhone 16 Pro Max',
    match: /^iphone 16 pro max\b/i,
    description: 'iPhone 16 Pro Max màn 6,9 inch, chip A18 Pro, camera 48MP và tele 5x, xem video tới 33 giờ. Thông số, điểm cần lưu ý trước khi mua và máy đang có tại Happyphone, xã Hàm Tân.',
    share: 'Màn 6,9 inch, chip A18 Pro, tele 5x, pin xem video tới 33 giờ. Xem thông số và máy đang có tại shop.',
    lead: 'Màn hình 6,9 inch lớn nhất từng có trên iPhone lúc ra mắt.<br>Pin xem video tới 33 giờ, camera tele 5x.',
    highlights: [
      ['6,9 inch', 'Màn OLED ProMotion 120Hz, luôn bật, xem phim và đọc chữ rất sướng.'],
      ['33 giờ', 'Thời gian xem video theo Apple công bố, dùng nặng vẫn qua một ngày.'],
      ['5x', 'Tele 12MP zoom quang học 5x, chụp xa, chụp chân dung rõ nét.'],
      ['A18 Pro', 'Chip 3 nm, RAM 8 GB, chạy được Apple Intelligence.'],
      ['4K 120fps', 'Quay video 4K Dolby Vision 120 khung hình, có 4 micrô chuẩn phòng thu.'],
      ['Titan', 'Khung titan, mặt trước Ceramic Shield thế hệ mới, chống nước IP68.'],
    ],
    design: {
      title: 'Màn hình lớn nhất, khung titan',
      text: 'Màn 6,9 inch, khung titan, mặt lưng kính nhám. Thân máy dày 8,25 mm, nặng 227 g. Có thêm nút Điều khiển Camera để chụp nhanh và nút Tác vụ tuỳ chỉnh.',
      colors: [['#c4ab94', 'Titan Sa Mạc'], ['#c2bcb2', 'Titan Tự Nhiên'], ['#f2f1ed', 'Titan Trắng'], ['#3c3c3d', 'Titan Đen']],
      compare: {
        title: 'Kích thước màn hình',
        unit: 'inch',
        rows: [['iPhone 16 Pro Max', 6.9], ['iPhone 15 Pro Max', 6.7], ['iPhone Air', 6.5], ['Xiaomi 17', 6.3]],
      },
    },
    sections: [
      {
        id: 'camera',
        nav: 'Camera',
        title: 'Ba camera, chụp gần chụp xa đều đẹp',
        facts: [
          ['Fusion 48MP', 'Camera chính 24 mm, khẩu f/1.78, chống rung dịch chuyển cảm biến. Chụp đêm, chụp người rõ nét.'],
          ['Góc siêu rộng 48MP', 'Góc nhìn 120°, chụp phong cảnh, nhóm đông người. Độ phân giải lên 48MP như camera chính.'],
          ['Tele 5x', 'Ống kính 120 mm, khẩu f/2.8, chống rung 3D. Camera trước 12MP có tự lấy nét.'],
        ],
      },
      {
        id: 'hieu-nang',
        nav: 'Hiệu năng và pin',
        title: 'Mạnh cho game, bền cho cả ngày dài',
        facts: [
          ['Chip A18 Pro', 'CPU 6 nhân, GPU 6 nhân, Neural Engine 16 nhân. Chơi game nặng, quay dựng video mượt.'],
          ['Pin 4.685 mAh', 'Xem video tới 33 giờ, xem video trực tuyến tới 29 giờ theo công bố của Apple.'],
          ['Sạc MagSafe 25W', 'Sạc không dây MagSafe tới 25W khi dùng củ 30W. Sạc dây đạt 50% trong khoảng 30 phút với củ 20W trở lên.'],
        ],
      },
    ],
    caveats: {
      note: 'Máy lớn và đầy đủ tính năng, nhưng có vài điều shop nói trước để bạn khỏi bất ngờ.',
      facts: [
        ['Nặng 227 g', 'Máy to và nặng, cầm một tay lâu sẽ mỏi. Tay nhỏ nên cầm thử trước khi mua.'],
        ['Bản Mỹ chỉ eSIM', 'Máy bản Mỹ không có khe SIM, chỉ dùng eSIM. Bản Việt Nam có 1 nano SIM và eSIM.'],
        ['Hộp không có củ sạc', 'Apple chỉ kèm cáp USB‑C. Muốn sạc nhanh cần củ 20W trở lên, sạc MagSafe 25W cần củ 30W.'],
        ['Thiết kế giống đời trước', 'Nhìn bên ngoài khá giống iPhone 15 Pro Max, khác rõ nhất là màn lớn hơn và nút Điều khiển Camera.'],
      ],
    },
    faq: [
      ['iPhone 16 Pro Max khác iPhone 15 Pro Max thế nào?', 'Màn lớn hơn (6,9 so với 6,7 inch), pin xem video lâu hơn (33 so với 29 giờ), chip A18 Pro, camera góc rộng lên 48MP, quay 4K 120fps, thêm nút Điều khiển Camera và Wi‑Fi 7.'],
      ['Máy có dùng Apple Intelligence không?', 'Có, Apple ghi iPhone 16 Pro Max hỗ trợ Apple Intelligence. Các tính năng có tiếng Việt hay chưa tuỳ theo Apple cập nhật.'],
      ['Máy có chống nước không?', 'Có, đạt chuẩn IP68: ngâm ở độ sâu tối đa 6 m trong 30 phút. Bạn vẫn không nên cố ý ngâm máy hay mang đi bơi, vì nước vào máy không được bảo hành.'],
      ['Máy dùng được 2 SIM không?', 'Bản Việt Nam dùng 1 nano SIM và 1 eSIM cùng lúc. Bản Mỹ chỉ dùng eSIM, tối đa 2 eSIM. Máy tại shop là bản nào thì ghi ở trang của từng máy.'],
    ],
    source: 'Thông số theo trang thông số kỹ thuật của Apple Việt Nam và Wikipedia, cập nhật ngày 19/12/2026.',
  },
  {
    path: '/iphone-15-pro-max',
    compare: { man: ['6,7 inch', 'OLED ProMotion 120Hz'], chip: ['A17 Pro', 'RAM 8 GB'], camera: ['48MP', 'Tele 5x, góc rộng 12MP'], pin: ['4.422 mAh', 'Xem video tới 29 giờ'], nang: ['221 g', 'Dày 8,25 mm'], nuoc: ['IP68', 'Sâu 6 m trong 30 phút'] },
    showcaseImage: '/images/may/iphone-15-pro-max.jpg', // ảnh minh hoạ cho ô máy ở trang chủ (Gemini vẽ)
    model: 'iPhone 15 Pro Max',
    match: /^iphone 15 pro max\b/i,
    description: 'iPhone 15 Pro Max màn 6,7 inch, khung titan, chip A17 Pro, camera 48MP và tele 5x, cổng USB‑C. Thông số, điểm cần lưu ý trước khi mua và máy đang có tại Happyphone, xã Hàm Tân.',
    share: 'Khung titan, chip A17 Pro, tele 5x, cổng USB‑C. Xem thông số và máy đang có tại shop.',
    lead: 'Đời iPhone Pro đầu tiên có khung titan và cổng USB‑C.<br>Camera tele 5x, chip A17 Pro.',
    highlights: [
      ['Titan', 'Khung titan nhẹ và bền, mặt trước Ceramic Shield.'],
      ['5x', 'Tele 12MP zoom quang học 5x, chụp xa, chụp chân dung rõ nét.'],
      ['6,7 inch', 'Màn OLED ProMotion 120Hz, luôn bật, sáng tới 2.000 nit ngoài trời.'],
      ['A17 Pro', 'Chip 3 nm, RAM 8 GB, chơi game nặng mượt.'],
      ['USB‑C', 'Dùng chung dây sạc với máy Android, chép dữ liệu nhanh tới 10Gb/s.'],
      ['29 giờ', 'Thời gian xem video theo Apple công bố, dùng thoải mái cả ngày.'],
    ],
    design: {
      title: 'Khung titan, nút Tác vụ mới',
      text: 'Khung titan, mặt lưng kính nhám, thân máy dày 8,25 mm, nặng 221 g. Gạt rung được thay bằng nút Tác vụ: tuỳ chỉnh để bật đèn pin, mở camera, ghi âm…',
      colors: [['#3c3c3d', 'Titan Đen'], ['#f2f1ed', 'Titan Trắng'], ['#2f4452', 'Titan Xanh'], ['#bab4a9', 'Titan Tự Nhiên']],
      compare: {
        title: 'Thời gian xem video',
        unit: 'giờ',
        rows: [['iPhone 15 Pro Max', 29], ['iPhone 16 Pro Max', 33], ['iPhone Air', 27]],
      },
    },
    sections: [
      {
        id: 'camera',
        nav: 'Camera',
        title: 'Camera tele 5x đầu tiên trên iPhone',
        facts: [
          ['Chính 48MP', 'Ống kính 24 mm, khẩu f/1.78, chống rung dịch chuyển cảm biến. Có thêm mức zoom 2x chất lượng cao.'],
          ['Tele 5x', 'Ống kính 120 mm, khẩu f/2.8, chống rung 3D. Chụp xa, chụp chân dung không vỡ ảnh.'],
          ['Góc siêu rộng 12MP', 'Góc nhìn 120°, chụp phong cảnh, nhóm đông người. Camera trước 12MP có tự lấy nét.'],
        ],
      },
      {
        id: 'hieu-nang',
        nav: 'Hiệu năng và pin',
        title: 'Vẫn mạnh, pin đủ cả ngày',
        facts: [
          ['Chip A17 Pro', 'CPU 6 nhân, GPU 6 nhân, Neural Engine 16 nhân. Chơi game nặng, quay 4K 60fps mượt.'],
          ['Pin 4.422 mAh', 'Xem video tới 29 giờ, xem video trực tuyến tới 25 giờ theo công bố của Apple.'],
          ['Sạc 50% trong 30 phút', 'Sạc dây bằng củ 20W trở lên. Sạc không dây MagSafe và Qi2 tới 15W.'],
        ],
      },
    ],
    caveats: {
      note: 'Đây là máy ra mắt năm 2023. Shop ghi rõ vài điều để bạn chọn đúng máy.',
      facts: [
        ['Bản Mỹ chỉ eSIM', 'Máy bản Mỹ không có khe SIM, chỉ dùng eSIM. Bạn mang CCCD ra cửa hàng nhà mạng để đổi sang eSIM, giữ nguyên số.'],
        ['Nặng 221 g', 'Máy to và nặng, cầm một tay lâu sẽ mỏi.'],
        ['Hộp không có củ sạc', 'Apple chỉ kèm cáp USB‑C. Muốn sạc nhanh cần củ 20W trở lên.'],
        ['Từng bị nóng lúc ra mắt', 'Đợt đầu một số máy nóng nhiều, Apple đã sửa bằng bản cập nhật iOS 17.0.3. Bạn nhớ cập nhật iOS mới.'],
      ],
    },
    faq: [
      ['Máy bản Mỹ dùng SIM thế nào?', 'iPhone 15 Pro Max bản Mỹ chỉ dùng eSIM (tối đa 2 eSIM). Bạn mang CCCD ra cửa hàng của nhà mạng (Viettel, VinaPhone, MobiFone…) để đổi sang eSIM, giữ nguyên số điện thoại. Bản bán ở Việt Nam có 1 khe nano SIM và eSIM.'],
      ['Máy có chống nước không?', 'Có, đạt chuẩn IP68: ngâm ở độ sâu tối đa 6 m trong 30 phút. Bạn vẫn không nên cố ý ngâm máy hay mang đi bơi, vì nước vào máy không được bảo hành.'],
      ['Có dùng chung sạc với điện thoại Android được không?', 'Được. Máy dùng cổng USB‑C nên sạc được bằng dây và củ USB‑C của máy Android. Muốn sạc nhanh nên dùng củ 20W trở lên.'],
      ['Nên mua 15 Pro Max hay 16 Pro Max?', 'Bản 16 Pro Max màn lớn hơn, pin lâu hơn, có nút Điều khiển Camera. Bản 15 Pro Max vẫn có khung titan, tele 5x và chip mạnh, giá mềm hơn. Bạn nhắn Zalo để shop tư vấn theo nhu cầu.'],
    ],
    source: 'Thông số theo trang thông số kỹ thuật của Apple Việt Nam và Wikipedia, cập nhật ngày 19/12/2026.',
  },
  {
    path: '/vivo-v60-lite',
    showcaseImage: '/images/may/vivo-v60-lite.jpg', // ảnh minh hoạ cho ô máy ở trang chủ (Gemini vẽ)
    compare: { man: ['6,77 inch', 'AMOLED 120Hz'], chip: ['Dimensity 7360-Turbo', 'RAM 8 GB hoặc 12 GB'], camera: ['50MP', 'Sony, chống rung OIS, góc rộng 8MP'], pin: ['6.500 mAh', 'Sạc nhanh 90W'], nang: ['194 g', 'Dày 7,59 mm'], nuoc: ['IP65', 'Chịu tia nước, mưa'] },
    model: 'Vivo V60 Lite',
    match: /^vivo v60 lite\b(?!\s*4g)/i,
    description: 'Vivo V60 Lite 5G pin 6.500 mAh sạc 90W, màn 6,77 inch AMOLED 120Hz, camera Sony 50MP, mỏng 7,59 mm. Thông số, điểm cần lưu ý và máy đang có tại Happyphone, xã Hàm Tân.',
    share: 'Pin 6.500 mAh sạc 90W, màn 6,77 inch AMOLED 120Hz, camera Sony 50MP. Xem thông số và máy đang có tại shop.',
    lead: 'Pin 6.500 mAh trong thân máy chỉ 7,59 mm.<br>Sạc nhanh 90W, màn AMOLED 120Hz.',
    highlights: [
      ['6.500 mAh', 'Pin lớn, dùng thoải mái cả ngày dài.'],
      ['90W', 'Sạc nhanh 90W, ít phải chờ sạc.'],
      ['6,77 inch', 'Màn AMOLED 120Hz, sáng tới 3.000 nit, đứng ngoài nắng vẫn nhìn rõ.'],
      ['50MP Sony', 'Camera chính có chống rung quang học, chụp đêm, quay video ổn định.'],
      ['7,59 mm', 'Thân máy mỏng, nặng 194 g, cầm gọn tay.'],
      ['5G · NFC', 'Hai SIM 5G, có NFC để quét CCCD gắn chip, thanh toán.'],
    ],
    design: {
      title: 'Pin lớn trong thân máy mỏng',
      text: 'Màn hình 6,77 inch, thân máy dày 7,59 mm (bản Hồng Candy 7,69 mm), nặng 194 g. Mở khóa bằng vân tay dưới màn hình. Chống bụi, chống tia nước chuẩn IP65.',
      colors: [['#f3c9d6', 'Hồng Candy'], ['#9fb3b6', 'Xanh Titan'], ['#1d1d22', 'Đen Phantom']],
      compare: {
        title: 'Dung lượng pin',
        unit: 'mAh',
        rows: [['Vivo V60 Lite', 6500], ['Xiaomi 17', 6330], ['Galaxy A16 5G', 5000]],
      },
    },
    sections: [
      {
        id: 'camera',
        nav: 'Camera',
        title: 'Camera Sony 50MP có chống rung',
        facts: [
          ['Chính 50MP Sony', 'Khẩu f/1.79, lấy nét tự động, chống rung quang học OIS.'],
          ['Góc rộng 8MP', 'Góc nhìn 120°, chụp phong cảnh, nhóm đông người.'],
          ['Camera trước 32MP', 'Selfie, gọi video rõ nét.'],
        ],
      },
      {
        id: 'hieu-nang',
        nav: 'Hiệu năng và pin',
        title: 'Đủ mạnh, pin bền, sạc rất nhanh',
        facts: [
          ['Dimensity 7360-Turbo', 'Chip 4 nm 8 nhân, lướt mạng, xem video, Zalo, Facebook mượt, chơi game ở mức khá.'],
          ['RAM 8 GB hoặc 12 GB', 'Bộ nhớ 256 GB hoặc 512 GB (UFS 3.1).'],
          ['Pin 6.500 mAh', 'Sạc nhanh 90W. Funtouch OS 15 chạy Android 15, Bluetooth 5.4.'],
        ],
      },
    ],
    caveats: {
      note: 'Máy tầm trung nên có vài giới hạn. Shop ghi rõ để bạn chọn đúng máy.',
      facts: [
        ['2 camera sau', 'Không có camera tele, chụp xa phải zoom số nên kém nét hơn.'],
        ['Chống nước IP65', 'Chịu được tia nước và mưa, không ngâm nước được.'],
        ['Không có thẻ nhớ', 'Không gắn thêm thẻ microSD, nên chọn bộ nhớ đủ dùng.'],
        ['Cổng USB 2.0', 'Chép dữ liệu bằng dây chậm hơn máy cao cấp, sạc vẫn nhanh.'],
        ['Bản 4G là máy khác', 'Có tin nhắc tới bản V60 Lite 4G dùng chip Snapdragon. Trang này nói về bản 5G chip Dimensity 7360-Turbo, bản bán chính hãng ở Việt Nam.'],
      ],
    },
    faq: [
      ['Vivo V60 Lite có NFC không?', 'Có. Dùng được để quét CCCD gắn chip khi cài VNeID, mở tài khoản ngân hàng hay thanh toán.'],
      ['Máy dùng được 2 SIM không?', 'Được. Máy có 2 khe nano SIM, cả hai đều bắt được 5G.'],
      ['Máy có chống nước không?', 'Đạt chuẩn IP65: chịu được tia nước, mưa. Bạn tránh để máy rơi xuống nước hay ngâm nước.'],
      ['"AI bốn mùa" là gì?', 'Là tính năng dùng AI đổi khung cảnh ảnh chân dung theo các mùa. Theo VnExpress, ảnh được xử lý qua mạng nên cần kết nối Internet, mỗi ảnh mất khoảng 5–10 giây.'],
    ],
    source: 'Thông số theo trang thông số và cửa hàng chính hãng vivo Việt Nam, bài viết của VnExpress, cập nhật ngày 20/12/2026.',
  },
  {
    path: '/iphone-17-pro-max',
    compare: { man: ['6,9 inch', 'OLED ProMotion 120Hz'], chip: ['A19 Pro', 'RAM 12 GB'], camera: ['48MP', 'Ba camera 48MP, tele 4x'], pin: ['4.823 mAh', 'Xem video tới 37 giờ'], nang: ['231 g', 'Dày 8,75 mm'], nuoc: ['IP68', 'Sâu 6 m trong 30 phút'] },
    showcaseImage: '/images/may/iphone-17-pro-max.jpg', // ảnh minh hoạ cho ô máy ở trang chủ
    model: 'iPhone 17 Pro Max',
    match: /^iphone 17 pro max\b/i,
    description: 'iPhone 17 Pro Max màn 6,9 inch, chip A19 Pro, ba camera 48MP với tele 4x, xem video tới 37 giờ. Thông số, điểm cần lưu ý trước khi mua và máy đang có tại Happyphone, xã Hàm Tân.',
    share: 'Màn 6,9 inch, chip A19 Pro, ba camera 48MP, pin xem video tới 37 giờ. Xem thông số và máy đang có tại shop.',
    lead: 'Pin lâu nhất trên iPhone Pro, xem video tới 37 giờ.<br>Ba camera 48MP, tele zoom chất lượng quang học 8x.',
    highlights: [
      ['37 giờ', 'Thời gian xem video theo Apple công bố, dùng nặng cả ngày vẫn yên tâm.'],
      ['8x', 'Tele 48MP zoom 4x, cắt cảm biến cho mức 8x chất lượng quang học. Chụp xa rõ nét.'],
      ['6,9 inch', 'Màn OLED ProMotion 120Hz, sáng tới 3.000 nit ngoài trời, nắng gắt vẫn dễ nhìn.'],
      ['A19 Pro', 'RAM 12 GB, có buồng hơi tản nhiệt, chơi game lâu vẫn giữ máy mát và mượt.'],
      ['50% / 20 phút', 'Sạc dây đạt 50% trong khoảng 20 phút với củ 40W trở lên.'],
      ['18MP', 'Camera trước Center Stage tự mở rộng khung hình khi chụp nhóm, không cần xoay máy.'],
    ],
    design: {
      title: 'Thân nhôm nguyên khối, tản nhiệt tốt hơn',
      text: 'Lần đầu iPhone Pro dùng thân nhôm nguyên khối, mặt trước Ceramic Shield 2. Bên trong có buồng hơi giúp máy mát hơn khi chơi game, quay video. Thân máy dày 8,75 mm, nặng 231 g.',
      colors: [['#e2763a', 'Cam Vũ Trụ'], ['#3b4a63', 'Xanh Đậm'], ['#e3e4e5', 'Bạc']],
      compare: {
        title: 'Thời gian xem video',
        unit: 'giờ',
        rows: [['iPhone 17 Pro Max', 37], ['iPhone 16 Pro Max', 33], ['iPhone 15 Pro Max', 29], ['iPhone Air', 27]],
      },
    },
    sections: [
      {
        id: 'camera',
        nav: 'Camera',
        title: 'Ba camera 48MP, chụp gần chụp xa đều nét',
        facts: [
          ['Fusion chính 48MP', 'Ống kính 24 mm, khẩu f/1.78. Quay video 4K Dolby Vision tới 120 khung hình.'],
          ['Góc siêu rộng 48MP', 'Ống kính 13 mm, khẩu f/2.2. Chụp phong cảnh, nhóm đông người, chụp cận cảnh.'],
          ['Tele 48MP', 'Ống kính 100 mm (4x), khẩu f/2.8, có mức 8x chất lượng quang học. Zoom số tới 40x.'],
        ],
      },
      {
        id: 'hieu-nang',
        nav: 'Hiệu năng và pin',
        title: 'Mạnh, mát và pin lâu',
        facts: [
          ['Chip A19 Pro', 'CPU 6 nhân, GPU 6 nhân, Neural Engine 16 nhân, RAM 12 GB. Chạy được Apple Intelligence.'],
          ['Pin 4.823 mAh', 'Bản có khe SIM. Xem video tới 37 giờ, xem video trực tuyến tới 33 giờ theo Apple.'],
          ['Sạc không dây 25W', 'MagSafe và Qi2 tới 25W khi dùng củ 30W trở lên. Sạc dây đạt 50% trong 20 phút với củ 40W.'],
        ],
      },
    ],
    caveats: {
      note: 'Máy mạnh và pin rất tốt, nhưng có vài điều shop nói trước để bạn khỏi bất ngờ.',
      facts: [
        ['Viền nhôm dễ trầy', 'Theo Wikipedia, một số người dùng thấy lớp màu ở gờ cụm camera dễ trầy, lộ màu nhôm bạc. Nên dùng ốp.'],
        ['Nặng 231 g', 'Máy to và nặng, cầm một tay lâu sẽ mỏi. Tay nhỏ nên cầm thử trước khi mua.'],
        ['Bản Mỹ chỉ eSIM', 'Máy bản Mỹ, Nhật không có khe SIM, chỉ dùng eSIM. Bản Việt Nam có 1 nano SIM và eSIM.'],
        ['Sạc nhanh cần củ 40W', 'Muốn đạt 50% trong 20 phút phải dùng củ 40W trở lên. Củ 20W cũ vẫn sạc được nhưng chậm hơn.'],
      ],
    },
    faq: [
      ['iPhone 17 Pro Max khác 16 Pro Max thế nào?', 'Pin xem video lâu hơn (37 so với 33 giờ), RAM 12 GB, tele 48MP có mức 8x, camera trước 18MP Center Stage, màn sáng tới 3.000 nit, thân nhôm có buồng hơi tản nhiệt thay cho khung titan.'],
      ['Máy có dùng Apple Intelligence không?', 'Có, Apple ghi iPhone 17 Pro Max hỗ trợ Apple Intelligence. Các tính năng có tiếng Việt hay chưa tuỳ theo Apple cập nhật.'],
      ['Máy có chống nước không?', 'Có, đạt chuẩn IP68: ngâm ở độ sâu tối đa 6 m trong 30 phút. Bạn vẫn không nên cố ý ngâm máy hay mang đi bơi, vì nước vào máy không được bảo hành.'],
      ['Máy dùng được 2 SIM không?', 'Bản Việt Nam dùng 1 nano SIM và 1 eSIM cùng lúc. Bản Mỹ chỉ dùng eSIM. Máy tại shop là bản nào thì ghi ở trang của từng máy.'],
    ],
    source: 'Thông số theo trang thông số kỹ thuật của Apple Việt Nam và Wikipedia, cập nhật ngày 20/12/2026.',
  },
  {
    path: '/iphone-14-pro-max',
    compare: { man: ['6,7 inch', 'OLED ProMotion 120Hz'], chip: ['A16 Bionic', 'RAM 6 GB'], camera: ['48MP', 'Tele 3x, góc rộng 12MP'], pin: ['4.323 mAh', 'Xem video tới 29 giờ'], nang: ['240 g', 'Dày 7,85 mm'], nuoc: ['IP68', 'Sâu 6 m trong 30 phút'] },
    showcaseImage: '/images/may/iphone-14-pro-max.jpg', // ảnh minh hoạ cho ô máy ở trang chủ
    model: 'iPhone 14 Pro Max',
    match: /^iphone 14 pro max\b/i,
    description: 'iPhone 14 Pro Max màn 6,7 inch có Dynamic Island, chip A16 Bionic, camera 48MP và tele 3x, xem video tới 29 giờ. Thông số, điểm cần lưu ý trước khi mua và máy đang có tại Happyphone, xã Hàm Tân.',
    share: 'Màn 6,7 inch Dynamic Island, camera 48MP, pin xem video tới 29 giờ. Xem thông số và máy đang có tại shop.',
    lead: 'Đời iPhone đầu tiên có Dynamic Island và camera 48MP.<br>Màn 6,7 inch 120Hz, pin xem video tới 29 giờ.',
    highlights: [
      ['Dynamic Island', 'Vùng đen trên màn hiện cuộc gọi, nhạc, hẹn giờ, chỉ đường ngay trước mắt.'],
      ['48MP', 'Camera chính 48MP chống rung dịch chuyển cảm biến, chụp đêm, chụp người rõ nét.'],
      ['6,7 inch', 'Màn OLED ProMotion 120Hz, luôn bật, sáng tới 2.000 nit ngoài trời.'],
      ['29 giờ', 'Thời gian xem video theo Apple công bố, dùng thoải mái cả ngày.'],
      ['Thép không gỉ', 'Khung thép không gỉ sáng bóng, mặt trước Ceramic Shield, chống nước IP68.'],
      ['Phát hiện va chạm', 'Máy tự nhận biết tai nạn xe nghiêm trọng và gọi cấp cứu nếu bạn không phản hồi.'],
    ],
    design: {
      title: 'Khung thép, Dynamic Island',
      text: 'Khung thép không gỉ, mặt lưng kính nhám. Phần khuyết tai thỏ được thay bằng Dynamic Island. Thân máy dày 7,85 mm, nặng 240 g.',
      colors: [['#594f63', 'Tía Đậm'], ['#f4e8ce', 'Gold'], ['#e3e4e1', 'Bạc'], ['#403e3d', 'Đen Ánh Thép']],
      compare: {
        title: 'Trọng lượng',
        unit: 'g',
        rows: [['iPhone 14 Pro Max', 240], ['iPhone 17 Pro Max', 231], ['iPhone 16 Pro Max', 227], ['iPhone 15 Pro Max', 221]],
      },
    },
    sections: [
      {
        id: 'camera',
        nav: 'Camera',
        title: 'Camera chính 48MP đầu tiên trên iPhone',
        facts: [
          ['Chính 48MP', 'Ống kính 24 mm, khẩu f/1.78, chống rung dịch chuyển cảm biến thế hệ 2. Có mức zoom 2x chất lượng cao.'],
          ['Tele 3x', 'Ống kính 77 mm, khẩu f/2.8, chống rung quang học. Chụp chân dung, chụp xa vừa phải.'],
          ['Góc siêu rộng 12MP', 'Góc nhìn 120°, chụp phong cảnh, nhóm đông người. Camera trước 12MP có tự lấy nét.'],
        ],
      },
      {
        id: 'hieu-nang',
        nav: 'Hiệu năng và pin',
        title: 'Vẫn mượt cho nhu cầu hằng ngày',
        facts: [
          ['Chip A16 Bionic', 'CPU 6 nhân, GPU 5 nhân, Neural Engine 16 nhân, RAM 6 GB. Lướt web, mạng xã hội, chơi game mượt.'],
          ['Pin 4.323 mAh', 'Xem video tới 29 giờ, xem video trực tuyến tới 25 giờ theo công bố của Apple.'],
          ['Quay 4K 60fps', 'Có chế độ Điện ảnh 4K HDR 30fps và chế độ Hành động chống rung khi vừa đi vừa quay.'],
        ],
      },
    ],
    caveats: {
      note: 'Đây là máy ra mắt năm 2022. Shop ghi rõ vài điều để bạn chọn đúng máy.',
      facts: [
        ['Cổng Lightning', 'Không dùng chung dây sạc USB‑C với máy Android hay iPhone đời mới. Sạc 50% mất khoảng 35 phút với củ 20W.'],
        ['Không có Apple Intelligence', 'Các tính năng Apple Intelligence chỉ có trên iPhone 15 Pro trở lên, máy này không dùng được.'],
        ['Nặng 240 g', 'Khung thép nên nặng hơn các đời Pro Max sau, cầm một tay lâu sẽ mỏi.'],
        ['Bản Mỹ chỉ eSIM', 'Máy bản Mỹ không có khe SIM, chỉ dùng eSIM. Bản Việt Nam có 1 nano SIM và eSIM.'],
      ],
    },
    faq: [
      ['Máy còn được cập nhật iOS không?', 'Còn. Theo Wikipedia, iPhone 14 Pro Max đã nhận bản iOS 27.3 ra ngày 14/12/2026, nhưng không có các tính năng Apple Intelligence.'],
      ['Máy có chống nước không?', 'Có, đạt chuẩn IP68: ngâm ở độ sâu tối đa 6 m trong 30 phút. Bạn vẫn không nên cố ý ngâm máy hay mang đi bơi, vì nước vào máy không được bảo hành.'],
      ['Máy có sạc không dây được không?', 'Được. Sạc MagSafe tới 15W, sạc không dây chuẩn Qi tới 7,5W.'],
      ['Nên mua 14 Pro Max hay 15 Pro Max?', 'Bản 15 Pro Max có cổng USB‑C, khung titan nhẹ hơn, tele 5x và dùng được Apple Intelligence. Bản 14 Pro Max vẫn có màn 120Hz, Dynamic Island, camera 48MP, giá mềm hơn. Bạn nhắn Zalo để shop tư vấn theo nhu cầu.'],
    ],
    source: 'Thông số theo trang thông số kỹ thuật của Apple Việt Nam và Wikipedia, cập nhật ngày 20/12/2026.',
  },
  {
    path: '/iphone-12-pro-max',
    compare: { man: ['6,7 inch', 'Super Retina XDR OLED 60Hz'], chip: ['A14 Bionic', 'RAM 6 GB · 5G'], camera: ['12MP', 'Ba camera, tele 2,5x'], pin: ['3.687 mAh', 'Xem video tới 20 giờ'], nang: ['228 g', 'Mỏng 7,4 mm'], nuoc: ['IP68', 'Sâu 6 m trong 30 phút'] },
    showcaseImage: '/images/may/iphone-12-pro-max.jpg', // ảnh minh hoạ cho ô máy ở trang chủ
    model: 'iPhone 12 Pro Max',
    match: /^iphone 12 pro max\b/i,
    description: 'iPhone 12 Pro Max màn 6,7 inch OLED, khung thép viền vuông, ba camera 12MP có tele 2,5x và LiDAR, chip A14 Bionic có 5G. Thông số, điểm cần lưu ý và máy đang có tại Happyphone, xã Hàm Tân.',
    share: 'Màn lớn 6,7 inch OLED, khung thép viền vuông sang, ba camera 12MP có tele 2,5x. Xem thông số và máy đang có tại shop.',
    lead: 'Màn hình lớn 6,7 inch OLED, khung thép viền vuông.<br>Ba camera 12MP có tele 2,5x và cảm biến LiDAR, hỗ trợ 5G.',
    highlights: [
      ['6,7 inch', 'Màn Super Retina XDR OLED rộng rãi, xem phim, đọc chữ rõ nét, sáng HDR tới 1.200 nit.'],
      ['Khung thép', 'Khung thép không gỉ viền phẳng bóng bẩy, mặt trước Ceramic Shield, chống nước IP68.'],
      ['Ba camera 12MP', 'Chính chống rung dịch chuyển cảm biến, góc siêu rộng và tele zoom quang 2,5x.'],
      ['A14 Bionic', 'Chip 5 nm, RAM 6 GB, hỗ trợ 5G, dùng mượt các nhu cầu hằng ngày.'],
      ['Mỏng 7,4 mm', 'Mỏng hơn cả 14 Pro Max, 15 Pro Max và 16 Pro Max dù vẫn dùng màn 6,7 inch.'],
      ['MagSafe 15W', 'Hỗ trợ sạc không dây nam châm MagSafe 15W và đầy đủ phụ kiện hít lưng.'],
    ],
    design: {
      title: 'Viền vuông khung thép, màn to mà thân mỏng',
      text: 'Đời Pro Max đầu tiên quay lại thiết kế viền phẳng bằng thép không gỉ, mặt lưng kính nhám và mặt trước Ceramic Shield. Thân máy chỉ dày 7,4 mm, nặng 228 g.',
      colors: [['#3b5362', 'Xanh Thái Bình Dương'], ['#f3e4c8', 'Vàng'], ['#e6e6e4', 'Bạc'], ['#4b4a48', 'Than Chì']],
      compare: {
        title: 'Độ dày thân máy',
        unit: 'mm',
        rows: [['iPhone 12 Pro Max', 7.4], ['iPhone 14 Pro Max', 7.85], ['iPhone 15 Pro Max', 8.25], ['iPhone 16 Pro Max', 8.25]],
      },
    },
    sections: [
      {
        id: 'camera',
        nav: 'Camera',
        title: 'Ba camera 12MP có LiDAR, chụp đêm rõ',
        facts: [
          ['Chính 12MP', 'Khẩu f/1.6, chống rung dịch chuyển cảm biến giúp ảnh thiếu sáng ít nhòe hơn.'],
          ['Tele 12MP, zoom 2,5x', 'Ống kính 65 mm, khẩu f/2.2, chống rung quang học. Chụp chân dung, xóa phông tự nhiên.'],
          ['Góc siêu rộng & LiDAR', 'Góc nhìn 120°, cảm biến LiDAR hỗ trợ lấy nét nhanh ban đêm và quay video 4K Dolby Vision 60fps.'],
        ],
      },
      {
        id: 'hieu-nang',
        nav: 'Hiệu năng và pin',
        title: 'Đủ mượt hằng ngày, hỗ trợ 5G và MagSafe',
        facts: [
          ['Chip A14 Bionic', 'CPU 6 nhân, GPU 4 nhân, RAM 6 GB. Lướt web, mạng xã hội, Zalo, YouTube và đa số game nhẹ–trung bình vẫn ổn định.'],
          ['Pin 3.687 mAh', 'Xem video tới 20 giờ theo Apple công bố lúc mới ra. Với máy cũ đã chai pin, có thể thay pin dung lượng cao Molithor 4.640 mAh ngay tại shop.'],
          ['Sạc nhanh & MagSafe', 'Sạc dây đạt 50% trong 30 phút với củ 20W trở lên. Sạc không dây MagSafe tới 15W, chuẩn Qi tới 7,5W.'],
        ],
      },
    ],
    caveats: {
      note: 'Đây là máy ra mắt năm 2020. Shop ghi rõ các điểm giới hạn để bạn chọn đúng nhu cầu.',
      facts: [
        ['Màn hình 60Hz', 'Chưa có màn hình 120Hz mượt như từ iPhone 13 Pro Max trở lên.'],
        ['Cổng Lightning', 'Dùng cáp Lightning, không dùng chung dây sạc USB‑C với máy Android hay iPhone 15 trở về sau.'],
        ['Không có Apple Intelligence', 'Các tính năng AI Apple Intelligence chỉ hỗ trợ từ iPhone 15 Pro trở lên.'],
        ['Pin cũ thường đã chai', 'Do ra mắt từ 2020, pin zin theo máy thường còn dưới 80%. Shop có sẵn pin dung lượng cao Molithor (bảo hành 12 tháng) nếu bạn muốn thay mới dùng cho sướng.'],
      ],
    },
    faq: [
      ['iPhone 12 Pro Max dùng năm 2026 còn mượt không?', 'Với nhu cầu phổ thông như nghe gọi, Zalo, Facebook, YouTube, chụp ảnh và chơi game nhẹ–vừa thì chip A14 Bionic cùng 6 GB RAM vẫn đáp ứng tốt, màn 6,7 inch to rõ dễ nhìn.'],
      ['Pin 12 Pro Max yếu thì thay pin mới có lâu không?', 'Thay pin dung lượng cao Molithor 4.640 mAh ngay tại shop chỉ mất 30–60 phút, bảo hành 12 tháng hoặc 500 chu kỳ sạc.'],
      ['Máy có chống nước không?', 'Có, đạt chuẩn IP68 (sâu tối đa 6 m trong 30 phút theo Apple lúc xuất xưởng). Tuy nhiên với máy đã qua sử dụng, bạn vẫn nên tránh nước vì nước vào máy không được bảo hành.'],
      ['Nên mua 12 Pro Max hay ráng lên 14 Pro Max?', '14 Pro Max có màn 120Hz, Dynamic Island, camera 48MP và pin lớn hơn nhưng giá cao hơn đáng kể. Nếu bạn muốn iPhone màn to 6,7 inch, khung thép đẹp, có 5G trong tầm giá dưới 10 triệu thì 12 Pro Max rất hợp lý.'],
    ],
    source: 'Thông số theo trang thông số kỹ thuật của Apple và Wikipedia, cập nhật ngày 21/12/2026.',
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
        <div class="faq">${[...guide.faq, ['Mình xem máy trực tiếp ở đâu?', 'Bạn ghé Happyphone ở thôn Nghĩa Tân, xã Hàm Tân, tỉnh Lâm Đồng, mở cửa 8h00 – 20h00. Nhắn Zalo 09 3330 9192 trước để shop để sẵn máy cho bạn xem.']].map(([q, a]) => `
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
