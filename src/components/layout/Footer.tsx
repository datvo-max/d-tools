import Link from 'next/link';
import { Heart, ShieldCheck } from 'lucide-react';
import { Logo } from '@/components/brand/Logo';
import { GitHubIcon } from '@/components/icons/BrandIcons';
import { siteConfig } from '@/config/site';

export function Footer() {
  return (
    <footer className="mt-20 border-t border-line bg-surface/60">
      <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-center">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <Logo size="sm" />
              <span className="rounded-full border border-line bg-surface-muted px-2 py-0.5 font-mono text-[11px] text-ink-subtle">
                v{siteConfig.version}
              </span>
            </div>
            <p className="max-w-md text-sm text-ink-muted">
              {siteConfig.tagline}. Mọi thao tác đều chạy trực tiếp trên trình duyệt — tệp của bạn
              không rời khỏi thiết bị.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-sm">
            <Link href="/pdf" className="text-ink-muted transition-colors hover:text-accent-text">
              PDF Tools
            </Link>
            <Link href="/qr" className="text-ink-muted transition-colors hover:text-accent-text">
              QR &amp; Tiện ích
            </Link>
            <Link href="/van-ban" className="text-ink-muted transition-colors hover:text-accent-text">
              Văn bản NĐ 30
            </Link>
            <Link href="/gop-y" className="text-ink-muted transition-colors hover:text-accent-text">
              Góp ý
            </Link>
            <Link
              href="/#tac-gia"
              className="text-ink-muted transition-colors hover:text-accent-text"
            >
              Thông tin tác giả
            </Link>
            <Link
              href="/#donate"
              className="inline-flex items-center gap-1.5 text-ink-muted transition-colors hover:text-accent-text"
            >
              <Heart className="h-3.5 w-3.5 text-accent" />
              Ủng hộ
            </Link>
            <a
              href={siteConfig.repoUrl}
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1.5 text-ink-muted transition-colors hover:text-accent-text"
            >
              <GitHubIcon className="h-3.5 w-3.5" />
              GitHub
            </a>
          </div>
        </div>

        <div className="mt-8 flex flex-col items-start justify-between gap-3 border-t border-line pt-6 text-xs text-ink-subtle sm:flex-row sm:items-center">
          <span className="inline-flex items-center gap-1.5">
            <ShieldCheck className="h-3.5 w-3.5 text-accent" />
            100% Client-Side · Không lưu trữ tệp người dùng
          </span>
          <span>
            © {new Date().getFullYear()} {siteConfig.name} · Tạo bởi {siteConfig.author.name}
          </span>
        </div>
      </div>
    </footer>
  );
}
