export type ToolSuiteStatus = 'active' | 'coming-soon';

export interface ToolSuiteConfig {
  id: string;
  name: string;
  description: string;
  href: string;
  status: ToolSuiteStatus;
  badge: string;
  highlights: string[];
  icon: 'file-text' | 'image' | 'type' | 'qr-code';
}

export interface SocialLinkConfig {
  label: string;
  href: string;
  handle: string;
  icon: 'github' | 'mail' | 'globe' | 'facebook';
}

export interface DonateConfig {
  /**
   * Mã ngân hàng theo chuẩn VietQR (VD: 'MB', 'VCB', 'TCB', 'ACB', 'BIDV', 'ICB', 'TPB', 'VPB', 'STB', 'MSB', 'VIB', ...).
   * Để trống ('') nếu chưa cấu hình — giao diện sẽ hiển thị mã QR mẫu an toàn (trỏ về GitHub dự án).
   * Danh sách mã: https://api.vietqr.io/v2/banks
   */
  bankId: string;
  /** Tên ngân hàng hiển thị cho người dùng (VD: 'MB Bank', 'Vietcombank') */
  bankName: string;
  /** Số tài khoản ngân hàng (chỉ nhập chữ số, không khoảng trắng) */
  accountNumber: string;
  /** Tên chủ tài khoản (nên viết HOA không dấu để chuẩn VietQR) */
  accountName: string;
  /** Giao diện ảnh VietQR: 'compact2' | 'compact' | 'qr_only' | 'print' */
  template: 'compact2' | 'compact' | 'qr_only' | 'print';
  /** Nội dung chuyển khoản mặc định (không dấu để tương thích mọi ngân hàng) */
  defaultMessage: string;
  /** Các mức ủng hộ gợi ý (đơn vị: VND) */
  presets: number[];
}

export const siteConfig = {
  name: 'D-Tools',
  tagline: 'Bộ công cụ web miễn phí, xử lý trực tiếp trên trình duyệt',
  description:
    'Tập hợp các tiện ích nhanh gọn cho PDF và công việc hằng ngày. Mọi tệp đều được xử lý ngay trên thiết bị của bạn — không tải lên máy chủ, đảm bảo riêng tư tuyệt đối.',
  version: '1.3.0',
  repoUrl: 'https://github.com/datvo-max/d-tools',
  author: {
    /** Tên hiển thị — chỉnh sửa trực tiếp tại đây */
    name: 'Võ Tấn Đạt',
    /** Chữ viết tắt hiển thị trong khung avatar mặc định */
    initials: 'DV',
    /** Đường dẫn ảnh đại diện (tùy chọn, VD: '/avatar.png'). Để trống sẽ dùng monogram xanh lá mạ. */
    avatarUrl: '',
    /** Vai trò / nghề nghiệp ngắn */
    role: 'Lập trình viên & Người tạo D-Tools',
    /** Đoạn giới thiệu ngắn */
    bio: 'Mình xây dựng D-Tools để chia sẻ miễn phí những công cụ nhỏ nhưng hữu ích cho công việc và học tập hằng ngày. Ưu tiên tốc độ, giao diện dễ chịu và tôn trọng quyền riêng tư của người dùng.',
    location: 'Việt Nam',
    tags: ['Web Apps', 'Privacy-First', 'Open Source', 'Chia sẻ miễn phí'],
    socials: [
      {
        label: 'GitHub',
        href: 'https://github.com/datvo-max',
        handle: '@datvo-max',
        icon: 'github',
      },
      {
        label: 'Mã nguồn D-Tools',
        href: 'https://github.com/datvo-max/d-tools',
        handle: 'datvo-max/d-tools',
        icon: 'globe',
      },
    ] as SocialLinkConfig[],
  },
  donate: {
    /**
     * Điền 3 trường dưới đây để kích hoạt mã VietQR tự động theo số tiền & lời nhắn:
     *   bankId: 'MB',
     *   bankName: 'MB Bank',
     *   accountNumber: '0123456789',
     *   accountName: 'VO TAN DAT',
     */
    bankId: 'TCB',
    bankName: 'Techcombank',
    accountNumber: '1111397777',
    accountName: 'VO TAN DAT',
    template: 'compact2',
    defaultMessage: 'Ung ho D-Tools',
    presets: [19000, 49000, 99000, 199000],
  } as DonateConfig,
  suites: [
    {
      id: 'pdf',
      name: 'PDF Tools',
      description:
        '10 công cụ xử lý PDF nhanh ngay trên trình duyệt: gộp, tách, chuyển đổi ảnh, đặt/gỡ mật khẩu AES-256, sắp xếp trang, đóng dấu watermark, đánh số trang và nén dung lượng.',
      href: '/pdf',
      status: 'active',
      badge: '10 công cụ · Sẵn sàng',
      highlights: ['Gộp & Tách', 'Ảnh ↔ PDF', 'Mật khẩu AES-256', 'Watermark & Nén'],
      icon: 'file-text',
    },
    {
      id: 'image',
      name: 'Image Tools',
      description:
        'Nén ảnh hàng loạt, đổi định dạng PNG/JPG/WebP, cắt kích thước chuẩn mạng xã hội và xóa nền nhanh.',
      href: '#',
      status: 'coming-soon',
      badge: 'Sắp ra mắt',
      highlights: ['Nén ảnh', 'Đổi định dạng', 'Resize'],
      icon: 'image',
    },
    {
      id: 'van-ban',
      name: 'Văn bản NĐ 30/2020',
      description:
        'Chuẩn hóa file Word (.docx), soạn mới Công văn/Quyết định/Thông báo/Tờ trình kèm xem trước A4 và soát lỗi chính tả ngày tháng theo Nghị định 30/2020/NĐ-CP.',
      href: '/van-ban',
      status: 'active',
      badge: 'Mới · Sẵn sàng',
      highlights: ['Chuẩn hóa .DOCX', 'Soạn mẫu A4', 'Soát ngày tháng', 'Tra cứu NĐ 30'],
      icon: 'type',
    },
    {
      id: 'qr',
      name: 'QR & Tiện ích',
      description:
        '8 công cụ tạo/quét mã QR và tiện ích nhanh trên trình duyệt: QR tùy biến có logo, VietQR, QR WiFi, danh thiếp vCard, quét QR từ ảnh/camera, tạo mật khẩu, UUID và mã hóa Base64/URL/Slug.',
      href: '/qr',
      status: 'active',
      badge: '8 công cụ · Sẵn sàng',
      highlights: ['QR tùy biến', 'VietQR', 'WiFi & vCard', 'Quét QR & Tiện ích'],
      icon: 'qr-code',
    },
  ] as ToolSuiteConfig[],
} as const;

export function isDonateConfigured(donate: DonateConfig = siteConfig.donate): boolean {
  return Boolean(
    donate.bankId.trim() && donate.accountNumber.trim() && donate.accountName.trim()
  );
}
