'use client';

import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';
import type { ComponentType } from 'react';
import type { PdfToolSlug } from '@/lib/pdf/types';

function ToolLoadingFallback() {
  return (
    <div className="flex min-h-[260px] items-center justify-center gap-2 rounded-3xl border border-line bg-surface text-sm text-ink-muted">
      <Loader2 className="h-5 w-5 animate-spin text-accent" />
      Đang tải công cụ...
    </div>
  );
}

const TOOL_COMPONENTS: Record<PdfToolSlug, ComponentType> = {
  merge: dynamic(() => import('./tools/MergeTool').then((m) => m.MergeTool), {
    ssr: false,
    loading: ToolLoadingFallback,
  }),
  split: dynamic(() => import('./tools/SplitTool').then((m) => m.SplitTool), {
    ssr: false,
    loading: ToolLoadingFallback,
  }),
  'image-to-pdf': dynamic(() => import('./tools/ImageToPdfTool').then((m) => m.ImageToPdfTool), {
    ssr: false,
    loading: ToolLoadingFallback,
  }),
  'pdf-to-image': dynamic(() => import('./tools/PdfToImageTool').then((m) => m.PdfToImageTool), {
    ssr: false,
    loading: ToolLoadingFallback,
  }),
  protect: dynamic(() => import('./tools/ProtectTool').then((m) => m.ProtectTool), {
    ssr: false,
    loading: ToolLoadingFallback,
  }),
  unlock: dynamic(() => import('./tools/UnlockTool').then((m) => m.UnlockTool), {
    ssr: false,
    loading: ToolLoadingFallback,
  }),
  organize: dynamic(() => import('./tools/OrganizeTool').then((m) => m.OrganizeTool), {
    ssr: false,
    loading: ToolLoadingFallback,
  }),
  watermark: dynamic(() => import('./tools/WatermarkTool').then((m) => m.WatermarkTool), {
    ssr: false,
    loading: ToolLoadingFallback,
  }),
  'page-numbers': dynamic(() => import('./tools/PageNumbersTool').then((m) => m.PageNumbersTool), {
    ssr: false,
    loading: ToolLoadingFallback,
  }),
  compress: dynamic(() => import('./tools/CompressTool').then((m) => m.CompressTool), {
    ssr: false,
    loading: ToolLoadingFallback,
  }),
};

export function ToolWorkspace({ slug }: { slug: PdfToolSlug }) {
  const Component = TOOL_COMPONENTS[slug];
  return <Component />;
}
