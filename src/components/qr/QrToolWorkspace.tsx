'use client';

import dynamic from 'next/dynamic';
import { Loader2 } from 'lucide-react';
import type { ComponentType } from 'react';
import type { QrToolSlug } from '@/lib/qr/types';

function LoadingFallback() {
  return (
    <div className="flex min-h-[260px] items-center justify-center gap-2 rounded-3xl border border-line bg-surface text-sm text-ink-muted">
      <Loader2 className="h-5 w-5 animate-spin text-accent" />
      Đang tải công cụ...
    </div>
  );
}

const TOOL_COMPONENTS: Record<QrToolSlug, ComponentType> = {
  generate: dynamic(() => import('./tools/QrGenerateTool').then((m) => m.QrGenerateTool), {
    ssr: false,
    loading: LoadingFallback,
  }),
  vietqr: dynamic(() => import('./tools/QrVietQrTool').then((m) => m.QrVietQrTool), {
    ssr: false,
    loading: LoadingFallback,
  }),
  wifi: dynamic(() => import('./tools/QrWifiTool').then((m) => m.QrWifiTool), {
    ssr: false,
    loading: LoadingFallback,
  }),
  vcard: dynamic(() => import('./tools/QrVCardTool').then((m) => m.QrVCardTool), {
    ssr: false,
    loading: LoadingFallback,
  }),
  scan: dynamic(() => import('./tools/QrScanTool').then((m) => m.QrScanTool), {
    ssr: false,
    loading: LoadingFallback,
  }),
  password: dynamic(() => import('./tools/PasswordGenTool').then((m) => m.PasswordGenTool), {
    ssr: false,
    loading: LoadingFallback,
  }),
  uuid: dynamic(() => import('./tools/UuidTokenTool').then((m) => m.UuidTokenTool), {
    ssr: false,
    loading: LoadingFallback,
  }),
  encoder: dynamic(() => import('./tools/EncoderTool').then((m) => m.EncoderTool), {
    ssr: false,
    loading: LoadingFallback,
  }),
};

export function QrToolWorkspace({ slug }: { slug: QrToolSlug }) {
  const Component = TOOL_COMPONENTS[slug];
  return <Component />;
}
