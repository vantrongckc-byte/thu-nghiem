---
name: dang-bai-fanpage
description: Soạn và đăng bài bán máy lên fanpage Happy Phone từ máy vừa thêm trong trang quản lý website. Dùng khi chủ cửa hàng nói đã thêm máy mới, "lên bài", "đăng fanpage", "đăng máy ... lên Facebook", hoặc hỏi máy nào chưa đăng.
---

# Đăng máy lên fanpage

Có hai cách, đừng làm trùng:
- **Nút "Đăng lên fanpage" trong trang quản lý** (`/quan-ly`): chủ cửa hàng tự bấm trên điện thoại, không cần Claude hay máy tính. Chỉ đăng fanpage. Phải nối Facebook một lần, xem [noi-facebook.md](noi-facebook.md).
- **Nhờ Claude** theo các bước dưới đây: đăng được cả fanpage, nhóm và trang cá nhân.

Lời bài đăng của cả hai cách lấy từ `public/bai-dang.js`, muốn đổi mẫu thì sửa ở đó.

Chủ cửa hàng thêm máy bằng trang quản lý. Claude tự soạn bài, cắt ảnh, gắn logo, cho xem thử, rồi đăng sau khi được đồng ý. Trả lời bằng tiếng Việt, ngắn, dễ hiểu.

## 1. Tìm máy
`node .agents/skills/dang-bai-fanpage/lam-bai.mjs danh-sach`
Lấy các máy "còn hàng" và "CHƯA ĐĂNG". Máy đăng bằng nút trong trang quản lý cũng được ghi là đã đăng. Nếu chủ cửa hàng nêu tên máy thì lấy đúng máy đó.

## 2. Soạn bài và ảnh
`node .agents/skills/dang-bai-fanpage/lam-bai.mjs tao <mã máy> <thư mục tạm trong scratch>`

Xem từng ảnh gốc và từng ảnh `1.jpg`–`4.jpg` (`xem-thu.png` không đủ dài để thấy hết ảnh), rồi chạy lại với tuỳ chọn cho đẹp:
- `--anh 1,2,5,3`: chọn tối đa 4 ảnh, theo thứ tự. Ảnh đầu nên thấy trọn cả máy, không mất đầu hay đuôi: ảnh ngang thành ảnh lớn ở trên, ảnh vuông hoặc đứng thì 4 ảnh xếp 2 hàng 2 cột. Không chọn ảnh lộ số sê-ri hay IMEI. Tránh hai ảnh gần giống nhau.
- **Ảnh luôn giữ trọn, không cắt**: phần trống là nền mờ lấy từ chính ảnh đó. Chủ cửa hàng đã hai lần phàn nàn ảnh bị cắt mất máy, nên đây là mặc định.
- `--lech -,62,-,65`: chỉ dùng khi muốn cắt sát một ảnh mà máy vẫn còn đủ đỉnh, đuôi và hai cạnh. Số là phần trăm giữ lại (0 = trái hoặc trên, 100 = phải hoặc dưới), dấu `-` là giữ trọn ảnh. Cắt xong phải mở từng ảnh `1.jpg`–`4.jpg` ra nhìn, thấy máy chạm mép thì trả về `-`.
- `--goc`: góc đặt logo. Mặc định là dưới bên phải (`br`), đúng ý chủ cửa hàng. Chỉ đổi góc cho ảnh nào logo che mất chi tiết quan trọng của máy, ví dụ `--goc br,br,bl,br` (t/b = trên/dưới, l/r = trái/phải).
- `--mo "..."`: câu mở đầu đánh vào nhu cầu của khách mua máy này, viết riêng cho từng máy, đừng lặp câu của bài trước.
- `--them "RAM 12GB;Chip ..."`: chỉ thêm điều đọc được rõ trong ảnh của máy.

Cuối bài luôn có một dòng hashtag (lệnh tự thêm): tên cửa hàng, đời máy, hãng, khu vực. Giữ khoảng 5–7 cái.

Kiểu bài (chủ cửa hàng chọn ngày 17/12/2026, học từ fanpage TrueSmart, chốt lại ngày 18/12/2026). Mẫu nằm trong `public/bai-dang.js`.

**Mục tiêu của bài:** khách đang lướt thấy ngay điểm mạnh của máy hợp với nhu cầu của mình, dừng lại và bấm link xem thêm. Bài không phải bảng thông số. Chủ cửa hàng dặn: "soạn nội dung làm sao để khách hàng ấn tượng về điểm mạnh của sản phẩm và cảm thấy phù hợp với nhu cầu hiện tại của khách".

Bố cục:
1. **Câu mở đánh vào nhu cầu thật của khách**, thường là một câu hỏi: "Chạy xe, đi làm cả ngày mà sợ máy hết pin giữa chừng?", "Cần máy cho con học online, cả nhà xem phim?", "Hay chụp con nhỏ, chụp gia đình đi chơi mà muốn ảnh thật nét?".
2. **2–3 dòng điểm mạnh**, mỗi dòng một biểu tượng, nói lợi ích kèm con số thật: "🔋 Pin 5.000 mAh, dùng thoải mái cả ngày, sạc nhanh 25W". Tình trạng máy, pin còn bao nhiêu %, lỗi (nếu có) viết thành một câu ngắn ngay trên.
3. **Link "👉 Xem ảnh thật và đủ thông số"** ngay sau điểm mạnh, để khách đang tò mò bấm luôn.
4. Quà tặng, bảo hành, giá, nơi nhận máy, lời mời nhắn Zalo, giờ mở cửa, hashtag.

Bài học (chủ cửa hàng chê "quá tệ" ngày 18/12/2026):
- **Không bao giờ chép phần mô tả hay bảng thông số chủ cửa hàng nhập vào bài.** Chọn 2–3 điểm mạnh nhất, phần còn lại để khách xem trên web.
- Điểm mạnh phải gắn với một nhu cầu cụ thể: pin trâu cho người chạy xe, shipper, đi làm cả ngày; màn to cho ba mẹ xem YouTube, gọi video; máy tính bảng cho con học online; camera cho người hay chụp con, chụp gia đình; chip mạnh cho người chơi game; 5G giá mềm cho người nhà; mỏng nhẹ cho người thích gọn.
- **Không bịa:** chỉ nói điều có trong thông số thật của máy hoặc đúng với đời máy. Không phóng đại kiểu "mạnh nhất", "đẹp như máy ảnh".
- Câu nói về lỗi, trầy xước của máy thì luôn giữ, kể cả nằm trong "Thông tin thêm".
- Nút trong trang quản lý tự chọn điểm mạnh theo quy tắc trong `STRENGTHS` (`public/bai-dang.js`). Khi Claude soạn bài thì viết `--mo` riêng cho máy theo đúng kiểu trên, và đọc lại cả bài: điểm mạnh nào chưa hay, chưa đúng nhu cầu của khách mua đời máy đó thì sửa trước khi gửi xem thử. Gặp kiểu máy mới mà quy tắc chưa bắt được điểm mạnh (bài chỉ ra câu mở chung) thì thêm quy tắc vào `STRENGTHS`.
- Xem nhanh lời bài, không làm ảnh: `node .agents/skills/dang-bai-fanpage/lam-bai.mjs bai <mã máy>`.
- Vẫn ghi giá rõ, không giấu giá như TrueSmart.
- Chưa ghi "mở máy kiểm tra trước khi nhận", "1 đổi 1 trong X ngày", "trả góp" khi chủ cửa hàng chưa xác nhận các chính sách này.

Giọng viết thân thiện, xưng "em". Không bịa tình trạng, bảo hành, xuất xứ; không có thì bỏ và nhắc chủ cửa hàng. Máy có lỗi thì phải ghi lỗi. Chỉ cắt và gắn logo, không sửa ảnh làm máy trông đẹp hơn thật.

Ảnh đẹp nhất khi chủ cửa hàng chụp cả 4 ảnh cùng một lúc, cùng chỗ, ánh sáng tự nhiên, cầm máy trên tay, nền phía sau đơn giản: mặt lưng, màn hình đang sáng, cạnh bên, máy kèm hộp. Ảnh của máy khác ánh sáng hoặc lộn xộn thì nhắc chủ cửa hàng chụp lại theo cách này.

### Tự rà trước khi gửi xem thử
Chủ cửa hàng không muốn phải đi sửa lỗi sau mỗi lần đăng. Tự tìm và sửa hết, đừng đợi nhắc:
- Mở từng ảnh `1.jpg`–`4.jpg`: thấy trọn máy, logo không che chi tiết quan trọng, có ảnh mặt sau và ảnh màn hình sáng nếu máy có.
- Mọi ảnh trên trang của máy, kể cả ảnh không đăng: không lộ số IMEI, số sê-ri, số điện thoại. Có thì báo và xin gỡ.
- Lời bài: ngắn như mẫu TrueSmart, câu mở nói đúng nhu cầu của khách, 2–3 điểm mạnh có con số thật, không có danh sách thông số, không có dòng thừa lúc chép bài (ví dụ "Mẫu đăng nhanh"), không lặp số điện thoại, giá và tình trạng đúng với trang của máy.
- Máy chủ cửa hàng tự đăng bằng nút: mở bài trên fanpage xem lại theo đúng các ý trên.

## 3. Cho xem thử
Gửi `xem-thu.html` bằng SendUserFile, nói các thông tin còn thiếu và những nơi sẽ đăng (mục 4), hỏi có đăng không. **Luôn chờ chủ cửa hàng đồng ý cho đúng bài đó rồi mới đăng**, vì bài hiện công khai ngay.

## 4. Đăng
Dùng trình duyệt trong app, đã đăng nhập Facebook. Không bao giờ nhập mật khẩu thay.
1. Mở https://www.facebook.com/happyphone.com.vn ở cỡ 1500x1200. Nếu có nút "Chuyển" ở cột trái thì bấm để dùng với tư cách fanpage.
2. `find` "Bạn đang nghĩ gì" rồi bấm bằng ref. Trang hay tự trôi nên đừng bấm theo toạ độ.
3. Ở trang "Tạo bài viết": nhập nội dung `bai-dang.txt`, nhấn Escape để tắt gợi ý gắn thẻ hoặc gợi ý hashtag.
4. Tải từng ảnh `1.jpg` đến `4.jpg` lên ô `type="file"` có chữ "Thêm ảnh hoặc video" gần đó (kiểm tra bằng javascript). Sau ảnh đầu, ref của ô này đổi, phải `find` lại. Có ảnh thì thẻ xem trước link tự mất.
5. **Check in:** bấm "Vị trí" ở trên ô chữ, gõ "Hàm Tân", chọn dòng "Hàm Tân" đầu tiên (trang vị trí 105854549454082). Bản xem trước phải hiện "đang ở Hàm Tân". Bài nào cũng cần bước này.
6. **Cảm xúc:** bấm "Cảm xúc/hoạt động", chọn "hạnh phúc". Bản xem trước phải hiện "đang cảm thấy hạnh phúc tại Hàm Tân". Bài nào cũng cần bước này, kể cả bài trong nhóm và bài chia sẻ về trang cá nhân.
7. So bản xem trước của Facebook với bản đã duyệt, kiểm tra đối tượng là Công khai, rồi bấm Đăng. Nếu Facebook gợi ý thêm nút "Gọi ngay" thì chọn "Lúc khác". Không bật quảng cáo.
8. Mở lại fanpage, xác nhận bài hiện đúng, có "đang cảm thấy hạnh phúc tại Hàm Tân".

### Đăng thêm ở nhóm và trang cá nhân
Khi gửi xem thử, ghi rõ bài sẽ đăng ở đâu. Chủ cửa hàng duyệt nơi nào thì đăng nơi đó, không tự thêm nhóm. Riêng cảm xúc và check in là bước cố định ở mọi nơi, kể cả khi chia sẻ về trang cá nhân: tự làm, không hỏi lại.

| Nơi | Đăng máy nào | Cách đăng |
|---|---|---|
| Nhóm "Hội mua bán Tân Nghĩa \| Tân Hà \| Tân Xuân": facebook.com/groups/282269033377329 | Mọi máy | Đăng thẳng bằng tên Happy Phone, **không chia sẻ** (quy định của nhóm) |
| Nhóm "Cộng đồng mua bán iPhone, iPad... TP.HCM": facebook.com/groups/happyphone.vn.comm | Chỉ máy Apple có giao lên Sài Gòn | Đăng thẳng bằng tên Happy Phone |
| Trang cá nhân | Mọi máy | Chuyển sang trang cá nhân, mở bài trên fanpage, "Chia sẻ" → "Chia sẻ ngay", không tự viết thêm lời. Bảng chia sẻ không có nút cảm xúc và vị trí, nên chia sẻ xong làm luôn: vào trang cá nhân, "..." ở bài vừa chia sẻ (bấm bằng ref) → "Chỉnh sửa bài viết" → "Cảm xúc/hoạt động" chọn "hạnh phúc" → "Vị trí" chọn "Hàm Tân" đầu tiên → bản xem trước hiện "đang cảm thấy hạnh phúc tại Hàm Tân" → Lưu. Xong phải chuyển lại fanpage |

Trong nhóm: bấm "Bạn viết gì đi..." bằng ref, nhập chữ, tải từng ảnh lên ô file `multiple` nằm trong hộp thoại (ref không đổi), bấm "Check in" trong hộp thoại, chọn "Hàm Tân", bấm mặt cười màu cam, chọn "hạnh phúc", rồi Đăng. Không đăng hàng loạt vào các nhóm khác vì dễ bị coi là spam.
Làm ở một tab riêng (`tabs_create`), vì chủ cửa hàng có thể đang dùng tab Facebook đang mở.

### Sửa bài đã đăng
Khi chủ cửa hàng nhờ sửa bài: bấm "..." ở góc bài → "Chỉnh sửa bài viết". Bấm chuột đúng cuối dòng chữ rồi mới gõ, và đọc lại ô chữ bằng javascript trước khi lưu. Muốn thay ảnh thì tải đủ ảnh mới lên ô file cạnh "Thêm file khác" trước, rồi bấm "Gỡ ảnh" đầu tiên cho tới khi hết ảnh cũ. Xem bản xem trước rồi bấm Lưu. Khi sửa nội dung một bài có ảnh chưa gắn logo thì thay luôn ảnh có logo. Bài chưa check in thì thêm luôn.

## 5. Ghi lại
`node .agents/skills/dang-bai-fanpage/lam-bai.mjs da-dang <mã máy> <tên máy>`
Nhắc chủ cửa hàng: trong trang quản lý, mở "Đăng lên fanpage" của máy đó rồi bấm "Máy này đã đăng rồi" để nút không mời đăng lần nữa.

## 6. Trang tìm hiểu dòng máy
Mỗi dòng máy shop bán đều có trang tìm hiểu riêng (như `/iphone-air`), kiểu trang giới thiệu của hãng. Chủ cửa hàng dặn ngày 18/12/2026: đăng máy lên web là phải tự có trang tìm hiểu, không chờ nhắc. Máy mới thuộc dòng chưa có trang thì tự làm luôn, không cần hỏi, ngay khi thấy (lúc soạn bài, lúc xem danh sách máy, hay bất cứ lúc nào).

**Máy đã bán vẫn giữ trang.** Trang dòng máy nằm trong mã nguồn, không phụ thuộc máy còn hay hết: hết máy thì trang tự hiện "Hiện shop chưa có sẵn..." kèm nút nhắn Zalo, lần sau shop nhập lại đời đó là trang có sẵn dùng ngay. Không bao giờ xoá mục khỏi `GUIDES` vì máy đã bán.

1. Chạy `node .agents/skills/dang-bai-fanpage/thieu-trang.mjs`: in "DU" là máy nào cũng có trang; ngược lại in tên máy còn thiếu (kiểm tra mọi máy còn hàng lẫn đã bán với `match` trong `GUIDES` của `src/guides.js`). Tác vụ tự động chạy việc này mỗi 30 phút (7h–23h), chủ cửa hàng dặn ngày 20/12/2026 làm ngay sau khi đăng máy, không chờ.
2. Tra thông số đúng đời máy trên trang thông số của hãng (ưu tiên trang Việt Nam của hãng) và Wikipedia (bản thường và bản Pro, bản 4G và 5G, bản Trung Quốc và bản quốc tế là các máy khác nhau, ví dụ pin Xiaomi 17 bản Việt Nam 6.330 mAh, bản Trung Quốc 7.000 mAh). Thông số nào chưa có nguồn thì không ghi. Thông tin riêng của từng máy (bảo hành, phụ kiện kèm, tình trạng) không đưa vào trang dòng máy.
3. Thêm một mục vào `GUIDES`, theo cách viết của các mục sẵn có: 6 ô nổi bật, thiết kế kèm thanh so sánh (ưu tiên so với máy shop đang bán), 2 phần như camera và hiệu năng, "Cần biết trước khi mua" ghi thật các điểm yếu, hỏi đáp. `match` phải chặt để bản Pro không khớp nhầm bản thường. Thêm `compare` (số liệu trang So sánh: man, chip, camera, pin, nang, nuoc, mỗi mục [số to, câu ngắn], không có nguồn thì null) lấy từ các ô đã viết. Khi có phiên trò chuyện với chủ cửa hàng thì vẽ thêm `showcaseImage` (ảnh minh hoạ kiểu Hasselblad cho ô máy ở trang chủ, Gemini, mỗi ảnh một cuộc trò chuyện mới). Thêm tên trang vào `LABELS.pages` và `PAGE_NAMES` trong `public/quan-ly.js`.
4. Thử trên máy tính và cỡ điện thoại, rồi commit và đưa lên web như các bản sửa khác. Báo chủ cửa hàng link trang mới.

## Luôn nhớ
- Nút nhắn Facebook trên website vẫn về trang cá nhân, không đổi sang fanpage.
- Không nêu tên, số nhà của cửa hàng đối tác ở TP. Hồ Chí Minh.
