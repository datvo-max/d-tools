# Changelog

Tất cả thay đổi đáng chú ý của **D-Tools** sẽ được ghi lại tại đây.

## [1.4.1] - 2026-12-25

### Cập nhật
- Thiết kế lại phần **Hero** để hiển thị đầy đủ cả 3 bộ công cụ (**Văn bản 30/2020/NĐ-CP & Đảng**, **PDF Tools**, **QR & Tiện ích**) cùng lối vào **Góp ý xây dựng**, trong đó ưu tiên nổi bật **Chuẩn hóa văn bản** ở vị trí chính và thẻ đầu tiên.

## [1.4.0] - 2026-12-25

### Thêm mới & Cải thiện
- **Căn chuẩn đường gạch ngang dưới tên đơn vị và Tiêu ngữ** trong cả xem trước A4 lẫn file `.DOCX` xuất ra (đo chính xác chiều rộng chữ Times New Roman bằng Canvas/DXA):
  - Dưới **Tiêu ngữ** (`Độc lập - Tự do - Hạnh phúc`) & **`ĐẢNG CỘNG SẢN VIỆT NAM`**: nét liền dài **100% độ dài dòng chữ**.
  - Dưới **Tên cơ quan ban hành** (Hành chính) & **Trích yếu**: nét liền dài **42% (1/3–1/2) độ dài dòng chữ**.
- **Bổ sung hệ thống mẫu Văn bản của Đảng** theo **Quy định 399-QĐ/TW** & **Hướng dẫn 05-HD/VPTW** (5 mẫu: *Công văn*, *Nghị quyết*, *Quyết định*, *Thông báo*, *Kế hoạch*), gồm tiêu đề `ĐẢNG CỘNG SẢN VIỆT NAM` (15pt), dấu sao `*`, số ký hiệu `Số ...-.../...`, trích yếu công văn nghiêng 12pt và `Nơi nhận:` 14pt gạch chân (danh sách 12pt).
- **Lưu tự động & quản lý bản nháp bằng IndexedDB** (`d-tools-van-ban`): lưu riêng từng mẫu văn bản, thông số lề/font, nội dung soát chữ thuần, kèm nút **Lưu bản nháp** / **Bản nháp đã lưu** để mở lại và tái sử dụng bất kỳ lúc nào.

## [1.3.2] - 2026-12-25

### Cập nhật
- Đồng bộ cách viết ký hiệu Nghị định trên toàn bộ giao diện & tài liệu: hiển thị đầy đủ **`30/2020/NĐ-CP`** ở nơi đủ chỗ và viết tắt gọn **`NĐ30`** (không kèm `/2020`) ở các nhãn/nút hẹp.

## [1.3.1] - 2026-12-25

### Sửa lỗi & Cải thiện
- Căn thẳng hàng 4 ô nhập lề trong `Nd30SettingsPanel` (tránh lệch hàng khi nhãn xuống dòng).
- Ẩn dòng chức danh *"Lập trình viên & Người tạo D-Tools"* ở khu vực tác giả.
- Rút gọn nút tải trong công cụ soạn văn bản thành **"Tải file Word (.DOCX)"**.
- Đổi ô nhập **Ngày ban hành** sang hiển thị chuẩn **`dd/mm/yyyy`** kèm nút mở lịch chọn nhanh.

## [1.3.0] - 2026-12-25

### Thêm mới
- Ra mắt công cụ **Chuẩn hóa văn bản theo Nghị định 30/2020/NĐ-CP** tại `/van-ban` (xử lý 100% trên trình duyệt):
  - **Chuẩn hóa file Word (`.docx`) có sẵn**: ép khổ A4, lề chuẩn NĐ 30 (`20–25 / 20–25 / 30–35 / 15–20 mm`), font `Times New Roman` (Unicode), màu đen, căn đều/thụt đầu dòng chính văn (`1,0–1,27 cm`), giãn dòng (`1.15–1.5 lines`), cách đoạn `≥6pt`, đánh số trang giữa lề trên (ẩn trang 1) kèm **báo cáo kiểm tra Trước/Sau**.
  - **Soạn mới theo mẫu chuẩn**: Công văn, Quyết định, Thông báo, Tờ trình kèm **xem trước trang A4 trực tiếp** và xuất file `.DOCX` thực thụ (`docx`).
  - **Soát & chuẩn hóa văn bản thô**: dọn khoảng trắng thừa, sửa dấu câu/ngoặc, chuẩn hóa ngày tháng đúng quy định NĐ 30 (ngày `<10` và tháng `1, 2` thêm số `0`; tháng `3–9` không thêm số `0`), chuẩn hóa Quốc hiệu/Tiêu ngữ và gạch đầu dòng.
  - Kèm **Bảng tra cứu nhanh thể thức Nghị định 30/2020/NĐ-CP**.

## [1.2.1] - 2026-12-25

### Cập nhật
- Đồng bộ đoạn mô tả chính trên phần **Hero** sử dụng trực tiếp nội dung giới thiệu D-Tools (`siteConfig.author.bio`).

## [1.2.0] - 2026-12-25

### Thêm mới
- Bổ sung tính năng **Góp ý xây dựng** ở cuối trang chủ (`/#gop-y`) và trang riêng `/gop-y` gồm 3 trường:
  - Tên (không bắt buộc)
  - Số điện thoại (không bắt buộc)
  - Nội dung góp ý (bắt buộc **nhiều hơn 15 ký tự**, có đếm ký tự trực tiếp)
- Thêm API Route `POST /api/feedback` kiểm tra hợp lệ ở máy chủ, chống spam honeypot, chống chèn công thức bảng tính (formula injection) và gửi thẳng về Google Sheet **D-Tools - Góp ý xây dựng** qua biến môi trường `FEEDBACK_WEBHOOK_URL`.
- Kèm sẵn mã Google Apps Script tại `scripts/google-apps-script-feedback.gs`.

## [1.1.0] - 2026-12-25

### Thêm mới
- Ra mắt bộ **QR & Tiện ích** gồm 8 công cụ xử lý 100% trên trình duyệt tại `/qr`:
  1. Tạo mã QR tùy biến màu sắc, độ nét, chèn logo & tải PNG/SVG (`generate`)
  2. Tạo mã VietQR chuyển khoản cho 35 ngân hàng Việt Nam (`vietqr`)
  3. Tạo mã QR WiFi & tải thẻ WiFi in ấn PNG (`wifi`)
  4. Tạo QR danh thiếp vCard 3.0 & tải tệp `.vcf` (`vcard`)
  5. Quét mã QR từ ảnh, clipboard (`Ctrl+V`) hoặc camera trực tiếp (`scan`)
  6. Tạo mật khẩu mạnh bằng Web Crypto API kèm đo entropy (`password`)
  7. Tạo hàng loạt UUID v4, Short ID và Hex Token (`uuid`)
  8. Mã hóa/giải mã Base64 UTF-8, URL Encode/Decode & tạo Slug tiếng Việt (`encoder`)
- Thêm mục **QR & Tiện ích** lên thanh điều hướng, footer và kích hoạt trên trang chủ.

### Cải thiện & Sửa lỗi
- Cập nhật 4 nút chọn nhanh số tiền ủng hộ thành **19.000đ, 49.000đ, 99.000đ, 199.000đ**, mặc định chọn **99.000đ**.
- Loại bỏ hiệu ứng nháy/chớp trên khung mã QR Donate (tải trước mượt mà và debounce khi đổi nội dung).
- Xóa các dòng ghi chú kỹ thuật `src/config/site.ts` khỏi giao diện người dùng cuối.
- Sửa lỗi padding nút **"Xem thêm 5 công cụ khác..."** trong khung truy cập nhanh trên Hero.

## [1.0.1] - 2026-12-25

### Cập nhật
- Kích hoạt mã **VietQR tự động** cho khu vực Donate trên trang chủ (Techcombank · `1111397777` · `VO TAN DAT`).
- Cập nhật tên tác giả thành **Võ Tấn Đạt** và nâng phiên bản ứng dụng lên `v1.0.1`.

## [1.0.0] - 2026-12-25

### Thêm mới
- Khởi tạo web app **D-Tools** với Next.js 16 (App Router), TypeScript và Tailwind CSS v4.
- Tông màu chủ đạo **xanh lá mạ**, bộ chuyển đổi giao diện **Sáng / Tối / Theo hệ thống** lưu trên `localStorage` (không nháy giao diện khi tải trang).
- Trang chủ gồm: Hero + lối tắt nhanh, danh sách các bộ công cụ (PDF Tools + lộ trình), thông tin tác giả và khu vực Donate với **VietQR động** (cấu hình tập trung tại `src/config/site.ts`).
- Ra mắt bộ **PDF Tools** gồm 10 công cụ xử lý 100% trên trình duyệt:
  1. Gộp file PDF (`merge`)
  2. Tách file PDF (`split`)
  3. Tạo PDF từ hình ảnh (`image-to-pdf`)
  4. Chuyển PDF sang ảnh (`pdf-to-image`)
  5. Đặt mật khẩu PDF chuẩn AES-256 (`protect`)
  6. Gỡ mật khẩu PDF (`unlock`)
  7. Sắp xếp, xoay & xóa trang trực quan (`organize`)
  8. Đóng dấu Watermark chữ tiếng Việt / logo ảnh (`watermark`)
  9. Đánh số trang PDF (`page-numbers`)
  10. Nén & tối ưu dung lượng PDF (`compress`)
