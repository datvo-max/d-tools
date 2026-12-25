import Link from 'next/link';
import {
  ArrowRight,
  FileCheck2,
  FileText,
  MessageSquarePlus,
  QrCode,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { siteConfig } from '@/config/site';

const DOC_HIGHLIGHTS = [
  'Chuẩn hóa .DOCX',
  'Mẫu NĐ30',
  'Văn bản Đảng',
  'Soát ngày tháng',
  'Lưu nháp IndexedDB',
];

const PDF_QUICK = [
  { href: '/pdf/merge', label: 'Gộp PDF' },
  { href: '/pdf/split', label: 'Tách PDF' },
  { href: '/pdf/image-to-pdf', label: 'Ảnh → PDF' },
  { href: '/pdf/pdf-to-image', label: 'PDF → Ảnh' },
  { href: '/pdf/protect', label: 'Mật khẩu' },
  { href: '/pdf', label: '+5 công cụ' },
];

const QR_QUICK = [
  { href: '/qr/generate', label: 'QR tùy biến' },
  { href: '/qr/vietqr', label: 'VietQR' },
  { href: '/qr/wifi', label: 'QR WiFi' },
  { href: '/qr/scan', label: 'Quét QR' },
  { href: '/qr/password', label: 'Mật khẩu' },
  { href: '/qr', label: '+3 tiện ích' },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-line bg-lime-grid">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:gap-10">
        <div className="space-y-6 lg:col-span-6">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-line-strong bg-surface/90 px-3 py-1 text-xs font-medium text-accent-text shadow-xs backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            <span>Miễn phí &amp; Không cần đăng ký</span>
            <span className="h-1 w-1 rounded-full bg-accent" />
            <span className="font-mono">v{siteConfig.version}</span>
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-ink sm:text-5xl lg:text-[3.3rem] lg:leading-[1.08]">
            Bộ công cụ số{' '}
            <span className="relative inline-block">
              <span className="relative z-10 text-accent-text">nhanh &amp; bảo mật</span>
              <span
                aria-hidden="true"
                className="absolute inset-x-0 bottom-1 -z-0 h-3 rounded-sm bg-lime-300/60 dark:bg-lime-500/30"
              />
            </span>{' '}
            cho mọi người
          </h1>

          <p className="max-w-xl text-base leading-relaxed text-ink-muted sm:text-lg">
            {siteConfig.author.bio}
          </p>

          <div className="flex flex-wrap items-center gap-2.5 pt-1">
            <Link
              href="/van-ban"
              className="group inline-flex items-center gap-2 rounded-full bg-accent px-5 py-3 text-sm font-semibold text-accent-contrast shadow-sm transition-all hover:bg-accent-hover hover:shadow-md"
            >
              Chuẩn hóa văn bản
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/pdf"
              className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface/90 px-4 py-3 text-sm font-semibold text-ink transition-colors hover:bg-accent-soft hover:text-accent-text"
            >
              PDF Tools
            </Link>
            <Link
              href="/qr"
              className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface/90 px-4 py-3 text-sm font-semibold text-ink transition-colors hover:bg-accent-soft hover:text-accent-text"
            >
              QR &amp; Tiện ích
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-1 text-xs font-medium text-ink-subtle sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <ShieldCheck className="h-4 w-4 text-accent" />
              100% xử lý trên máy bạn
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Zap className="h-4 w-4 text-accent" />
              Thao tác tức thì, không chờ đợi
            </span>
          </div>
        </div>

        <div className="lg:col-span-6">
          <div className="relative space-y-3 rounded-3xl border border-line-strong bg-surface/95 p-5 shadow-lg shadow-lime-950/5 backdrop-blur-sm sm:p-6">
            <div className="flex items-center justify-between gap-2 pb-1">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent-text">
                  Truy cập nhanh
                </p>
                <h2 className="text-lg font-bold text-ink">Các chức năng chính</h2>
              </div>
              <span className="rounded-full bg-accent-soft px-2.5 py-1 font-mono text-[11px] font-semibold text-accent-text">
                3 bộ công cụ
              </span>
            </div>

            {/* Featured #1: Chuẩn hóa văn bản 30/2020/NĐ-CP & Đảng */}
            <Link
              href="/van-ban"
              className="group block rounded-2xl border border-accent/45 bg-accent-soft/65 p-4 transition-all hover:border-accent hover:bg-accent-soft"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3">
                  <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent text-accent-contrast shadow-xs">
                    <FileCheck2 className="h-5 w-5" />
                  </span>
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <p className="text-sm font-bold text-ink sm:text-[15px]">
                        Chuẩn hóa văn bản 30/2020/NĐ-CP &amp; Đảng
                      </p>
                      <span className="rounded-full bg-surface px-2 py-0.5 text-[10px] font-bold text-accent-text ring-1 ring-accent/25">
                        Nổi bật
                      </span>
                    </div>
                    <p className="text-xs leading-relaxed text-ink-muted">
                      Chuẩn hóa file .DOCX, soạn mẫu Hành chính (NĐ30) &amp; Văn bản Đảng (399-QĐ/TW ·
                      05-HD/VPTW), căn đường kẻ chuẩn &amp; tự lưu bản nháp.
                    </p>
                  </div>
                </div>
                <ArrowRight className="mt-1 h-4 w-4 shrink-0 text-accent-text transition-transform group-hover:translate-x-0.5" />
              </div>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {DOC_HIGHLIGHTS.map((chip) => (
                  <span
                    key={chip}
                    className="rounded-full border border-accent/20 bg-surface/90 px-2.5 py-0.5 text-[11px] font-medium text-accent-text"
                  >
                    {chip}
                  </span>
                ))}
              </div>
            </Link>

            {/* Secondary suites side by side: PDF Tools & QR & Tiện ích */}
            <div className="grid gap-3 sm:grid-cols-2">
              <div className="flex flex-col justify-between rounded-2xl border border-line bg-canvas/85 p-3.5 transition-colors hover:border-accent/50">
                <div>
                  <Link
                    href="/pdf"
                    className="group mb-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-text group-hover:bg-accent group-hover:text-accent-contrast transition-colors">
                        <FileText className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-ink">PDF Tools</p>
                        <p className="font-mono text-[10px] text-ink-subtle">10 công cụ</p>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-accent-text" />
                  </Link>

                  <div className="flex flex-wrap gap-1.5">
                    {PDF_QUICK.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-muted transition-colors hover:border-accent hover:text-accent-text"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>

              <div className="flex flex-col justify-between rounded-2xl border border-line bg-canvas/85 p-3.5 transition-colors hover:border-accent/50">
                <div>
                  <Link
                    href="/qr"
                    className="group mb-2.5 flex items-center justify-between gap-2"
                  >
                    <div className="flex items-center gap-2.5">
                      <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-accent-soft text-accent-text group-hover:bg-accent group-hover:text-accent-contrast transition-colors">
                        <QrCode className="h-4 w-4" />
                      </span>
                      <div>
                        <p className="text-sm font-bold text-ink">QR &amp; Tiện ích</p>
                        <p className="font-mono text-[10px] text-ink-subtle">8 công cụ</p>
                      </div>
                    </div>
                    <ArrowRight className="h-3.5 w-3.5 shrink-0 text-ink-subtle transition-transform group-hover:translate-x-0.5 group-hover:text-accent-text" />
                  </Link>

                  <div className="flex flex-wrap gap-1.5">
                    {QR_QUICK.map((item) => (
                      <Link
                        key={item.href}
                        href={item.href}
                        className="rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-muted transition-colors hover:border-accent hover:text-accent-text"
                      >
                        {item.label}
                      </Link>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            <Link
              href="/gop-y"
              className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-line-strong px-4 py-2.5 text-center text-xs font-semibold text-accent-text transition-colors hover:border-accent hover:bg-accent-soft/50"
            >
              <MessageSquarePlus className="h-3.5 w-3.5 shrink-0" />
              <span>Góp ý xây dựng &amp; đề xuất công cụ mới</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
