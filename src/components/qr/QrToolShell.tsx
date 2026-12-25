import Link from 'next/link';
import { ChevronRight, ShieldCheck } from 'lucide-react';
import type { ReactNode } from 'react';
import { QR_TOOLS } from '@/lib/qr/tools-meta';
import type { QrToolMeta } from '@/lib/qr/types';
import { QrToolIcon } from './QrToolIcon';
import { cn } from '@/lib/utils';

interface QrToolShellProps {
  tool: QrToolMeta;
  children: ReactNode;
}

export function QrToolShell({ tool, children }: QrToolShellProps) {
  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-10">
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-ink-subtle"
      >
        <Link href="/" className="hover:text-accent-text">
          Trang chủ
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link href="/qr" className="hover:text-accent-text">
          QR &amp; Tiện ích
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-ink">{tool.shortTitle}</span>
      </nav>

      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div className="flex items-start gap-4">
          <span className="inline-flex h-13 w-13 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-lime-300 to-lime-500 text-lime-950 shadow-sm">
            <QrToolIcon icon={tool.icon} className="h-6 w-6" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-bold tracking-tight text-ink sm:text-3xl">
                {tool.title}
              </h1>
              <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent-text">
                {tool.categoryLabel}
              </span>
            </div>
            <p className="mt-1.5 max-w-2xl text-sm text-ink-muted sm:text-[15px]">
              {tool.description}
            </p>
          </div>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-line bg-surface px-3 py-1.5 text-xs font-medium text-ink-muted sm:self-auto">
          <ShieldCheck className="h-3.5 w-3.5 text-accent" />
          Xử lý cục bộ · Bảo mật 100%
        </span>
      </div>

      <div className="mb-8 flex gap-2 overflow-x-auto pb-2 [scrollbar-width:thin]">
        {QR_TOOLS.map((item) => {
          const active = item.slug === tool.slug;
          return (
            <Link
              key={item.slug}
              href={`/qr/${item.slug}`}
              className={cn(
                'inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-medium transition-colors',
                active
                  ? 'border-accent bg-accent text-accent-contrast shadow-xs'
                  : 'border-line bg-surface text-ink-muted hover:border-accent/60 hover:text-accent-text'
              )}
            >
              <QrToolIcon icon={item.icon} className="h-3.5 w-3.5" />
              {item.shortTitle}
            </Link>
          );
        })}
      </div>

      <div className="space-y-6">{children}</div>
    </div>
  );
}
