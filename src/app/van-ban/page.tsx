import type { Metadata } from 'next';
import { Nd30Workbench } from '@/components/nd30/Nd30Workbench';

export const metadata: Metadata = {
  title: 'Chuẩn hóa văn bản Nghị định 30/2020/NĐ-CP',
  description:
    'Công cụ chuẩn hóa file Word (.docx), soạn mới Công văn / Quyết định / Thông báo / Tờ trình và soát lỗi văn bản theo thể thức Nghị định 30/2020/NĐ-CP.',
};

export default function VanBanPage() {
  return <Nd30Workbench />;
}
