# D-Tools (`v1.1.0`)

Bộ công cụ web miễn phí với tông màu **xanh lá mạ**, hỗ trợ giao diện **Sáng / Tối / Theo hệ thống**, và ưu tiên quyền riêng tư: **100% thao tác PDF chạy trực tiếp trên trình duyệt** (không tải tệp lên máy chủ).

## Tính năng hiện có (`v1.1.0`)

### Trang chủ
- Giới thiệu hệ sinh thái các bộ công cụ (**PDF Tools** sẵn sàng, cùng lộ trình các bộ công cụ tiếp theo).
- Khu vực thông tin tác giả (chỉnh sửa tập trung tại `src/config/site.ts`).
- Khu vực ủng hộ (Donate) tích hợp **tạo mã VietQR tự động** theo số tiền gợi ý / tùy chọn và lời nhắn.

### Bộ PDF Tools (10 công cụ)
1. **Gộp file PDF** — Kéo thả nhiều file, đổi thứ tự, chọn khoảng trang từng file.
2. **Tách file PDF** — Trích xuất 1 PDF, tách từng khoảng ra `.ZIP`, tách mỗi trang 1 file, hoặc chia đều theo số trang.
3. **Tạo PDF từ hình ảnh** — Hỗ trợ JPG, PNG, WebP; tùy chỉnh khổ A4/Letter/Vừa ảnh, hướng trang, lề và căn ảnh.
4. **Chuyển PDF sang ảnh** — Xuất PNG/JPG tới 3× độ phân giải, xem trước, tải lẻ hoặc tải tất cả `.ZIP`.
5. **Đặt mật khẩu PDF** — Mã hóa chuẩn **AES-256** (`@cantoo/pdf-lib`), tùy chỉnh quyền in, sao chép, chỉnh sửa, ghi chú.
6. **Gỡ mật khẩu PDF** — Mở khóa và xuất bản sao không mã hóa khi biết mật khẩu (hoặc file chỉ khóa quyền).
7. **Sắp xếp, xoay & xóa trang** — Xem lưới thumbnail trực quan, kéo thả đổi thứ tự, xoay 90° từng trang hoặc tất cả, đánh dấu xóa/khôi phục.
8. **Đóng dấu Watermark** — Chữ tiếng Việt sắc nét hoặc logo PNG/JPG; chỉnh cỡ chữ, màu, độ mờ, góc xoay, vị trí (giữa / lặp lưới / trên / dưới), có xem trước trang 1.
9. **Đánh số trang PDF** — 6 vị trí (trên/dưới × trái/giữa/phải), định dạng tiếng Việt, chọn số bắt đầu và tùy chọn bỏ qua trang bìa.
10. **Nén & tối ưu PDF** — Tối ưu cấu trúc giữ nguyên vector/chữ, hoặc nén cân bằng / nén mạnh giảm dung lượng đáng kể.

### Bộ QR & Tiện ích (8 công cụ)
1. **Tạo mã QR tùy biến** — URL, văn bản, SĐT, email; tùy chỉnh màu, độ sửa lỗi, chèn logo ở giữa, tải PNG/SVG & chép ảnh.
2. **Tạo mã VietQR** — Hỗ trợ 35 ngân hàng Việt Nam chuẩn Napas 247, chọn mẫu hiển thị, số tiền & nội dung CK.
3. **Tạo mã QR WiFi** — Chia sẻ WiFi quét nhanh, xuất thẻ WiFi `.PNG` đẹp để in và dán.
4. **Tạo QR danh thiếp (vCard)** — Chuẩn vCard 3.0, xuất PNG/SVG và tệp `.vcf`.
5. **Quét mã QR từ ảnh / Camera** — Kéo thả ảnh, dán `Ctrl+V` hoặc quét camera ngay trên trình duyệt (`jsqr`).
6. **Tạo mật khẩu mạnh** — Sinh bằng Web Crypto API, độ dài 8–64 ký tự, đo entropy.
7. **Tạo UUID & Token** — UUID v4, Short ID, Hex token hàng loạt 1–50 mã.
8. **Base64, URL & Slug tiếng Việt** — Mã hóa/giải mã UTF-8 và tạo slug SEO nhanh gọn.

## Tùy chỉnh thông tin cá nhân & VietQR Donate

Chỉnh sửa duy nhất file [`src/config/site.ts`](src/config/site.ts):

```ts
donate: {
  bankId: 'MB',             // Mã ngân hàng VietQR: MB, VCB, TCB, ACB, BIDV, ...
  bankName: 'MB Bank',      // Tên hiển thị
  accountNumber: '0123456789',
  accountName: 'VO TAN DAT', // Viết hoa không dấu
  template: 'compact2',
  defaultMessage: 'Ung ho D-Tools',
  presets: [20000, 50000, 100000, 200000],
}
```

## Chạy cục bộ

> **Lưu ý trên Windows:** Nếu thư mục dự án nằm trong ổ ảo Google Drive (`G:\`), `npm install` có thể gặp lỗi `TAR_ENTRY_ERROR / EBADF`. Nên clone repo về ổ NTFS cục bộ (VD: `D:\projects\d-tools`) để cài đặt và chạy dev.

```bash
npm install
npm run dev
```

Mở `http://localhost:3000`.

## Triển khai lên Vercel

1. Push mã nguồn lên GitHub: `https://github.com/datvo-max/d-tools`
2. Vào [Vercel](https://vercel.com/new) → **Import Git Repository** → chọn `datvo-max/d-tools`.
3. Vercel tự nhận diện Next.js (Node `>=22.13.0`), nhấn **Deploy**.
4. Mỗi lần push lên nhánh `main`, Vercel sẽ tự build và cập nhật bản production.

## Công nghệ sử dụng
- **Next.js 16** (App Router, TypeScript)
- **Tailwind CSS v4** (Design tokens xanh lá mạ, Sáng/Tối/Hệ thống không nháy theme)
- **@cantoo/pdf-lib** (Tạo, chỉnh sửa, mã hóa/giải mã AES-256 trên trình duyệt)
- **pdfjs-dist** (Render thumbnail, xem trước, chuyển PDF sang ảnh)
- **JSZip** & **qrcode**
