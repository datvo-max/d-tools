import type { Metadata } from 'next';
import { QrToolsHub } from '@/components/qr/QrToolsHub';

export const metadata: Metadata = {
  title: 'QR & Tiện ích',
  description:
    '8 công cụ QR & tiện ích xử lý ngay trên trình duyệt: QR tùy biến có logo, VietQR, QR WiFi, danh thiếp vCard, quét QR từ ảnh/camera, tạo mật khẩu mạnh, UUID/Token và Base64/URL/Slug.',
};

export default function QrToolsPage() {
  return <QrToolsHub />;
}
