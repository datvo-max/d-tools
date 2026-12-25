import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ToolShell } from '@/components/pdf/ToolShell';
import { ToolWorkspace } from '@/components/pdf/ToolWorkspace';
import { getPdfToolBySlug, PDF_TOOLS } from '@/lib/pdf/tools-meta';

interface PageProps {
  params: Promise<{ tool: string }>;
}

export function generateStaticParams() {
  return PDF_TOOLS.map((tool) => ({ tool: tool.slug }));
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { tool: slug } = await params;
  const tool = getPdfToolBySlug(slug);
  if (!tool) return { title: 'Không tìm thấy công cụ' };
  return {
    title: `${tool.title} · PDF Tools`,
    description: tool.description,
  };
}

export default async function PdfToolPage({ params }: PageProps) {
  const { tool: slug } = await params;
  const tool = getPdfToolBySlug(slug);
  if (!tool) notFound();

  return (
    <ToolShell tool={tool}>
      <ToolWorkspace slug={tool.slug} />
    </ToolShell>
  );
}
