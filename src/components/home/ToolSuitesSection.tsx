import Link from 'next/link';
import {
  ArrowRight,
  Clock,
  FileText,
  Image as ImageIcon,
  QrCode,
  Type,
} from 'lucide-react';
import { siteConfig, type ToolSuiteConfig } from '@/config/site';
import { cn } from '@/lib/utils';

const SUITE_ICONS: Record<ToolSuiteConfig['icon'], typeof FileText> = {
  'file-text': FileText,
  image: ImageIcon,
  type: Type,
  'qr-code': QrCode,
};

export function ToolSuitesSection() {
  return (
    <section id="bo-cong-cu" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-16 sm:px-6">
      <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="mb-2 font-mono text-xs font-semibold uppercase tracking-wider text-accent-text">
            Hệ sinh thái tiện ích
          </p>
          <h2 className="text-3xl font-bold tracking-tight text-ink">Các bộ công cụ</h2>
          <p className="mt-2 max-w-2xl text-sm text-ink-muted sm:text-base">
            Khám phá bộ <strong>PDF Tools</strong> (10 tính năng) và <strong>QR &amp; Tiện ích</strong>{' '}
            (8 tính năng) đã sẵn sàng. Các bộ công cụ tiếp theo sẽ được bổ sung dần trong những
            phiên bản sau của D-Tools.
          </p>
        </div>
        <Link
          href="/pdf"
          className="inline-flex shrink-0 items-center gap-1.5 text-sm font-semibold text-accent-text hover:underline"
        >
          Mở PDF Tools
          <ArrowRight className="h-4 w-4" />
        </Link>
      </div>

      <div className="grid grid-cols-1 gap-5 md:grid-cols-2">
        {siteConfig.suites.map((suite) => {
          const Icon = SUITE_ICONS[suite.icon];
          const isActive = suite.status === 'active';

          if (isActive) {
            return (
              <Link
                key={suite.id}
                href={suite.href}
                className={cn(
                  'group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-line-strong bg-surface p-6 shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-accent hover:shadow-lg hover:shadow-lime-950/10'
                )}
              >
                <div
                  aria-hidden="true"
                  className="pointer-events-none absolute -top-20 -right-20 h-56 w-56 rounded-full bg-lime-400/20 blur-3xl transition-opacity group-hover:opacity-100"
                />

                <div className="relative space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <span className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-lime-300 to-lime-500 text-lime-950 shadow-sm">
                      <Icon className="h-6 w-6" />
                    </span>
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-text ring-1 ring-accent/25">
                      <span className="h-1.5 w-1.5 rounded-full bg-accent" />
                      {suite.badge}
                    </span>
                  </div>

                  <div>
                    <h3 className="text-2xl font-bold tracking-tight text-ink">{suite.name}</h3>
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-ink-muted sm:text-[15px]">
                      {suite.description}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    {suite.highlights.map((chip) => (
                      <span
                        key={chip}
                        className="rounded-full border border-line bg-canvas px-3 py-1 text-xs font-medium text-ink-muted"
                      >
                        {chip}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="relative mt-6 inline-flex items-center gap-2 text-sm font-semibold text-accent-text">
                  Khám phá bộ {suite.name}
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </div>
              </Link>
            );
          }

          return (
            <div
              key={suite.id}
              className="flex flex-col justify-between rounded-3xl border border-dashed border-line-strong bg-surface/60 p-6"
            >
              <div className="space-y-4">
                <div className="flex items-center justify-between gap-3">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-surface-muted text-ink-subtle">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-surface-muted px-2.5 py-1 text-[11px] font-medium text-ink-subtle">
                    <Clock className="h-3 w-3" />
                    {suite.badge}
                  </span>
                </div>

                <div>
                  <h3 className="text-lg font-bold text-ink">{suite.name}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                    {suite.description}
                  </p>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap gap-1.5">
                {suite.highlights.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[11px] font-medium text-ink-subtle"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
