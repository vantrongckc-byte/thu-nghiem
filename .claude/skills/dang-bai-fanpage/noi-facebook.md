# Nối trang quản lý với fanpage (làm một lần)

Làm trên máy tính. Website phải được đưa lên mạng trước, vì Facebook cần mở được trang Quyền riêng tư.

Claude mở trang và chỉ từng bước. **Chủ cửa hàng tự đăng nhập, tự tạo ứng dụng, tự đồng ý điều khoản, tự chép và dán mã.** Mã kết nối giống như chìa khoá: không gửi vào khung chat, Claude không đọc và không nhập thay.
Giao diện của Facebook hay đổi tên nút, nên nhìn trang thật rồi chỉ, đừng đọc máy móc theo đây.

## 1. Tạo ứng dụng
Mở https://developers.facebook.com/apps bằng tài khoản đang quản lý fanpage, bấm "Create App".
- Tên: `Happyphone dang bai` (tên không được chứa chữ "Facebook" hay "FB").
- Use case: **Manage everything on your Page**.
- Hỏi business portfolio: chọn cái đang có, hoặc bỏ qua nếu được.

## 2. Thêm quyền
Dashboard → Customize use case "Manage everything on your Page" → thêm `pages_manage_posts` và `pages_read_engagement` (`pages_show_list` có sẵn).
Chỉ đăng lên fanpage của chính mình nên không cần App Review.

## 3. Điền thông tin và xuất bản
App settings → Basic:
- Icon: `.claude/skills/dang-bai-fanpage/bieu-tuong-facebook.png` (1024x1024)
- Privacy Policy URL: `https://happyphone.hamtan.workers.dev/quyen-rieng-tu`
- Data deletion instructions URL: `https://happyphone.hamtan.workers.dev/quyen-rieng-tu#xoa-du-lieu`
- Category: Shopping hoặc Business

Rồi vào mục **Publish** → Publish. Bỏ bước này thì bài đăng lên chỉ mình chủ cửa hàng thấy, khách không thấy.

## 4. Lấy mã
1. Mở https://developers.facebook.com/tools/explorer, chọn đúng ứng dụng, "Get User Access Token", tick `pages_show_list`, `pages_manage_posts`, `pages_read_engagement`. Cửa sổ hỏi chọn trang thì chọn **Happy Phone**.
2. Chép mã, mở https://developers.facebook.com/tools/debug/accesstoken, dán vào, bấm Debug, kéo xuống bấm **Extend Access Token**. Chép mã mới.
3. Mở `/quan-ly` → "Đăng lên fanpage" ở một máy bất kỳ → "Nối Facebook" → dán mã → "Nối".

Website tự kiểm tra mã và báo đúng chỗ sai. Website đổi mã này thành mã của riêng fanpage và chỉ giữ mã đó.
Mã fanpage không có ngày hết hạn, nhưng mất tác dụng khi chủ cửa hàng đổi mật khẩu Facebook hoặc mất quyền quản lý fanpage. Khi đó làm lại bước 4.

## 5. Đăng bài đầu tiên
Đăng một máy thật, rồi mở fanpage bằng trình duyệt **không đăng nhập** để chắc chắn khách nhìn thấy. Kiểm tra có "đang ở Hàm Tân": phần này chưa thử được với Facebook thật, nếu bị từ chối thì trang quản lý có báo.

## Nguồn
- https://developers.facebook.com/docs/pages-api/create-an-app
- https://developers.facebook.com/documentation/development/build-and-test/app-modes
- https://developers.facebook.com/documentation/facebook-login/guides/access-tokens/get-long-lived
- https://developers.facebook.com/docs/graph-api/reference/page/photos/
