import type { QrToolCategory, QrToolMeta, QrToolSlug } from './types';

export const QR_CATEGORIES: Array<{ id: QrToolCategory; label: string }> = [
  { id: 'all', label: 'Tất cả (8)' },
  { id: 'qr', label: 'Tạo mã QR' },
  { id: 'scan', label: 'Quét mã QR' },
  { id: 'utility', label: 'Tiện ích nhanh' },
];

export const QR_TOOLS: QrToolMeta[] = [
  {
    slug: 'generate',
    title: 'Tạo mã QR tùy biến',
    shortTitle: 'QR tùy biến',
    description:
      'Tạo mã QR cho văn bản, đường dẫn URL, số điện thoại, email hoặc SMS. Tùy chọn màu sắc, độ nét, chèn logo ở giữa và tải PNG/SVG.',
    category: 'qr',
    categoryLabel: 'Tạo mã QR',
    badge: 'Phổ biến',
    keywords: ['qr', 'tao qr', 'logo', 'svg', 'png', 'url', 'link'],
    icon: 'qr-code',
  },
  {
    slug: 'vietqr',
    title: 'Tạo mã VietQR chuyển khoản',
    shortTitle: 'VietQR',
    description:
      'Tạo mã VietQR chuẩn Napas 247 cho hơn 30 ngân hàng Việt Nam kèm số tiền, nội dung chuyển khoản và nút tải/sao chép nhanh.',
    category: 'qr',
    categoryLabel: 'Tạo mã QR',
    badge: 'Phổ biến',
    keywords: ['vietqr', 'ngan hang', 'chuyen khoan', 'napas', 'stk', 'bank'],
    icon: 'banknote',
  },
  {
    slug: 'wifi',
    title: 'Tạo mã QR WiFi',
    shortTitle: 'QR WiFi',
    description:
      'Chia sẻ WiFi cho khách hoặc bạn bè chỉ với 1 lần quét camera. Hỗ trợ xuất ảnh thẻ WiFi gọn đẹp để in và dán.',
    category: 'qr',
    categoryLabel: 'Tạo mã QR',
    keywords: ['wifi', 'mat khau wifi', 'qr wifi', 'in the wifi'],
    icon: 'wifi',
  },
  {
    slug: 'vcard',
    title: 'Tạo QR danh thiếp (vCard)',
    shortTitle: 'QR danh thiếp',
    description:
      'Tạo mã QR vCard 3.0 để lưu nhanh danh bạ trên iPhone/Android (họ tên, công ty, số điện thoại, email, website, địa chỉ) và tải tệp .vcf.',
    category: 'qr',
    categoryLabel: 'Tạo mã QR',
    keywords: ['vcard', 'danh thiep', 'lien he', 'contact', 'vcf', 'namecard'],
    icon: 'contact',
  },
  {
    slug: 'scan',
    title: 'Quét mã QR từ ảnh / Camera',
    shortTitle: 'Quét QR',
    description:
      'Tải ảnh lên, dán ảnh trực tiếp (Ctrl+V) hoặc mở camera để giải mã QR ngay trên trình duyệt — không gửi hình ảnh ra ngoài.',
    category: 'scan',
    categoryLabel: 'Quét mã QR',
    badge: 'Camera',
    keywords: ['quet', 'scan', 'doc qr', 'camera', 'decode', 'anh'],
    icon: 'scan',
  },
  {
    slug: 'password',
    title: 'Tạo mật khẩu mạnh',
    shortTitle: 'Tạo mật khẩu',
    description:
      'Sinh mật khẩu ngẫu nhiên an toàn bằng Web Crypto API, tùy chỉnh độ dài 8–64 ký tự, loại trừ ký tự dễ nhầm và đo độ mạnh (bit entropy).',
    category: 'utility',
    categoryLabel: 'Tiện ích',
    keywords: ['mat khau', 'password', 'random', 'bao mat', 'entropy'],
    icon: 'key',
  },
  {
    slug: 'uuid',
    title: 'Tạo UUID & Token ngẫu nhiên',
    shortTitle: 'UUID & Token',
    description:
      'Tạo hàng loạt UUID v4, mã ID ngắn (Short ID) hoặc chuỗi token Hex ngẫu nhiên an toàn cho lập trình và quản trị hệ thống.',
    category: 'utility',
    categoryLabel: 'Tiện ích',
    keywords: ['uuid', 'guid', 'token', 'hex', 'short id', 'random'],
    icon: 'fingerprint',
  },
  {
    slug: 'encoder',
    title: 'Base64, URL & Slug tiếng Việt',
    shortTitle: 'Base64 / Slug',
    description:
      'Mã hóa/giải mã Base64 chuẩn UTF-8 tiếng Việt, URL Encode/Decode và tạo đường dẫn slug chuẩn SEO nhanh gọn.',
    category: 'utility',
    categoryLabel: 'Tiện ích',
    keywords: ['base64', 'url', 'encode', 'decode', 'slug', 'tieng viet', 'seo'],
    icon: 'code',
  },
];

export const QR_TOOL_MAP = new Map<QrToolSlug, QrToolMeta>(
  QR_TOOLS.map((tool) => [tool.slug, tool])
);

export function getQrToolBySlug(slug: string): QrToolMeta | undefined {
  return QR_TOOL_MAP.get(slug as QrToolSlug);
}
