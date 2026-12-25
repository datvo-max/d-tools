import Link from 'next/link';
import {
  ArrowRight,
  FileImage,
  Images,
  Layers,
  Lock,
  Scissors,
  ShieldCheck,
  Sparkles,
  Zap,
} from 'lucide-react';
import { siteConfig } from '@/config/site';

const QUICK_LAUNCH = [
  { href: '/pdf/merge', label: 'Gộp PDF', desc: 'Nhiều tệp → 1', icon: Layers },
  { href: '/pdf/split', label: 'Tách PDF', desc: 'Theo khoảng trang', icon: Scissors },
  { href: '/pdf/image-to-pdf', label: 'Ảnh → PDF', desc: 'JPG, PNG, WebP', icon: Images },
  { href: '/pdf/pdf-to-image', label: 'PDF → Ảnh', desc: 'Xuất PNG/JPG/ZIP', icon: FileImage },
  { href: '/pdf/protect', label: 'Đặt mật khẩu', desc: 'Mã hóa AES-256', icon: Lock },
];

export function Hero() {
  return (
    <section className="relative overflow-hidden border-b border-line bg-lime-grid">
      <div className="mx-auto grid max-w-6xl items-center gap-10 px-4 py-16 sm:px-6 md:py-22 lg:grid-cols-12 lg:gap-12">
        <div className="space-y-6 lg:col-span-7">
          <div className="inline-flex flex-wrap items-center gap-2 rounded-full border border-line-strong bg-surface/90 px-3 py-1 text-xs font-medium text-accent-text shadow-xs backdrop-blur-sm">
            <Sparkles className="h-3.5 w-3.5 text-accent" />
            <span>Miễn phí &amp; Không cần đăng ký</span>
            <span className="h-1 w-1 rounded-full bg-accent" />
            <span className="font-mono">v{siteConfig.version}</span>
          </div>

          <h1 className="text-4xl font-extrabold tracking-tight text-ink sm:text-5xl lg:text-[3.4rem] lg:leading-[1.08]">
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
            {siteConfig.name} là nơi tổng hợp những tiện ích web gọn nhẹ mà mình xây dựng và chia
            sẻ. Bắt đầu với bộ <strong className="font-semibold text-ink">PDF Tools</strong> —
            mọi tệp đều được xử lý ngay trên trình duyệt, không tải lên máy chủ.
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/pdf"
              className="group inline-flex items-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-contrast shadow-sm transition-all hover:bg-accent-hover hover:shadow-md"
            >
              Mở PDF Tools
              <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Link>
            <Link
              href="/qr"
              className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface/90 px-5 py-3 text-sm font-semibold text-ink transition-colors hover:bg-accent-soft hover:text-accent-text"
            >
              QR &amp; Tiện ích
            </Link>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 pt-2 text-xs font-medium text-ink-subtle sm:text-sm">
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

        <div className="lg:col-span-5">
          <div className="relative rounded-3xl border border-line-strong bg-surface/95 p-5 shadow-lg shadow-lime-950/5 backdrop-blur-sm sm:p-6">
            <div className="mb-4 flex items-center justify-between">
              <div>
                <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-accent-text">
                  Truy cập nhanh
                </p>
                <h2 className="text-lg font-bold text-ink">PDF Tools phổ biến</h2>
              </div>
              <span className="rounded-full bg-accent-soft px-2.5 py-1 font-mono text-[11px] font-semibold text-accent-text">
                10 tools
              </span>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              {QUICK_LAUNCH.map(({ href, label, desc, icon: Icon }) => (
                <Link
                  key={href}
                  href={href}
                  className="group flex items-center justify-between rounded-2xl border border-line bg-canvas/80 px-3.5 py-3 transition-all hover:border-accent/60 hover:bg-accent-soft/60"
                >
                  <div className="flex items-center gap-3">
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-text transition-colors group-hover:bg-accent group-hover:text-accent-contrast">
                      <Icon className="h-4 w-4" />
                    </span>
                    <div>
                      <p className="text-sm font-semibold text-ink">{label}</p>
                      <p className="text-xs text-ink-subtle">{desc}</p>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 text-ink-subtle transition-all group-hover:translate-x-0.5 group-hover:text-accent-text" />
                </Link>
              ))}
            </div>

            <Link
              href="/pdf"
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-dashed border-line-strong px-4 py-3 text-center text-xs font-semibold leading-relaxed text-accent-text transition-colors hover:border-accent hover:bg-accent-soft/50"
            >
              <span>Xem thêm 5 công cụ khác (Gỡ mật khẩu, Sắp xếp, Watermark, Đánh số, Nén)</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
