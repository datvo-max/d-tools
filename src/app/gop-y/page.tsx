import type { Metadata } from 'next';
import { FeedbackSection } from '@/components/home/FeedbackSection';

export const metadata: Metadata = {
  title: 'Góp ý xây dựng',
  description:
    'Gửi góp ý, đề xuất công cụ mới hoặc báo lỗi để D-Tools ngày càng hoàn thiện hơn.',
};

export default function FeedbackPage() {
  return <FeedbackSection compactPage />;
}
