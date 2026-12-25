# Changelog

Tất cả thay đổi đáng chú ý của **D-Tools** sẽ được ghi lại tại đây.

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
