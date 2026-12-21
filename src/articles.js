// Bài viết mục Chia sẻ kiến thức (/kien-thuc): trả lời đúng câu khách hay gõ trên Google và hỏi trên diễn đàn VOZ.
// Mỗi bài thuộc một trong 5 dạng (TYPES). Thông tin kỹ thuật lấy từ trang hỗ trợ của Apple, ghi nguồn ở `sources`.
// Ý kiến từ diễn đàn chỉ ghi là kinh nghiệm người dùng, không ghi như sự thật.
// Chữ trong các bài do mình viết sẵn (không lấy từ người dùng) nên được phép chứa thẻ HTML đơn giản.
// Thêm ảnh: đặt file vào public/images/kien-thuc/ rồi ghi `image`; bài chưa có ảnh vẫn hiện bình thường.
// Ảnh lấy của người khác (đã xin phép) thì ghi `imageCredit` và ghi tên tác giả dưới ảnh trong bài.

export const TYPES = {
  'kiem-tra': 'Kiểm tra trước khi mua',
  'co-sao-khong': 'Có sao không?',
  'la-gi': 'Là gì, khác gì?',
  'nen-mua': 'Nên mua máy nào?',
  'xu-ly-loi': 'Máy bị lỗi, xử lý sao?',
};

export const ARTICLES = [
  {
    slug: 'thay-pin-sua-iphone-tai-ham-tan-gia-bao-nhieu',
    type: 'la-gi',
    date: '2026-12-21',
    image: '/images/kien-thuc/pin-iphone-bao-nhieu-thi-nen-thay.jpg',
    imageAlt: 'Anh Trọng kiểm tra và thay pin iPhone tại Happyphone, xã Hàm Tân',
    title: 'Thay pin, thay màn hình iPhone tại Hàm Tân: giá bao nhiêu, chờ bao lâu?',
    description: 'Bảng giá trọn gói thay pin Molithor (400k–1,2 triệu), thay màn hình Tiger Soft OLED (1,1–2,15 triệu) tại Happyphone, thôn Nghĩa Tân, xã Hàm Tân. Làm 30–60 phút lấy ngay.',
    lead: 'Khách ở Hàm Tân và khu vực lân cận hay ngại gửi máy đi xa vì sợ tráo đồ, sợ chờ lâu hoặc báo một giá làm xong tính thêm tiền công. Bài này ghi rõ giá trọn gói, thời gian làm và bảo hành ngay tại Happyphone để bạn nắm trước khi mang máy qua.',
    body: `
      <h2>Giá thay pin iPhone dung lượng cao Molithor</h2>
      <p>Toàn bộ giá trên web đã gồm <b>pin chính hãng Molithor + công thay + bảo hành 12 tháng hoặc 500 chu kỳ sạc</b> (tuỳ điều kiện nào đến trước), không phát sinh thêm. Thay thường mất <b>30–60 phút</b>, bạn ngồi chờ lấy máy luôn.</p>
      <table class="compare-table">
        <thead>
          <tr><th>Đời iPhone</th><th>Dung lượng pin Molithor (pin gốc)</th><th>Giá trọn gói</th></tr>
        </thead>
        <tbody>
          <tr><td>iPhone SE 2020 / XS / XR</td><td>2.340 – 3.610 mAh</td><td>400.000đ – 550.000đ</td></tr>
          <tr><td>iPhone 11 / 11 Pro / 11 Pro Max</td><td>3.600 – 4.860 mAh (gốc 3.110 – 3.969)</td><td>600.000đ – 700.000đ</td></tr>
          <tr><td>iPhone 12 / 12 Pro / 12 Pro Max</td><td>3.320 – 4.640 mAh (gốc 2.815 – 3.687)</td><td>650.000đ – 750.000đ</td></tr>
          <tr><td>iPhone 13 / 13 Pro / 13 Pro Max</td><td>3.410 – 4.930 mAh (gốc 3.095 – 4.352)</td><td>700.000đ – 850.000đ</td></tr>
          <tr><td>iPhone 14 / 14 Pro / 14 Pro Max</td><td>3.490 – 4.890 mAh (gốc 3.200 – 4.323)</td><td>750.000đ – 950.000đ</td></tr>
          <tr><td>iPhone 15 / 15 Pro / 15 Pro Max</td><td>3.540 – 4.920 mAh (gốc 3.274 – 4.422)</td><td>800.000đ – 1.000.000đ</td></tr>
          <tr><td>iPhone 16 / 16 Pro / 16 Pro Max</td><td>3.820 – 5.200 mAh (gốc 3.561 – 4.685)</td><td>1.000.000đ – 1.200.000đ</td></tr>
        </tbody>
      </table>
      <p>Xem bảng giá chi tiết từng dòng và thông số từng mã pin tại trang <a href="/sua-chua#thay-pin">Sửa chữa – Thay pin</a>.</p>

      <h2>Giá thay màn hình iPhone Tiger Soft OLED</h2>
      <p>Shop dùng màn <b>Tiger Soft OLED</b> (tấm nền dẻo cùng kiểu màn zin, viền mỏng, dòng Pro có 120Hz). Giá đã gồm công thay, làm khoảng <b>30 phút</b> bạn ngồi xem thợ làm, không mất dữ liệu, <b>bảo hành cảm ứng 12 tháng (1 đổi 1)</b>:</p>
      <table class="compare-table">
        <thead>
          <tr><th>Đời iPhone</th><th>Tần số quét</th><th>Giá trọn gói</th></tr>
        </thead>
        <tbody>
          <tr><td>iPhone XS Max / 11 Pro / 11 Pro Max</td><td>60Hz</td><td>1.100.000đ – 1.220.000đ</td></tr>
          <tr><td>iPhone 12 / 12 Pro / 12 Pro Max</td><td>60Hz</td><td>1.400.000đ – 1.470.000đ</td></tr>
          <tr><td>iPhone 13 / 13 Pro / 13 Pro Max</td><td>60Hz – 120Hz</td><td>1.350.000đ – 1.650.000đ</td></tr>
          <tr><td>iPhone 14 / 14 Pro / 14 Pro Max</td><td>60Hz – 120Hz</td><td>1.350.000đ – 1.550.000đ</td></tr>
          <tr><td>iPhone 15 / 15 Pro / 15 Pro Max</td><td>60Hz – 120Hz</td><td>1.500.000đ – 1.650.000đ</td></tr>
          <tr><td>iPhone 16 / 16 Plus / 16 Pro / 16 Pro Max</td><td>60Hz – 120Hz</td><td>1.550.000đ – 2.050.000đ</td></tr>
          <tr><td>iPhone 17 / 17 Pro / 17 Pro Max / Air</td><td>120Hz</td><td>1.850.000đ – 2.150.000đ</td></tr>
        </tbody>
      </table>
      <p>Nếu máy chỉ nứt kính ngoài mà hình vẫn đẹp, cảm ứng vẫn mượt, bạn có thể chỉ cần <b>ép kính</b> cho tiết kiệm. Nhắn Zalo gửi ảnh lỗi để mình xem và báo giá trước.</p>

      <h2>Quy trình 4 bước rõ ràng tại shop</h2>
      <ol>
        <li><b>Kiểm tra miễn phí:</b> thử lỗi và các chức năng của máy. Không sửa không mất phí.</li>
        <li><b>Báo giá trước:</b> nói rõ linh kiện, giá trọn gói và chế độ bảo hành. Bạn đồng ý mới làm.</li>
        <li><b>Sửa lấy ngay:</b> thay pin 30–60 phút, thay màn khoảng 30 phút, bạn ngồi chờ hoặc xem thợ làm.</li>
        <li><b>Bàn giao &amp; phiếu bảo hành:</b> kiểm tra lại máy cùng bạn rồi giao phiếu ghi rõ thời hạn.</li>
      </ol>

      <h2>Địa chỉ và giờ làm việc</h2>
      <ul>
        <li><b>Tại Hàm Tân:</b> Thôn Nghĩa Tân, xã Hàm Tân, tỉnh Lâm Đồng · Mở cửa <b>8h00 – 20h00</b> hằng ngày.</li>
        <li><b>Zalo / Điện thoại:</b> 09 3330 9192 (anh Trọng, 7 năm kinh doanh iPhone tại TP.HCM về quê mở tiệm).</li>
        <li><b>Khách ở TP. Hồ Chí Minh:</b> shop có cửa hàng đối tác ở đường Ba Tháng Hai, phường Diên Hồng. Bạn nhắn Zalo trước để anh Trọng sắp xếp.</li>
      </ul>
    `,
    faq: [
      ['Mang máy tới kiểm tra mà không sửa có tốn phí không?', 'Không. Shop kiểm tra lỗi và báo giá miễn phí, bạn đồng ý mới làm.'],
      ['Thay pin hoặc thay màn hình có bị mất dữ liệu không?', 'Không. Thay pin và thay màn hình không đụng vào bộ nhớ máy nên ảnh, danh bạ và ứng dụng giữ nguyên. Tuy nhiên bạn vẫn nên sao lưu dữ liệu quan trọng trước khi sửa máy.'],
      ['Shop có nhận sửa máy Android (Samsung, Oppo, Xiaomi) không?', 'Trang web hiện giới thiệu chuyên sâu dịch vụ sửa iPhone. Với máy Android, iPad hay MacBook, bạn cứ nhắn Zalo 09 3330 9192 kèm đời máy và lỗi để anh Trọng xem có nhận được không nhé.'],
      ['Bảo hành dịch vụ sửa chữa tính thế nào?', 'Thay pin Molithor bảo hành 12 tháng hoặc 500 chu kỳ sạc; thay màn hình Tiger Soft OLED bảo hành cảm ứng 12 tháng (không bảo hành hiển thị như sọc, chảy mực, điểm chết); sửa lỗi sạc, loa, mic, camera bảo hành 6 tháng.'],
    ],
    sources: [
      ['Happyphone: Bảng giá thay pin Molithor & màn hình Tiger Soft OLED', 'https://happyphonehamtan.com/sua-chua'],
      ['Happyphone: Chính sách bảo hành', 'https://happyphonehamtan.com/bao-hanh'],
    ],
    related: ['/sua-chua', '/sua-chua#thay-man-hinh', '/kien-thuc/pin-molithor-co-tot-khong-test-thuc-te', '/bao-hanh'],
  },
  {
    slug: 'pin-molithor-co-tot-khong-test-thuc-te',
    type: 'co-sao-khong',
    date: '2026-12-21',
    image: '/images/kien-thuc/pin-molithor-co-tot-khong-test-thuc-te.jpg',
    imageAlt: 'Hộp pin dung lượng cao Molithor, viên pin L và iPhone 12 Pro Max trên bàn kiểm tra tại Happyphone',
    title: 'Pin iPhone Molithor có tốt không? Kết quả test gần 22 tiếng trên 12 Pro Max',
    description: 'Đánh giá thực tế pin dung lượng cao Molithor: test YouTube gần 22 tiếng trên 12 Pro Max, giấy tờ QCVN 101, UN 38.3, MSDS, báo pin không xác định và bảo hành 12 tháng.',
    lead: 'Khi pin iPhone tụt nhanh, nhiều người phân vân có nên thay pin dung lượng cao Molithor không, dùng có bền và an toàn không. Thay vì nói chung chung, bài này tổng hợp đúng kết quả test thực tế, giấy tờ kiểm định và cả những lưu ý thật sau khi thay.',
    body: `
      <h2>Pin Molithor là pin gì?</h2>
      <p>Molithor là thương hiệu <b>pin thay thế dung lượng cao chính hãng của hãng Molithor</b> (không phải pin do Apple sản xuất). Theo hãng công bố, pin Molithor có dung lượng cao hơn pin gốc tới <b>+28%</b> tuỳ đời máy, thiết kế <b>3 lớp bảo vệ</b> chống sạc quá, xả quá, quá nhiệt, và giữ <b>trên 80% dung lượng sau 800 chu kỳ sạc</b>.</p>

      <h2>Kết quả test thực tế trên iPhone 12 Pro Max</h2>
      <p>Pin gốc của iPhone 12 Pro Max là <b>3.687 mAh</b>, còn viên pin Molithor mã <code>MLT-IP 12PRO MAX-S</code> có dung lượng danh định <b>4.640 mAh</b> (thực tế tới 4.756 mAh). Khi anh Trọng lắp thực tế lên 12 Pro Max và mở YouTube chạy liên tục ở <b>độ sáng 50%, âm lượng 50%</b>, máy chạy được <b>gần 22 tiếng</b>. Video test này trên TikTok <code>@pinmolithorhcm</code> đã đạt hơn 87.000 lượt xem cùng nhiều phản hồi thực tế từ khách đã thay.</p>
      <p>Bạn có thể xem trực tiếp video test và bình luận của khách ngay ở mục <a href="/sua-chua#thay-pin">Thay pin trên trang Sửa chữa</a>.</p>

      <h2>Giấy tờ an toàn có thật (xem công khai)</h2>
      <p>Điểm giúp người dùng yên tâm khi chọn pin thay thế là giấy tờ thử nghiệm rõ ràng. Trên trang Sửa chữa của Happyphone có đăng ảnh chụp các giấy tờ của Molithor để bạn tự mở xem:</p>
      <ul>
        <li><b>QCVN 101:2020:</b> kết quả thử nghiệm an toàn theo quy chuẩn Việt Nam (mẫu pin iPhone 12 Pro Max).</li>
        <li><b>UN 38.3:</b> thử nghiệm an toàn khi vận chuyển pin lithium (mẫu pin iPhone 14 Pro Max).</li>
        <li><b>MSDS:</b> bảng chỉ dẫn an toàn vật liệu của pin (mẫu pin iPhone 12 Pro Max).</li>
        <li><b>Giấy bảo hộ nhãn hiệu:</b> nhãn hiệu Molithor đăng ký tại Trung Quốc.</li>
      </ul>

      <h2>Những điều cần biết trước khi thay (shop nói thẳng)</h2>
      <ul>
        <li><b>Thông báo trong Cài đặt:</b> Từ iPhone XS trở lên, khi thay bất kỳ loại pin nào không do Apple sản xuất, iOS có thể báo không xác minh được pin Apple chính hãng. Máy vẫn sạc và dùng bình thường. Theo Molithor, các mẫu pin cho <b>iPhone 12 trở lên và SE 2022</b> là bản có hỗ trợ chẩn đoán.</li>
        <li><b>Cách sạc để pin bền:</b> Tháng đầu nên sạc đầy 100%, sau đó cắm sạc lại khi còn khoảng 20%, dùng củ và cáp đạt chuẩn, hạn chế vừa sạc vừa chơi game nặng.</li>
        <li><b>Bảo hành rõ ràng:</b> Tại Happyphone, pin Molithor được <b>bảo hành 12 tháng hoặc 500 chu kỳ sạc</b> (tuỳ điều kiện nào đến trước). Lỗi do nhà sản xuất (không nhận sạc, phồng, tụt nhanh bất thường) được <b>đổi pin mới 1 đổi 1</b>. Không bảo hành khi rơi vỡ, vào nước, dùng sạc kém chất lượng, rách tem hoặc hao mòn tự nhiên.</li>
      </ul>
    `,
    faq: [
      ['Pin dung lượng cao có làm máy bị cộm hay nóng bất thường không?', 'Viên pin giữ đúng kích thước khoang pin của từng đời iPhone nên không làm cộm màn. Khi sạc nhanh máy có thể ấm nhẹ như bình thường; bạn nên dùng củ cáp đạt chuẩn và tránh vừa sạc vừa chơi game nặng.'],
      ['Pin Molithor có hiện phần trăm tình trạng pin không?', 'Theo Molithor, các bản pin cho iPhone 12 trở lên và iPhone SE 2022 hỗ trợ chẩn đoán. Với các đời từ XS đến 11 series hoặc khi chưa chạy chẩn đoán, máy có thể hiện mục Pin không xác định nhưng vẫn sạc và dùng bình thường.'],
      ['Thay pin Molithor tại Hàm Tân giá bao nhiêu?', 'Giá trọn gói đã gồm công thay từ 400.000đ đến 1.200.000đ tuỳ đời iPhone, thay mất 30–60 phút lấy ngay. Xem bảng giá đủ từng đời ở trang Sửa chữa.'],
    ],
    sources: [
      ['Molithor Việt Nam: Thông số kỹ thuật các mã pin', 'https://molithor.vn'],
      ['TikTok Pin Molithor HCM: Video test pin 12 Pro Max gần 22 tiếng', 'https://www.tiktok.com/@pinmolithorhcm/video/7585435048212565266'],
      ['Happyphone: Giấy chứng chỉ QCVN 101, UN 38.3, MSDS', 'https://happyphonehamtan.com/sua-chua#thay-pin'],
    ],
    related: ['/sua-chua#thay-pin', '/kien-thuc/pin-iphone-bao-nhieu-thi-nen-thay', '/kien-thuc/thay-pin-sua-iphone-tai-ham-tan-gia-bao-nhieu'],
  },
  {
    slug: 'thay-man-hinh-iphone-soft-oled-khac-gi-lcd-oled',
    type: 'la-gi',
    date: '2026-12-21',
    image: '/images/kien-thuc/thay-man-hinh-iphone-soft-oled-khac-gi-lcd-oled.jpg',
    imageAlt: 'Hộp màn hình Tiger Soft OLED, cụm màn hình siêu mỏng và iPhone trên bàn sửa máy tại Happyphone',
    title: 'Thay màn hình iPhone: màn Soft OLED khác gì màn LCD và OLED thường?',
    description: 'So sánh 3 loại màn thay thế iPhone (LCD, OLED tấm nền cứng, Soft OLED tấm nền dẻo): viền màn, màu đen, độ bền, 120Hz và khi nào chỉ cần ép kính.',
    lead: 'Khi bể màn hình iPhone, nhiều khách bất ngờ vì cùng một đời máy nhưng chỗ báo rất rẻ, chỗ báo cao hơn. Sự chênh lệch chủ yếu nằm ở 3 công nghệ màn thay thế: LCD, OLED thường (phôi cứng) và Soft OLED (phôi dẻo). Hiểu đúng để không tiếc tiền sau khi thay.',
    body: `
      <h2>Trước hết: kiểm tra xem có cần thay cả màn hình không</h2>
      <ul>
        <li><b>Chỉ cần ép kính (rẻ hơn, giữ màn zin):</b> Mặt kính ngoài nứt vỡ nhưng hình ảnh vẫn trong đẹp, không sọc, không đốm đen chảy mực và cảm ứng còn mượt đều.</li>
        <li><b>Phải thay nguyên bộ màn hình:</b> Màn bị sọc dọc/ngang, chảy mực đen/tím, liệt hoặc loạn cảm ứng, hoặc màn tối đen không lên hình dù máy vẫn rung/đổ chuông.</li>
      </ul>

      <h2>So sánh 3 loại màn hình thay thế trên thị trường</h2>
      <table class="compare-table">
        <thead>
          <tr><th>Tiêu chí</th><th>LCD (rẻ nhất)</th><th>OLED thường (phôi cứng)</th><th>Soft OLED (phôi dẻo)</th></tr>
        </thead>
        <tbody>
          <tr><td>Tấm nền</td><td>Đèn nền LCD phía sau</td><td>OLED tấm nền cứng</td><td>OLED tấm nền dẻo, cùng kiểu màn zin iPhone</td></tr>
          <tr><td>Viền đen</td><td>Dày hơn màn zin rõ</td><td>Viền dưới (cằm) dày hơn zin</td><td>Mỏng đều 4 cạnh, sát màn zin nhất</td></tr>
          <tr><td>Màu đen &amp; pin</td><td>Màu đen ngả xám, hao pin hơn</td><td>Màu đen sâu, tiết kiệm pin</td><td>Màu đen sâu, màu tươi, mỏng nhẹ</td></tr>
          <tr><td>120Hz (dòng Pro)</td><td>Không</td><td>Thường chỉ 60Hz</td><td>Bản dòng Pro hỗ trợ 120Hz</td></tr>
        </tbody>
      </table>

      <h2>Vì sao Happyphone chọn màn Tiger Soft OLED?</h2>
      <p>Với những đời iPhone từ XS Max tới 17 Pro Max, lắp màn LCD tuy rẻ nhưng màn dày hơn, viền to và hao pin hơn. Shop chọn dùng <b>màn Tiger Soft OLED</b> vì cho cảm giác nhìn và vuốt gần màn zin nhất trong nhóm màn linh kiện thay thế, đồng thời giá vẫn mềm hơn rất nhiều so với màn hãng.</p>
      <p>Tuy nhiên shop cũng nói rõ: đây là <b>màn linh kiện thay thế của thương hiệu Tiger</b>, không phải màn do Apple sản xuất, nên đặt sát cạnh màn zin có thể chênh nhẹ về tông màu hoặc độ sáng tối đa.</p>

      <h2>Thời gian thay, thông báo linh kiện và bảo hành</h2>
      <ul>
        <li><b>Thời gian thay:</b> khoảng <b>30 phút</b>, bạn ngồi xem thợ làm trực tiếp, không mất dữ liệu.</li>
        <li><b>Thông báo trên iPhone:</b> Từ iPhone 11 trở lên, Cài đặt có thể hiện dòng không xác minh được màn hình chính hãng Apple (và có thể mất True Tone). Máy vẫn dùng bình thường.</li>
        <li><b>Bảo hành tại Happyphone:</b> <b>Bảo hành cảm ứng 12 tháng (lỗi cảm ứng 1 đổi 1)</b>. Không bảo hành phần hiển thị (sọc, chảy mực, điểm chết) vì các lỗi này thường phát sinh do rơi rớt, cấn hoặc đè mạnh sau khi dùng.</li>
      </ul>
    `,
    faq: [
      ['Màn Soft OLED có dùng được 120Hz trên iPhone Pro / Pro Max không?', 'Có. Trong bảng giá màn Tiger Soft OLED tại Happyphone, các đời iPhone 13 Pro/Pro Max, 14 Pro/Pro Max, 15 Pro/Pro Max, 16 Pro/Pro Max và dòng 17 đều là bản 120Hz.'],
      ['Thay màn hình xong có bị mất Face ID không?', 'Không, nếu cụm cảm biến Face ID gốc của máy chưa hỏng trước đó thì thợ sẽ chuyển sang màn mới và Face ID vẫn hoạt động bình thường.'],
      ['Giá thay màn Soft OLED tại Happyphone đã gồm công chưa?', 'Rồi. Toàn bộ giá trên trang Sửa chữa (từ 1.100.000đ đến 2.150.000đ tuỳ đời máy) đều đã bao gồm linh kiện và công thay, không phát sinh thêm.'],
    ],
    sources: [
      ['Apple: Giới thiệu về màn hình iPhone chính hãng', 'https://support.apple.com/vi-vn/103256'],
      ['Happyphone: Bảng giá thay màn hình Tiger Soft OLED', 'https://happyphonehamtan.com/sua-chua#thay-man-hinh'],
    ],
    related: ['/sua-chua#thay-man-hinh', '/kien-thuc/thay-pin-sua-iphone-tai-ham-tan-gia-bao-nhieu', '/bao-hanh'],
  },
  {
    slug: 'huawei-pura-x-view-dung-o-viet-nam',
    type: 'nen-mua',
    date: '2026-12-19',
    image: '/images/kien-thuc/huawei-pura-x-view-dung-o-viet-nam.jpg',
    imageAlt: 'Mặt lưng Huawei Pura X View màu trắng với cụm camera hình viên thuốc. Ảnh: Nguyễn Quang Thái',
    imageCredit: 'Ảnh: <a href="https://www.facebook.com/nqthai.itshop" target="_blank" rel="noopener">Nguyễn Quang Thái</a>',
    title: 'Huawei Pura X View: máy đẹp, pin 7.000 mAh, nhưng dùng ở Việt Nam có tiện không?',
    description: 'Huawei Pura X View màn hình rộng 6,39 inch, pin 7.000 mAh, mỏng 6,68 mm. Chạy HarmonyOS 7 không cài thẳng ứng dụng Android: Zalo, Facebook, ngân hàng nào dùng được, nào chưa.',
    lead: 'Huawei Pura X View gây chú ý vì màn hình gần vuông, thân mỏng mà pin rất lớn. Nhưng câu người Việt hỏi nhiều nhất không phải cấu hình, mà là: mua về có dùng được Zalo, Facebook, app ngân hàng không? Bài này trả lời thẳng câu đó.',
    body: `
      <h2>Máy này đặc biệt ở đâu?</h2>
      <p>Đa số điện thoại bây giờ màn hình dài và hẹp. Pura X View thì ngược lại: màn hình <b>6,39 inch</b> độ phân giải 2232 × 1320, rộng và ngắn hơn hẳn, cầm trên tay nhìn gần vuông. Xem ảnh, đọc báo, xem video thấy thoáng hơn, máy lại gọn.</p>
      <div class="post-gallery">
        <figure><img src="/images/kien-thuc/huawei-pura-x-view-1.jpg" alt="Huawei Pura X View đặt trên bàn gỗ" width="720" height="956" loading="lazy"></figure>
        <figure><img src="/images/kien-thuc/huawei-pura-x-view-2.jpg" alt="Mặt lưng trắng có vân của Huawei Pura X View" width="720" height="956" loading="lazy"></figure>
        <figure><img src="/images/kien-thuc/huawei-pura-x-view-3.jpg" alt="Cầm Huawei Pura X View trên tay" width="720" height="960" loading="lazy"></figure>
        <figcaption>Ảnh: <a href="https://www.facebook.com/nqthai.itshop" target="_blank" rel="noopener">Nguyễn Quang Thái</a>, dùng với sự đồng ý của tác giả.</figcaption>
      </div>

      <h2>Thông số chính (theo Huawei)</h2>
      <table class="compare-table">
        <tbody>
          <tr><td>Màn hình</td><td>OLED 6,39 inch, 2232 × 1320, 120Hz, kính Kunlun</td></tr>
          <tr><td>Chip</td><td>Kirin 9030S, RAM 12 GB, bộ nhớ 256 GB, 512 GB hoặc 1 TB</td></tr>
          <tr><td>Camera sau</td><td>Chính 200MP có chống rung, tele tiềm vọng 50MP zoom quang khoảng 3,7x, góc rộng 8MP</td></tr>
          <tr><td>Camera trước</td><td>50MP</td></tr>
          <tr><td>Pin, sạc</td><td>7.000 mAh, sạc dây 66W, sạc không dây 50W</td></tr>
          <tr><td>Thân máy</td><td>Mỏng 6,68 mm, nặng khoảng 201 g, chống nước IP68 và IP69</td></tr>
          <tr><td>SIM</td><td>2 nano SIM và eSIM</td></tr>
          <tr><td>Mở khóa</td><td>Vân tay ở cạnh bên</td></tr>
          <tr><td>Hệ điều hành</td><td>HarmonyOS 7</td></tr>
        </tbody>
      </table>
      <p>Điểm đáng nói nhất là pin 7.000 mAh trong thân máy chỉ 6,68 mm. Anh Nguyễn Quang Thái, người dùng máy hằng ngày, nhận xét pin tụt rất chậm, dùng thoải mái cả ngày.</p>

      <h2>Vấn đề lớn nhất: ứng dụng</h2>
      <p>HarmonyOS 7 không còn chạy ứng dụng Android như các máy Huawei đời cũ. Máy <b>không cài thẳng được file APK</b> và không có Google Play. Muốn dùng ứng dụng Android phải qua một ứng dụng trung gian (như ZhuoyiTong hay EasyAbroad), và không phải ứng dụng nào cũng chạy.</p>
      <p>Anh Nguyễn Quang Thái thử trên máy của mình và chia sẻ kết quả:</p>
      <ul>
        <li><b>Dùng được:</b> Facebook, Messenger, Instagram, Zalo, Telegram, Google Maps, YouTube, Gmail, VPBank NEO, VNeID, eTax Mobile, Shopee, ChatGPT…</li>
        <li><b>Chưa dùng được:</b> một số app ngân hàng bảo mật cao như VCB Digibank, Sacombank Pay.</li>
        <li><b>Bàn phím:</b> Gboard, Laban Key cài được nhưng không đặt làm bàn phím chính được. Có bàn phím VietKey trong kho AppGallery gõ Telex tốt.</li>
        <li><b>Dùng được nhưng chưa trọn vẹn:</b> lướt Facebook không mượt bằng ứng dụng gốc của máy; YouTube chỉ chọn được tối đa 1080p.</li>
      </ul>
      <p>Kết quả này còn tùy phiên bản ứng dụng và bản cập nhật của máy, nên có thể khác theo thời gian.</p>

      <h2>Có nên mua không?</h2>
      <ul>
        <li><b>Nên mua nếu</b> bạn thích máy lạ, đẹp, pin trâu, và có sẵn một chiếc iPhone hoặc Android khác để dùng app ngân hàng hay app công việc.</li>
        <li><b>Chưa nên mua nếu</b> đây là chiếc điện thoại duy nhất của bạn, hoặc bạn cần chắc chắn mọi app ngân hàng đều chạy.</li>
      </ul>
      <p>Bạn đang dùng ngân hàng nào, app công việc nào thì nhắn shop trước. Shop kiểm tra giúp bạn trước khi quyết định.</p>
    `,
    faq: [
      ['Huawei Pura X View có cài được Zalo, Facebook không?', 'Theo người dùng thử thực tế, Zalo, Facebook, Messenger đều chạy được qua ứng dụng trung gian. Facebook lướt chưa mượt bằng ứng dụng gốc của máy.'],
      ['Máy có Google Play không?', 'Không. Máy chạy HarmonyOS 7, không có Google Play và không cài thẳng file APK. Ứng dụng Android phải chạy qua ứng dụng trung gian.'],
      ['Máy có tiếng Việt, gõ tiếng Việt được không?', 'Gõ tiếng Việt được bằng bàn phím VietKey trong kho AppGallery của Huawei. Gboard và Laban Key không đặt làm bàn phím chính được.'],
      ['Máy có dùng 2 SIM không?', 'Có. Máy có 2 khe nano SIM và hỗ trợ eSIM, dùng cùng lúc tối đa 2 số.'],
    ],
    sources: [
      ['Huawei: Thông số Pura X View', 'https://consumer.huawei.com/cn/phones/pura-x-view/specs/'],
      ['Nguyễn Quang Thái: Review Huawei Pura X View (bài viết và ảnh)', 'https://www.facebook.com/share/p/1CbfNxYo6K/'],
    ],
    related: ['/san-pham'],
  },
  {
    slug: 'kiem-tra-iphone-cu-truoc-khi-mua',
    image: '/images/kien-thuc/kiem-tra-iphone-cu-truoc-khi-mua.jpg',
    imageAlt: 'Anh Trọng, chủ Happyphone, chỉ khách cách kiểm tra iPhone cũ tại bàn',
    type: 'kiem-tra',
    date: '2026-12-19',
    title: 'Kiểm tra iPhone cũ trước khi mua: 10 bước tự làm trong 15 phút',
    description: 'Cách tự kiểm tra iPhone cũ trước khi trả tiền: khóa iCloud, máy lock, linh kiện không xác định, pin, Face ID, màn hình. Làm theo từng bước, không cần phần mềm.',
    lead: 'Mua iPhone cũ, điều đáng sợ nhất không phải máy trầy mà là máy dính iCloud, máy lock hay máy đã thay linh kiện mà người bán không nói. Đây là 10 bước bạn tự làm được ngay tại chỗ, không cần mang theo máy tính.',
    body: `
      <h2>Trước khi đi xem máy</h2>
      <p>Giá rẻ bất thường là dấu hiệu đầu tiên. Trên diễn đàn VOZ có nhiều trường hợp máy được chào giá thấp hơn mặt bằng vài triệu, kiểm tra kỹ mới thấy máy cài phần mềm vượt khóa. Máy rẻ hơn hẳn mặt bằng thì bạn càng phải kiểm tra kỹ.</p>

      <h2>10 bước kiểm tra tại chỗ</h2>
      <ol class="post-steps">
        <li><b>Nhờ người bán xóa máy trước mặt bạn.</b> Vào Cài đặt &gt; Cài đặt chung &gt; Chuyển hoặc đặt lại iPhone &gt; Xóa tất cả nội dung và cài đặt. Theo Apple, bạn chỉ nên mua khi máy hiện màn hình "Xin chào" sau khi xóa. Người bán không chịu xóa máy thì bạn nên bỏ qua.</li>
        <li><b>Không còn tài khoản của chủ cũ.</b> Nếu lúc cài đặt máy đòi Apple ID của người khác (Khóa kích hoạt) thì đừng mua. Máy hiện "iPhone bị khóa cho chủ sở hữu" thì càng không.</li>
        <li><b>Không phải máy lock.</b> Vào Cài đặt &gt; Cài đặt chung &gt; Giới thiệu, tìm dòng "Khóa nhà cung cấp". Ghi "Không có giới hạn SIM" là máy quốc tế. Ghi tên nhà mạng là máy lock, phải dùng SIM ghép.</li>
        <li><b>Gắn SIM của bạn vào gọi thử.</b> Gọi đi, nghe được, có sóng 4G. Máy bản Mỹ từ iPhone 14 trở đi không có khe SIM, bạn cần thử bằng eSIM.</li>
        <li><b>Xem lịch sử linh kiện.</b> Cũng trong Cài đặt chung &gt; Giới thiệu, nếu máy từng sửa sẽ có mục "Lịch sử bộ phận và dịch vụ". Ghi "Chính hãng" là thay đồ Apple. Ghi "Không xác định" là linh kiện không chính hãng hoặc chưa được kích hoạt với máy.</li>
        <li><b>Đối chiếu số IMEI.</b> Bấm *#06# để hiện IMEI. Số này phải khớp với số trong Cài đặt &gt; Giới thiệu và số in trên khay SIM (nếu có khay).</li>
        <li><b>Thử Face ID vài lần.</b> Cài khuôn mặt của bạn rồi khóa, mở khoảng 5 lần. Mở không được hoặc máy báo lỗi Face ID thì nên bỏ qua.</li>
        <li><b>Xem tình trạng pin.</b> Vào Cài đặt &gt; Pin &gt; Tình trạng pin. Dưới 80% là đến lúc thay pin, bạn nên trừ tiền thay pin vào giá mua.</li>
        <li><b>Soi màn hình.</b> Mở một ảnh nền trắng, xem có điểm chết, ám màu, sọc không. Giữ một biểu tượng ứng dụng rồi kéo đi khắp màn hình để thử cảm ứng.</li>
        <li><b>Thử hết các bộ phận còn lại.</b> Tất cả camera (cả camera trước), loa ngoài, micrô (ghi âm rồi nghe lại), Wi-Fi, Bluetooth, sạc, rung, nút bấm, và cảm biến tiệm cận (gọi điện, áp máy vào tai thì màn hình phải tắt).</li>
      </ol>

      <h2>"Linh kiện không xác định" có nên mua không?</h2>
      <p>Không hẳn là máy lỗi. Thường là máy đã thay pin hay màn hình không chính hãng. Máy vẫn dùng được, nhưng không còn nguyên bản như lúc mua, nên giá phải thấp hơn máy nguyên bản. Người bán phải nói rõ máy đã thay gì.</p>

      <h2>Những điều 10 bước trên chưa phát hiện được</h2>
      <p>Theo kinh nghiệm người dùng trên VOZ, kiểm tra tại chỗ phát hiện được phần lớn máy có vấn đề nhưng không phải tất cả. Lỗi chập chờn (thỉnh thoảng mất sóng, tự khởi động lại) phải dùng vài ngày mới lộ. Vì vậy bạn nên mua ở nơi có <b>bao test</b>: trong mấy ngày đầu máy có lỗi thì được đổi máy khác hoặc trả lại.</p>
    `,
    faq: [
      ['Kiểm tra iPhone cũ có cần dùng 3uTools không?', 'Không bắt buộc. Những gì quan trọng nhất (khóa iCloud, máy lock, lịch sử linh kiện, pin) đều xem được ngay trong Cài đặt. 3uTools cần máy tính, và theo một số người dùng thì số liệu pin trên đó không phải lúc nào cũng chính xác.'],
      ['Máy dựng là gì?', 'Là máy được ráp lại từ linh kiện của nhiều máy hỏng khác nhau. Dấu hiệu dễ thấy nhất là giá rẻ hơn hẳn mặt bằng, cùng với nhiều mục "Không xác định" trong lịch sử linh kiện.'],
      ['Máy bị iCloud ẩn có dùng được không?', 'Không nên mua. Máy vẫn có thể còn dính tài khoản của chủ cũ và bị khóa lại sau khi xóa máy hoặc cập nhật.'],
    ],
    sources: [
      ['Apple: Cách kiểm tra Khóa kích hoạt trước khi mua iPhone cũ', 'https://support.apple.com/vi-vn/108794'],
      ['Apple: Lịch sử bộ phận và dịch vụ trên iPhone', 'https://support.apple.com/vi-vn/102658'],
      ['VOZ: Đi mua iPhone cũ thì test những gì', 'https://voz.vn/t/di-mua-iphone-cu-thi-test-nhung-gi.819084/'],
    ],
    related: ['/san-pham', '/kien-thuc/iphone-ban-my-ll-a-vn-a-khac-gi'],
  },
  {
    slug: 'pin-iphone-bao-nhieu-thi-nen-thay',
    image: '/images/kien-thuc/pin-iphone-bao-nhieu-thi-nen-thay.jpg',
    imageAlt: 'Anh Trọng, chủ Happyphone, đang thay pin iPhone ở bàn làm việc',
    type: 'co-sao-khong',
    date: '2026-12-19',
    title: 'Pin iPhone còn bao nhiêu phần trăm thì nên thay? Thay pin có ảnh hưởng gì không?',
    description: 'Pin iPhone dưới 80% hay báo "Bảo trì" thì nên thay. Thay pin có mất dữ liệu, mất Face ID, mất chống nước không? Giải đáp theo hướng dẫn của Apple và kinh nghiệm người dùng.',
    lead: 'Câu khách hỏi nhiều nhất khi mang máy ra tiệm: "Pin còn 82% đã cần thay chưa?", "Thay xong có mất Face ID không?". Bài này trả lời từng câu, theo tài liệu của Apple.',
    body: `
      <h2>Xem tình trạng pin ở đâu?</h2>
      <p>Vào <b>Cài đặt &gt; Pin &gt; Tình trạng pin</b>. Dòng "Dung lượng tối đa" cho biết pin còn giữ được bao nhiêu so với lúc mới. Ví dụ 85% nghĩa là pin đầy bây giờ chỉ bằng 85% pin mới.</p>

      <h2>Còn bao nhiêu thì nên thay?</h2>
      <p>Theo Apple, pin iPhone được thiết kế để còn khoảng <b>80% sau 500 lần sạc</b> (iPhone 14 trở về trước) hoặc <b>sau 1.000 lần sạc</b> (iPhone 15 trở về sau), trong điều kiện bình thường. Dưới 80% là mốc nên thay.</p>
      <ul>
        <li><b>Trên 85%:</b> chưa cần thay. Nếu máy vẫn hao pin nhanh, nhiều khả năng do ứng dụng chạy ngầm hoặc vừa cập nhật iOS.</li>
        <li><b>80% đến 85%:</b> dùng nhẹ vẫn ổn. Dùng nhiều (chơi game, quay video, đi đường xa) thì nên tính tới việc thay.</li>
        <li><b>Dưới 80%, hoặc máy báo "Bảo trì":</b> nên thay. Máy dễ tắt đột ngột khi trời lạnh hay khi pin còn 10–20%.</li>
      </ul>

      <h2>"Bảo trì" trong Tình trạng pin là sao?</h2>
      <p>Máy báo như vậy khi pin đã chai nhiều. Apple nói đây không phải vấn đề an toàn: máy vẫn dùng được, chỉ là pin không còn bền và máy có thể chạy chậm lại.</p>

      <h2>Vì sao pin chai thì máy chạy chậm?</h2>
      <p>Khi pin yếu mà máy từng tự tắt đột ngột, iPhone tự bật chế độ quản lý hiệu năng để khỏi tắt tiếp. Theo Apple, lúc đó ứng dụng mở chậm hơn, màn hình tối hơn, loa nhỏ hơn. Thay pin mới thì máy chạy lại như thường.</p>

      <h2>Thay pin có ảnh hưởng gì không?</h2>
      <ul>
        <li><b>Mất dữ liệu?</b> Không. Thay pin không đụng tới bộ nhớ, ảnh và ứng dụng vẫn còn. Dù vậy bạn vẫn nên sao lưu iCloud trước khi sửa bất cứ thứ gì.</li>
        <li><b>Mất Face ID?</b> Không. Face ID chỉ bị ảnh hưởng khi sửa vào cụm camera trước hoặc màn hình làm hỏng cụm này. Thay pin không đụng tới chúng.</li>
        <li><b>Mất chống nước?</b> Mở máy ra là phải dán lại lớp keo chống nước ở viền. Bạn hỏi tiệm có dán lại keo mới không. Dù có dán lại, bạn cũng đừng để máy ngâm nước.</li>
        <li><b>Báo "pin không chính hãng"?</b> Từ iPhone XS trở về sau, pin thay ngoài có thể làm máy hiện thông báo không xác minh được pin, và phần trăm tình trạng pin có thể không chính xác. Máy vẫn dùng bình thường.</li>
      </ul>

      <h2>Kinh nghiệm người dùng hay nhắc nhau</h2>
      <p>Trên VOZ, nhiều người kể pin thay rẻ ở nơi không rõ nguồn gốc bị nhảy phần trăm, tắt đột ngột (người dùng gọi là "pin ảo"). Lời khuyên chung: thay ở nơi ghi rõ loại pin, dung lượng và có bảo hành.</p>
    `,
    faq: [
      ['Pin còn 80% thay có được không?', 'Được. 80% là mốc Apple dùng để khuyên thay pin. Thay sớm hơn một chút cũng không sao nếu bạn thấy máy không đủ dùng cả ngày.'],
      ['Thay pin xong có phải cài lại máy không?', 'Không. Bạn nhận lại máy với đầy đủ dữ liệu như trước.'],
      ['Có nên tắt "Sạc pin được tối ưu hóa"?', 'Không nên. Tính năng này giúp pin chai chậm hơn bằng cách chờ đến gần giờ bạn hay rút sạc mới sạc nốt lên 100%.'],
    ],
    sources: [
      ['Apple: Pin và hiệu năng iPhone', 'https://support.apple.com/vi-vn/iphone-battery-performance'],
      ['Apple: Lịch sử bộ phận và dịch vụ trên iPhone', 'https://support.apple.com/vi-vn/102658'],
      ['VOZ: Thảo luận thay pin iPhone', 'https://voz.vn/t/chot-thay-pin-cho-iphone-tat-ca-cho-het-vao-day.57124/'],
    ],
    related: ['/sua-chua'],
  },
  {
    slug: 'iphone-ban-my-ll-a-vn-a-khac-gi',
    image: '/images/kien-thuc/iphone-ban-my-ll-a-vn-a-khac-gi.jpg',
    imageAlt: 'Hai iPhone úp mặt, khay SIM và que chọc SIM trên bàn gỗ',
    type: 'la-gi',
    date: '2026-12-19',
    title: 'iPhone bản Mỹ LL/A, VN/A, ZP/A, X/A khác gì nhau? Máy lock, máy quốc tế là sao?',
    updated: '2026-12-19',
    description: 'Giải thích các ký hiệu LL/A, VN/A, ZP/A, X/A trên iPhone (cả iPhone 17, iPhone 18 chính hãng Việt Nam), máy lock và máy quốc tế khác nhau thế nào, bản Mỹ có khe SIM không. Cách tự xem máy của bạn là bản nào.',
    lead: 'Đi mua iPhone cũ sẽ nghe người bán nói "bản Mỹ quốc tế", "VN/A", "lock ghép SIM". Bài này giải thích từng từ, và chỉ cách tự xem máy bạn là bản gì trong 1 phút.',
    body: `
      <h2>Xem máy là bản nước nào</h2>
      <p>Vào <b>Cài đặt &gt; Cài đặt chung &gt; Giới thiệu</b>, bấm một lần vào dòng "Số kiểu máy" để nó đổi sang mã bắt đầu bằng chữ M (ví dụ MYxx3<b>VN/A</b>). Hai chữ trước "/A" cho biết máy bán ở đâu:</p>
      <ul>
        <li><b>LL/A:</b> máy bán ở Mỹ.</li>
        <li><b>J/A:</b> Nhật, <b>KH/A:</b> Hàn Quốc, <b>CH/A:</b> Trung Quốc.</li>
      </ul>
      <p><b>Máy chính hãng Việt Nam đổi mã theo từng đời</b>, nên đừng chỉ nhìn "có VN/A hay không":</p>
      <ul>
        <li><b>Đến iPhone 16:</b> mã <b>VN/A</b>.</li>
        <li><b>iPhone 17 và iPhone Air:</b> mã <b>ZP/A</b> (trước đây ZP/A là mã máy Hồng Kông).</li>
        <li><b>iPhone 18:</b> mã <b>X/A</b>. Mã này dùng chung với máy bán ở Úc, New Zealand và Singapore.</li>
      </ul>
      <p>Vì ZP/A và X/A dùng chung với nước khác, chỉ nhìn mã thì chưa chắc là máy Việt Nam. Muốn chắc, bạn xem thêm tem nhập khẩu và hoá đơn của nơi bán.</p>

      <h2>Bản Mỹ có khe SIM không?</h2>
      <p>Theo trang thông số của Apple, iPhone 14 trở về sau mua ở Mỹ <b>không có khe SIM</b>, chỉ dùng eSIM. Ở Việt Nam, Viettel, VinaPhone, MobiFone đều đổi được sang eSIM: bạn mang CCCD ra cửa hàng nhà mạng, giữ nguyên số. Bấm *#06#, thấy dòng EID là máy có eSIM.</p>
      <p>Máy Hồng Kông, Macau và Trung Quốc thường có 2 khe SIM vật lý.</p>

      <h2>Máy lock và máy quốc tế</h2>
      <ul>
        <li><b>Quốc tế:</b> dùng được SIM của mọi nhà mạng.</li>
        <li><b>Lock:</b> máy bán kèm hợp đồng nhà mạng ở nước ngoài, chỉ nhận SIM của nhà mạng đó. Ở Việt Nam muốn dùng phải gắn thêm "SIM ghép".</li>
      </ul>
      <p>Lưu ý: chữ LL/A <b>không</b> cho biết máy lock hay quốc tế, vì cả hai đều là LL/A. Muốn biết chắc, xem dòng "Khóa nhà cung cấp" trong Cài đặt &gt; Cài đặt chung &gt; Giới thiệu: ghi "Không có giới hạn SIM" là quốc tế.</p>

      <h2>Có nên mua máy lock không?</h2>
      <p>Theo nhiều người dùng trên VOZ, máy lock ghép SIM thỉnh thoảng mất sóng, phải ghép lại sau khi khởi động, và nhiều người ngại cập nhật iOS vì sợ mất sóng. Lời khuyên chung: máy lock rẻ hơn, hợp làm máy phụ. Máy dùng chính, nhận mã OTP ngân hàng thì nên chọn máy quốc tế hoặc VN/A.</p>

      <h2>VN/A và bản Mỹ quốc tế, chọn bản nào?</h2>
      <p>Cấu hình như nhau. Bản Mỹ thường rẻ hơn, nhưng đời 14 trở đi chỉ dùng eSIM. Bạn quen dùng 2 SIM vật lý hoặc hay tháo SIM ra lắp máy khác thì chọn VN/A cho tiện.</p>
    `,
    faq: [
      ['iPhone 18 mã X/A có phải hàng chính hãng Việt Nam không?', 'iPhone 18 bán chính hãng ở Việt Nam mang mã X/A. Nhưng mã X/A cũng dùng cho máy Úc, New Zealand, Singapore, nên bạn xem thêm tem nhập khẩu, hoá đơn để chắc máy phân phối ở Việt Nam.'],
      ['iPhone bản Mỹ có tiếng Việt không?', 'Có. Mọi iPhone đều chọn được tiếng Việt trong Cài đặt, không phân biệt bản nước nào.'],
      ['Máy bản Mỹ dùng được 2 số không?', 'Được, bằng 2 eSIM cùng lúc.'],
      ['Máy lock có cập nhật iOS được không?', 'Cập nhật được, nhưng nhiều người dùng kể sau khi cập nhật phải ghép SIM lại, có lúc mất sóng. Bạn nên hỏi người bán loại SIM ghép đang dùng trước khi cập nhật.'],
    ],
    sources: [
      ['Apple: Thông số kỹ thuật iPhone 15 Pro Max (mục SIM)', 'https://support.apple.com/vi-vn/111828'],
      ['VOZ: Tổng hợp các vấn đề trên iPhone lock', 'https://voz.vn/t/tong-hop-cac-van-de-tren-iphone-lock.728535/'],
      ['Genk: Mở hộp iPhone 18 Pro chính hãng Việt Nam (mã X/A)', 'https://genk.vn/mo-hop-iphone-18-pro-va-iphone-18-pro-max-chinh-hang-viet-nam-truoc-gio-mo-ban-silver-da-dep-hon-burgundy-nhu-mot-ly-vang-hao-hang-165260917193626724.chn'],
    ],
    related: ['/iphone-15-pro-max', '/kien-thuc/kiem-tra-iphone-cu-truoc-khi-mua'],
  },
  {
    slug: 'nen-mua-iphone-15-pro-max-hay-16-pro-max-cu',
    image: '/images/kien-thuc/nen-mua-iphone-15-pro-max-hay-16-pro-max-cu.jpg',
    imageAlt: 'Hai iPhone Pro Max màu titan đen và titan sa mạc đặt trên kệ gỗ',
    type: 'nen-mua',
    date: '2026-12-19',
    title: 'Nên mua iPhone 15 Pro Max hay 16 Pro Max cũ?',
    description: 'So sánh iPhone 15 Pro Max và 16 Pro Max cũ theo nhu cầu thật: pin, màn hình, camera, nóng máy khi chơi game, chênh giá bao nhiêu thì đáng lên đời.',
    lead: 'Hai máy nhìn gần giống nhau, giá cũ chênh nhau vài triệu. Bài này so theo những gì bạn dùng hằng ngày, không liệt kê thông số cho dài.',
    body: `
      <h2>Khác nhau ở đâu khi dùng hằng ngày</h2>
      <table class="compare-table">
        <thead><tr><th></th><th>iPhone 15 Pro Max</th><th>iPhone 16 Pro Max</th></tr></thead>
        <tbody>
          <tr><td>Màn hình</td><td>6,7 inch</td><td>6,9 inch</td></tr>
          <tr><td>Xem video (Apple công bố)</td><td>tới 29 giờ</td><td>tới 33 giờ</td></tr>
          <tr><td>Camera góc siêu rộng</td><td>12MP</td><td>48MP</td></tr>
          <tr><td>Quay video</td><td>4K 60fps</td><td>4K 120fps</td></tr>
          <tr><td>Nút chụp ảnh riêng</td><td>Không</td><td>Có (Điều khiển Camera)</td></tr>
          <tr><td>Sạc không dây MagSafe</td><td>15W</td><td>25W</td></tr>
          <tr><td>Nặng</td><td>221 g</td><td>227 g</td></tr>
        </tbody>
      </table>
      <p>Hai máy giống nhau ở những thứ quan trọng: khung titan, camera tele 5x, RAM 8 GB, cổng USB-C, chống nước IP68.</p>

      <h2>Chọn 15 Pro Max nếu…</h2>
      <ul>
        <li>Bạn muốn máy Pro Max với giá mềm hơn.</li>
        <li>Bạn chủ yếu lướt mạng, nhắn tin, chụp ảnh. Chip A17 Pro vẫn dư sức.</li>
        <li>Bạn thấy 16 Pro Max hơi to và nặng.</li>
      </ul>

      <h2>Chọn 16 Pro Max nếu…</h2>
      <ul>
        <li>Bạn cần pin trâu nhất: hơn 4 giờ xem video so với 15 Pro Max theo số Apple công bố.</li>
        <li>Bạn hay chơi game lâu. Người dùng trên VOZ và Tinhte hay nhắc 15 Pro Max nóng hơn khi chơi game nặng.</li>
        <li>Bạn quay video nhiều, hoặc muốn máy dùng thêm nhiều năm nữa.</li>
      </ul>

      <h2>Chênh bao nhiêu tiền thì nên lên 16 Pro Max?</h2>
      <p>Kinh nghiệm người dùng hay nhắc: nếu hai máy cùng tình trạng, cùng dung lượng mà chỉ chênh khoảng 3 triệu, nhiều người chọn máy đời mới hơn vì pin tốt hơn và được cập nhật lâu hơn. Chênh nhiều hơn thì 15 Pro Max vẫn rất đáng tiền.</p>

      <h2>Quan trọng hơn chọn đời máy</h2>
      <p>Với máy cũ, tình trạng từng máy quan trọng hơn đời máy: pin còn bao nhiêu, đã thay linh kiện gì, bản nước nào. Một chiếc 15 Pro Max pin tốt, nguyên bản đáng mua hơn một chiếc 16 Pro Max đã thay màn không rõ nguồn gốc.</p>
    `,
    faq: [
      ['15 Pro Max có dùng Apple Intelligence không?', 'Apple công bố Apple Intelligence chạy trên iPhone 15 Pro, 15 Pro Max và các đời sau. Tính năng nào có tiếng Việt thì tùy Apple cập nhật.'],
      ['Nên chọn 256GB hay 512GB?', 'Đa số người dùng thấy 256GB là đủ nếu có dùng iCloud. Bạn quay video 4K nhiều thì nên chọn 512GB.'],
    ],
    sources: [
      ['Apple: Thông số kỹ thuật iPhone 15 Pro Max', 'https://support.apple.com/vi-vn/111828'],
      ['Apple: Thông số kỹ thuật iPhone 16 Pro Max', 'https://support.apple.com/vi-vn/121032'],
      ['VOZ: 15 Pro Max 256GB hay 16 Pro 128GB', 'https://voz.vn/t/15-prm-256-hay-16-p-128-a.1273570/'],
      ['Tinhte: iPhone 16 Pro Max cũ và 15 Pro Max cũ', 'https://tinhte.vn/thread/iphone-16-pro-max-cu-vs-iphone-15-pro-max-cu-su-khac-biet-co-dang-de-chi-them-tien.4013130/'],
    ],
    related: ['/iphone-15-pro-max', '/iphone-16-pro-max', '/san-pham'],
  },
  {
    slug: 'iphone-bi-do-man-hinh-khong-tat-nguon-duoc',
    image: '/images/kien-thuc/iphone-bi-do-man-hinh-khong-tat-nguon-duoc.jpg',
    imageAlt: 'Bấm nút để khởi động lại iPhone, màn hình hiện logo Apple',
    type: 'xu-ly-loi',
    date: '2026-12-19',
    title: 'iPhone bị đơ màn hình, không tắt nguồn được: cách xử lý tại nhà',
    description: 'iPhone đơ, liệt cảm ứng, không vuốt được, không tắt nguồn được thì làm gì? Cách khởi động lại bắt buộc cho từng đời máy theo hướng dẫn của Apple, và khi nào nên mang ra tiệm.',
    lead: 'Màn hình đứng hình, vuốt không ăn, giữ nút nguồn cũng không ra thanh trượt tắt máy. Đừng vội mang ra tiệm: phần lớn trường hợp chỉ cần khởi động lại bắt buộc, mất chưa tới 30 giây và không mất dữ liệu.',
    body: `
      <h2>Khởi động lại bắt buộc</h2>
      <p>Đây là cách Apple hướng dẫn khi iPhone không phản hồi. Bấm đúng thứ tự, mỗi lần bấm rồi thả nhanh:</p>
      <h3>iPhone 8 trở về sau (kể cả các máy Face ID)</h3>
      <ol class="post-steps">
        <li>Bấm rồi thả nhanh nút <b>tăng âm lượng</b>.</li>
        <li>Bấm rồi thả nhanh nút <b>giảm âm lượng</b>.</li>
        <li>Bấm và <b>giữ nút sườn</b> (nút nguồn) cho tới khi thấy logo Apple thì thả ra. Có máy phải giữ hơn 10 giây.</li>
      </ol>
      <h3>iPhone 7, 7 Plus</h3>
      <p>Giữ cùng lúc nút <b>giảm âm lượng</b> và <b>nút nguồn</b> tới khi thấy logo Apple.</p>
      <h3>iPhone 6s và đời cũ hơn, iPhone SE đời đầu</h3>
      <p>Giữ cùng lúc nút <b>Home</b> và <b>nút nguồn</b> tới khi thấy logo Apple.</p>

      <h2>Làm rồi mà vẫn không lên?</h2>
      <ul>
        <li><b>Màn hình đen hẳn:</b> có thể máy hết sạch pin. Cắm sạc khoảng 1 giờ rồi làm lại các bước trên. Thử dây sạc và củ sạc khác nếu không thấy biểu tượng sạc.</li>
        <li><b>Kẹt ở logo Apple:</b> làm lại các bước trên. Vẫn kẹt thì phải cắm máy tính để cài lại iOS. Nếu chưa sao lưu, đừng tự chọn "Khôi phục" vì sẽ mất dữ liệu, bạn mang ra tiệm để được tư vấn.</li>
        <li><b>Chạm được một chỗ, chỗ khác không ăn:</b> thường là lỗi màn hình hoặc cáp màn hình, nhất là máy từng rơi hay đã thay màn.</li>
      </ul>

      <h2>Hay bị đơ lại thì sao?</h2>
      <ol class="post-steps">
        <li>Cập nhật iOS mới nhất trong Cài đặt &gt; Cài đặt chung &gt; Cập nhật phần mềm.</li>
        <li>Để trống ít nhất vài GB bộ nhớ. Máy đầy bộ nhớ hay chạy chậm, đứng hình.</li>
        <li>Cập nhật hoặc gỡ ứng dụng hay bị treo.</li>
        <li>Xem Tình trạng pin: pin chai dưới 80% cũng làm máy chậm và đứng hình khi pin yếu.</li>
      </ol>

      <h2>Khi nào nên mang ra tiệm?</h2>
      <p>Mang máy ra tiệm nếu đã khởi động lại bắt buộc mà máy vẫn đơ vài lần mỗi ngày, có một vùng màn hình không chạm được, hoặc máy vừa bị rơi hay vào nước. Mang theo mật khẩu mở máy để tiệm kiểm tra nhanh hơn.</p>
    `,
    faq: [
      ['Khởi động lại bắt buộc có mất dữ liệu không?', 'Không. Cách này chỉ tắt rồi bật lại máy, ảnh và ứng dụng vẫn còn nguyên.'],
      ['Bấm hoài không ra logo Apple?', 'Bạn bấm hai nút âm lượng nhanh hơn, rồi giữ nút nguồn lâu hơn (tới 20–30 giây). Vẫn không được thì cắm sạc 1 giờ rồi thử lại.'],
      ['iPhone báo "không khả dụng" có phải bị đơ không?', 'Không. Đó là máy bị khóa vì nhập sai mật khẩu nhiều lần. Muốn mở lại phải xóa máy, và sau đó cần đúng Apple ID của máy.'],
    ],
    sources: [
      ['Apple: Khởi động lại iPhone không phản hồi', 'https://support.apple.com/vi-vn/ht201412'],
      ['Apple: Pin và hiệu năng iPhone', 'https://support.apple.com/vi-vn/iphone-battery-performance'],
    ],
    related: ['/sua-chua', '/kien-thuc/pin-iphone-bao-nhieu-thi-nen-thay'],
  },
];

export const articlePath = (a) => `/kien-thuc/${a.slug}`;
export const findArticle = (path) => ARTICLES.find((a) => articlePath(a) === path);

// Mẫu bài chia sẻ lên fanpage cho từng bài kiến thức: ngắn gọn, xuống dòng thoáng mắt, không dính hashtag
const SHARE_COPY = {
  'thay-pin-sua-iphone-tai-ham-tan-gia-bao-nhieu': (link) => `Ở Hàm Tân muốn thay pin hay thay màn hình iPhone mà ngại gửi máy đi xa, sợ báo một giá làm xong tính thêm tiền công?

Em ghi công khai hết trên web để bà con mình xem trước cho thoải mái:
🔹 Thay pin dung lượng cao Molithor trọn gói từ 400k – 1,2 triệu (bảo hành 12 tháng / 500 chu kỳ sạc)
🔹 Thay màn hình Tiger Soft OLED trọn gói từ 1,1 triệu (ngồi xem làm ~30 phút, bảo hành cảm ứng 12 tháng)
🔹 Kiểm tra máy & báo giá miễn phí — anh chị đồng ý mới làm, không sửa không mất phí

👉 Xem đủ bảng giá từng đời máy tại đây ạ:
${link}

📍 Happyphone – Thôn Nghĩa Tân, xã Hàm Tân · 8h00 – 20h00
💬 Cần hỏi lỗi máy cứ nhắn Zalo 09 3330 9192 (Trọng), em tư vấn miễn phí nhé!

#Happyphone #SuaChuaiPhone #ThayPinIphone #HamTan #LamDong`,

  'pin-molithor-co-tot-khong-test-thuc-te': (link) => `Nhiều anh chị hỏi em: "Pin dung lượng cao Molithor có bền không, thay xong có an toàn không?"

Em tổng hợp lại toàn bộ thông tin thật để mình tự xem trước khi quyết định:
🔋 Test thực tế trên 12 Pro Max mở YouTube (sáng 50%, loa 50%) chạy gần 22 tiếng
📄 Công khai giấy kiểm định QCVN 101:2020, UN 38.3, MSDS ngay trên web
⚠️ Nói thẳng luôn chuyện thông báo pin trên iOS và cách sạc để pin bền lâu

👉 Mời cả nhà xem bài chi tiết + video test tại đây ạ:
${link}

📍 Happyphone – Thôn Nghĩa Tân, xã Hàm Tân · 8h00 – 20h00
💬 Pin máy mình đang chai bao nhiêu % rồi? Bình luận hoặc nhắn Zalo 09 3330 9192 (Trọng), em xem giúp nhé!

#Happyphone #PinMolithor #ThayPinIphone #HamTan #LamDong`,

  'thay-man-hinh-iphone-soft-oled-khac-gi-lcd-oled': (link) => `Bể màn hình iPhone mà hỏi giá thấy chỗ báo rất rẻ, chỗ báo cao hơn — khác nhau ở điểm nào?

Trên thị trường có tới 3 loại màn thay thế (LCD, OLED thường và Soft OLED). Chọn đúng loại sẽ đỡ tiếc tiền về sau:
📱 Chỉ nứt kính ngoài, hình còn đẹp & cảm ứng mượt → chỉ cần ép kính cho tiết kiệm
📱 Sọc, chảy mực, liệt cảm ứng → nên chọn Soft OLED (phôi dẻo cùng kiểu màn zin, viền mỏng, dòng Pro có 120Hz)
🛡️ Thay khoảng 30 phút ngồi xem trực tiếp, không mất dữ liệu

👉 Xem bảng so sánh dễ hiểu giữa 3 loại màn tại đây ạ:
${link}

📍 Happyphone – Thôn Nghĩa Tân, xã Hàm Tân · 8h00 – 20h00
💬 Màn máy mình bị nứt hay sọc? Gửi ảnh qua Zalo 09 3330 9192 (Trọng), em xem giúp ngay nhé!

#Happyphone #ThayManHinhIphone #SoftOLED #HamTan #LamDong`,

  'kiem-tra-iphone-cu-truoc-khi-mua': (link) => `Đi mua iPhone cũ chỉ nhìn ngoài thấy đẹp 99% là chưa đủ — dễ bỏ sót lỗi ẩn hoặc dính iCloud!

Em gom lại 10 bước tự kiểm tra rất dễ, ai cũng làm được trong 15 phút:
🔍 Kiểm tra thoát sạch iCloud & không bị khóa kích hoạt
🔍 Xem mục Linh kiện & lịch sử sửa chữa ngay trong Cài đặt
🔍 Thử Face ID, True Tone, loa, mic, camera, sóng SIM và soi điểm chết màn hình

👉 Lưu lại 10 bước kiểm tra chi tiết tại đây ạ:
${link}

📍 Happyphone – Thôn Nghĩa Tân, xã Hàm Tân · 8h00 – 20h00
💬 Mua máy ở đâu cần hỏi cách kiểm tra, cứ nhắn Zalo 09 3330 9192 (Trọng), em chỉ miễn phí nhé!

#Happyphone #KinhNghiemMuaIphone #IphoneCu #HamTan #LamDong`,

  'pin-iphone-bao-nhieu-thi-nen-thay': (link) => `Pin iPhone còn 82% có cần thay liền không, hay đợi dưới 80%? Thay pin có mất dữ liệu hay ảnh hưởng máy không?

Em trả lời ngắn gọn những câu khách hay hỏi nhất:
🔋 Dưới 80%, máy tự sụp nguồn hoặc tụt pin nhanh bất thường là lúc nên thay
⚠️ Thấy pin phồng đẩy màn hình lên → ngưng sạc, mang thay sớm cho an toàn
🛡️ Thay pin không mất dữ liệu, làm 30–60 phút ngồi chờ lấy ngay

👉 Đọc kỹ hướng dẫn tự kiểm tra tình trạng pin tại đây ạ:
${link}

📍 Happyphone – Thôn Nghĩa Tân, xã Hàm Tân · 8h00 – 20h00
💬 Nhắn Zalo 09 3330 9192 (Trọng) báo đời máy, em gửi giá trọn gói nhé!

#Happyphone #ThayPinIphone #PinMolithor #HamTan #LamDong`,

  'iphone-ban-my-ll-a-vn-a-khac-gi': (link) => `Mua iPhone thấy ghi mã LL/A, VN/A, ZP/A, X/A — chất lượng máy có khác nhau không, và máy lock với quốc tế phân biệt sao?

Nắm 3 điểm này là chọn máy không bao giờ bị hớ:
📶 Chất lượng phần cứng như nhau, khác chủ yếu ở khe SIM và nơi phân phối
🇺🇸 iPhone 14 trở lên bản Mỹ (LL/A) chỉ dùng eSIM, không có khe SIM vật lý
🔒 Kiểm tra máy quốc tế hay lock cực nhanh ngay trong mục Cài đặt > Giới thiệu

👉 Xem chi tiết cách phân biệt từng mã máy tại đây ạ:
${link}

📍 Happyphone – Thôn Nghĩa Tân, xã Hàm Tân · 8h00 – 20h00
💬 Đang xem máy mà chưa rõ mã nào hợp với mình, nhắn Zalo 09 3330 9192 (Trọng) em xem giúp nhé!

#Happyphone #KienThucIphone #IphoneQuocTe #HamTan #LamDong`,

  'nen-mua-iphone-15-pro-max-hay-16-pro-max-cu': (link) => `Đang phân vân mua iPhone 15 Pro Max hay ráng thêm tiền lên 16 Pro Max cũ?

Cả hai đều có khung titan, cổng USB-C, zoom 5x và dùng được Apple Intelligence, nhưng khác rõ ở 3 điểm:
📺 16 Pro Max màn lớn hơn (6,9 inch vs 6,7 inch) và pin xem video lâu hơn (33 giờ vs 29 giờ)
📸 16 Pro Max có nút Điều khiển camera mới và camera góc siêu rộng nâng lên 48MP
💰 15 Pro Max nhẹ tay hơn và tiết kiệm được một khoản đáng kể

👉 Xem bảng so sánh thẳng thắn giữa 2 máy tại đây ạ:
${link}

📍 Happyphone – Thôn Nghĩa Tân, xã Hàm Tân · 8h00 – 20h00
💬 Shop đang sẵn cả hai đời cho anh chị cầm thử trực tiếp — nhắn Zalo 09 3330 9192 (Trọng) nhé!

#Happyphone #iPhone15ProMax #iPhone16ProMax #HamTan #LamDong`,

  'iphone-bi-do-man-hinh-khong-tat-nguon-duoc': (link) => `Đang dùng bình thường mà iPhone bỗng đứng hình, vuốt không ăn, bấm nút nguồn cũng không tắt được — đừng vội đem ra tiệm!

Thử trước cách khởi động lại bắt buộc theo hướng dẫn của Apple (không mất dữ liệu):
1️⃣ Bấm nhanh nút Tăng âm lượng rồi thả
2️⃣ Bấm nhanh nút Giảm âm lượng rồi thả
3️⃣ Giữ chặt nút Nguồn khoảng 10–20 giây cho tới khi hiện logo Apple

👉 Xem hướng dẫn chi tiết theo từng đời máy (kèm trường hợp cần kiểm tra phần cứng) tại đây ạ:
${link}

📍 Happyphone – Thôn Nghĩa Tân, xã Hàm Tân · 8h00 – 20h00
💬 Thử rồi mà máy vẫn không lên, nhắn Zalo 09 3330 9192 (Trọng) em hướng dẫn tiếp nhé!

#Happyphone #SuaChuaiPhone #MeoIphone #HamTan #LamDong`,

  'huawei-pura-x-view-dung-o-viet-nam': (link) => `Huawei Pura X View màn hình gần vuông cực độc, thân mỏng 6,68 mm mà pin tới 7.000 mAh — nhưng dùng ở Việt Nam có tiện không?

Câu hỏi lớn nhất không phải cấu hình mà là ứng dụng trên HarmonyOS 7:
✅ Dùng được (qua app trung gian): Zalo, Facebook, Messenger, YouTube, Google Maps, VNeID, Shopee…
⚠️ Chưa dùng được một số app ngân hàng bảo mật cao (như VCB Digibank, Sacombank Pay)
💡 Rất hợp làm máy phụ chụp đẹp pin trâu, nhưng nên cân nhắc kỹ nếu làm máy chính duy nhất

👉 Xem review thực tế chi tiết + ảnh thật tại đây ạ:
${link}

📍 Happyphone – Thôn Nghĩa Tân, xã Hàm Tân · 8h00 – 20h00
💬 Cần tư vấn chọn máy hợp nhu cầu cứ nhắn Zalo 09 3330 9192 (Trọng) nhé!

#Happyphone #HuaweiPuraXView #ReviewDienThoai #HamTan #LamDong`,
};

export function articleSharePost(a, origin) {
  const link = origin + articlePath(a);
  if (SHARE_COPY[a.slug]) return SHARE_COPY[a.slug](link);
  return `${a.title}\n\n${a.description}\n\n👉 Đọc bài chi tiết tại đây ạ:\n${link}\n\n📍 Happyphone – Thôn Nghĩa Tân, xã Hàm Tân · 8h00 – 20h00\n💬 Cần tư vấn thêm cứ nhắn Zalo 09 3330 9192 (Trọng) nhé!\n\n#Happyphone #ChiaSeKienThuc #HamTan #LamDong`;
}

const NAMES = {
  '/san-pham': 'Xem máy đang bán',
  '/sua-chua': 'Bảng giá thay pin, sửa máy',
  '/sua-chua#thay-pin': 'Bảng giá thay pin Molithor',
  '/sua-chua#thay-man-hinh': 'Bảng giá thay màn hình Soft OLED',
  '/bao-hanh': 'Chính sách bảo hành',
  '/iphone-15-pro-max': 'Tìm hiểu iPhone 15 Pro Max',
  '/iphone-16-pro-max': 'Tìm hiểu iPhone 16 Pro Max',
};
const linkName = (path) => NAMES[path] ?? ARTICLES.find((a) => articlePath(a) === path)?.title ?? path;

const date = (iso) => iso.split('-').reverse().join('/');

const json = (data) => `<script type="application/ld+json">${JSON.stringify(data).replace(/</g, '\\u003c')}</script>`;

const card = (a) => `
          <li>
            <a class="post-card" href="${articlePath(a)}">
              ${a.image ? `<img src="${a.image}" alt="" width="1344" height="756" loading="lazy">` : ''}
              <span class="post-type">${TYPES[a.type]}</span>
              <b>${a.title}</b>
              <span>${a.description}</span>
            </a>
          </li>`;

export function renderList(template) {
  return template.replace('<!-- DANH_SACH_BAI -->', () => `<ul class="post-list">${ARTICLES.map(card).join('')}
        </ul>`);
}

// 3 bài hữu ích nhất hiện ngay ở trang chủ để khách mới ghé cũng dễ thấy mục Chia sẻ kiến thức
const FEATURED_SLUGS = [
  'thay-pin-sua-iphone-tai-ham-tan-gia-bao-nhieu',
  'kiem-tra-iphone-cu-truoc-khi-mua',
  'nen-mua-iphone-15-pro-max-hay-16-pro-max-cu',
];

export function renderFeaturedArticles() {
  const picked = FEATURED_SLUGS.map((slug) => ARTICLES.find((a) => a.slug === slug)).filter(Boolean);
  const items = picked.length ? picked : ARTICLES.slice(0, 3);
  return `    <section class="home-articles">
      <div class="container">
        <div class="now-head">
          <h2>Chia sẻ kiến thức</h2>
          <a href="/kien-thuc" class="go">Xem tất cả ${ARTICLES.length} bài</a>
        </div>
        <ul class="post-list">${items.map(card).join('')}
        </ul>
      </div>
    </section>
`;
}

export function renderArticle(template, a, origin) {
  const url = origin + articlePath(a);
  const image = origin + (a.image ?? '/images/trong-2.jpg');
  const data = [{
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: a.title,
    description: a.description,
    image: [image],
    datePublished: a.date,
    dateModified: a.updated ?? a.date,
    author: { '@type': 'Organization', name: 'Happyphone', url: `${origin}/` },
    publisher: { '@type': 'Organization', name: 'Happyphone', logo: { '@type': 'ImageObject', url: `${origin}/images/logo.png` } },
    mainEntityOfPage: url,
  }, {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: a.faq.map(([q, ans]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: ans } })),
  }, {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: 'Trang chủ', item: `${origin}/` },
      { '@type': 'ListItem', position: 2, name: 'Chia sẻ kiến thức', item: `${origin}/kien-thuc` },
      { '@type': 'ListItem', position: 3, name: a.title, item: url },
    ],
  }];
  const others = ARTICLES.filter((other) => other !== a).slice(0, 3);
  const main = `<article class="post">
      <div class="container post-body">
        <a href="/kien-thuc" class="back">Tất cả bài viết</a>
        <p class="post-type">${TYPES[a.type]}</p>
        <h1>${a.title}</h1>
        <p class="post-meta">Happyphone · ${date(a.updated ?? a.date)}</p>
        <p class="post-lead">${a.lead}</p>
        ${a.image ? `<img class="post-image" src="${a.image}" alt="${a.imageAlt ?? ''}" width="1344" height="756">` : ''}
        ${a.imageCredit ? `<p class="post-credit">${a.imageCredit}</p>` : ''}
        ${a.body}
        <h2>Hỏi đáp</h2>
        <div class="faq">${a.faq.map(([q, ans]) => `
          <details>
            <summary>${q}</summary>
            <p>${ans}</p>
          </details>`).join('')}
        </div>
        <div class="post-ask">
          <p><b>Còn thắc mắc?</b> Nhắn Happyphone, shop trả lời miễn phí, không cần mua máy.</p>
          <div class="actions">
            <a class="btn" href="https://zalo.me/0933309192" target="_blank" rel="noopener" data-what="Bài viết: ${a.title}" data-message="Chào shop, mình đọc bài &quot;${a.title}&quot; và muốn hỏi thêm.">Nhắn Zalo</a>
            ${a.related.map((path) => `<a class="go" href="${path}">${linkName(path)}</a>`).join('\n            ')}
          </div>
          <form class="callback" data-need="Đọc bài: ${a.title.replace(/"/g, '&quot;')}" data-done="Đã nhận số Zalo của bạn! Anh Trọng sẽ nhắn tư vấn trực tiếp nhé.">
            <label for="so-bai-viet">Hoặc để lại SĐT Zalo — anh Trọng nhắn tư vấn trực tiếp</label>
            <div class="callback-row">
              <input id="so-bai-viet" name="phone" type="tel" inputmode="tel" autocomplete="tel" maxlength="16" placeholder="Số điện thoại Zalo" required>
              <button class="btn btn-soft">Nhắn cho mình</button>
            </div>
            <input name="website" class="trap" tabindex="-1" autocomplete="off" aria-hidden="true">
            <p class="callback-note" role="status"></p>
          </form>
        </div>
        <p class="post-sources">Nguồn: ${a.sources.map(([label, href]) => `<a href="${href}" target="_blank" rel="noopener">${label}</a>`).join(' · ')}</p>
      </div>
    </article>
    <section class="soft">
      <div class="container">
        <h2>Bài viết khác</h2>
        <ul class="post-list">${others.map(card).join('')}
        </ul>
      </div>
    </section>`;
  return template
    .replaceAll('{{TIEU_DE}}', () => a.title)
    .replaceAll('{{MO_TA}}', () => a.description)
    .replaceAll('{{DUONG_DAN}}', () => url)
    .replace('{{ANH}}', () => image)
    .replace('</head>', () => `  ${json(data)}\n</head>`)
    .replace('<!-- BAI_VIET -->', () => main);
}
