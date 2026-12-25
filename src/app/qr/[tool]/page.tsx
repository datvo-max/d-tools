import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { QrToolShell } from '@/components/qr/QrToolShell';
import { QrToolWorkspace } from '@/components/qr/QrToolWorkspace';
import { getQrToolBySlug, QR_TOOLS } from '@/lib/qr/tools-meta';

interface PageProps {
  params: Promise<{ tool: string }>;
}

export function generateStaticParams() {
  return QR_TOOLS.map((tool) => ({ tool: tool.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { tool: slug } = await params;
  const tool = getQrToolBySlug(slug);
  if (!tool) return { title: 'Không tìm thấy công cụ' };
  return {
    title: `${tool.title} · QR & Tiện ích`,
    description: tool.description,
  };
}

export default async function QrToolPage({ params }: PageProps) {
  const { tool: slug } = await params;
  const tool = getQrToolBySlug(slug);
  if (!tool) notFound();

  return (
    <QrToolShell tool={tool}>
      <QrToolWorkspace slug={tool.slug} />
    </QrToolShell>
  );
}
