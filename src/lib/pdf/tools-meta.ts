import type { PdfToolCategory, PdfToolMeta, PdfToolSlug } from './types';

export const PDF_CATEGORIES: Array<{ id: PdfToolCategory; label: string }> = [
  { id: 'all', label: 'Tất cả (10)' },
  { id: 'basic', label: 'Cơ bản' },
  { id: 'convert', label: 'Chuyển đổi' },
  { id: 'security', label: 'Bảo mật' },
  { id: 'edit', label: 'Chỉnh sửa' },
  { id: 'optimize', label: 'Tối ưu' },
];

export const PDF_TOOLS: PdfToolMeta[] = [
  {
    slug: 'merge',
    title: 'Gộp file PDF',
    shortTitle: 'Gộp PDF',
    description:
      'Kết hợp nhiều tệp PDF thành một tài liệu duy nhất. Dễ dàng kéo thả đổi thứ tự và chọn khoảng trang cho từng tệp.',
    category: 'basic',
    categoryLabel: 'Cơ bản',
    badge: 'Phổ biến',
    keywords: ['gop', 'noi', 'merge', 'combine', 'ghep'],
    icon: 'layers',
  },
  {
    slug: 'split',
    title: 'Tách file PDF',
    shortTitle: 'Tách PDF',
    description:
      'Tách PDF theo khoảng trang tùy chọn (VD: 1-3, 5), tách mỗi trang thành 1 tệp hoặc chia đều theo số trang.',
    category: 'basic',
    categoryLabel: 'Cơ bản',
    badge: 'Phổ biến',
    keywords: ['tach', 'cat', 'split', 'extract', 'trich xuat'],
    icon: 'scissors',
  },
  {
    slug: 'image-to-pdf',
    title: 'Tạo PDF từ hình ảnh',
    shortTitle: 'Ảnh → PDF',
    description:
      'Chuyển nhiều ảnh JPG, PNG, WebP thành 1 file PDF sắc nét. Hỗ trợ chọn khổ giấy A4/Letter, hướng giấy và căn lề.',
    category: 'convert',
    categoryLabel: 'Chuyển đổi',
    badge: 'Phổ biến',
    keywords: ['anh', 'image', 'jpg', 'png', 'webp', 'tao pdf'],
    icon: 'images',
  },
  {
    slug: 'pdf-to-image',
    title: 'Chuyển PDF sang ảnh',
    shortTitle: 'PDF → Ảnh',
    description:
      'Xuất các trang PDF sang ảnh PNG hoặc JPG chất lượng cao (lên tới 3x), xem trước và tải lẻ hoặc tải tất cả dạng ZIP.',
    category: 'convert',
    categoryLabel: 'Chuyển đổi',
    keywords: ['pdf sang anh', 'png', 'jpg', 'export', 'convert'],
    icon: 'file-image',
  },
  {
    slug: 'protect',
    title: 'Đặt mật khẩu PDF',
    shortTitle: 'Đặt mật khẩu',
    description:
      'Mã hóa tài liệu bằng chuẩn AES-256 an toàn. Tùy chỉnh mật khẩu mở tệp, mật khẩu quyền quản trị và quyền in/sao chép.',
    category: 'security',
    categoryLabel: 'Bảo mật',
    badge: 'AES-256',
    keywords: ['mat khau', 'password', 'khoa', 'ma hoa', 'protect', 'encrypt'],
    icon: 'lock',
  },
  {
    slug: 'unlock',
    title: 'Gỡ mật khẩu PDF',
    shortTitle: 'Gỡ mật khẩu',
    description:
      'Mở khóa và lưu bản sao không cần mật khẩu cho tệp PDF mà bạn đã biết mật khẩu hoặc bị khóa quyền chỉnh sửa.',
    category: 'security',
    categoryLabel: 'Bảo mật',
    keywords: ['go mat khau', 'mo khoa', 'unlock', 'decrypt', 'password'],
    icon: 'unlock',
  },
  {
    slug: 'organize',
    title: 'Sắp xếp, xoay & xóa trang',
    shortTitle: 'Sắp xếp trang',
    description:
      'Xem lưới thumbnail trực quan để kéo thả đổi thứ tự, xoay từng trang 90° hoặc xóa nhanh các trang không cần thiết.',
    category: 'edit',
    categoryLabel: 'Chỉnh sửa',
    badge: 'Trực quan',
    keywords: ['sap xep', 'xoay', 'xoa', 'rotate', 'delete', 'reorder', 'organize'],
    icon: 'layout-grid',
  },
  {
    slug: 'watermark',
    title: 'Đóng dấu Watermark',
    shortTitle: 'Watermark',
    description:
      'Chèn dấu chữ tiếng Việt sắc nét hoặc logo hình ảnh vào giữa, lặp chéo hoặc góc trang với độ mờ và góc xoay tùy ý.',
    category: 'edit',
    categoryLabel: 'Chỉnh sửa',
    keywords: ['watermark', 'dong dau', 'ban quyen', 'logo', 'chu chim'],
    icon: 'stamp',
  },
  {
    slug: 'page-numbers',
    title: 'Đánh số trang PDF',
    shortTitle: 'Đánh số trang',
    description:
      'Tự động thêm số trang chuyên nghiệp ở 6 vị trí (trên/dưới × trái/giữa/phải), hỗ trợ bỏ qua trang bìa và tiếng Việt.',
    category: 'edit',
    categoryLabel: 'Chỉnh sửa',
    keywords: ['danh so', 'so trang', 'page number', 'header', 'footer'],
    icon: 'hash',
  },
  {
    slug: 'compress',
    title: 'Nén & tối ưu PDF',
    shortTitle: 'Nén PDF',
    description:
      'Giảm dung lượng tệp PDF với chế độ tối ưu cấu trúc giữ nguyên chữ hoặc nén ảnh cân bằng/mạnh để dễ gửi email.',
    category: 'optimize',
    categoryLabel: 'Tối ưu',
    keywords: ['nen', 'compress', 'giam dung luong', 'toi uu', 'optimize'],
    icon: 'minimize',
  },
];

export const PDF_TOOL_MAP = new Map<PdfToolSlug, PdfToolMeta>(
  PDF_TOOLS.map((tool) => [tool.slug, tool])
);

export function getPdfToolBySlug(slug: string): PdfToolMeta | undefined {
  return PDF_TOOL_MAP.get(slug as PdfToolSlug);
}
