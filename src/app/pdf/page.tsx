import type { Metadata } from 'next';
import { PdfToolsHub } from '@/components/pdf/PdfToolsHub';

export const metadata: Metadata = {
  title: 'PDF Tools',
  description:
    'Bộ 10 công cụ xử lý PDF trực tiếp trên trình duyệt: gộp, tách, ảnh sang PDF, PDF sang ảnh, đặt/gỡ mật khẩu AES-256, sắp xếp trang, watermark, đánh số trang và nén PDF.',
};

export default function PdfToolsPage() {
  return <PdfToolsHub />;
}
