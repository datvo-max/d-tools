import Link from 'next/link';
import { ArrowLeft, Compass } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="mx-auto flex min-h-[60vh] max-w-xl flex-col items-center justify-center px-4 py-16 text-center">
      <span className="mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-accent-soft text-accent-text">
        <Compass className="h-7 w-7" />
      </span>
      <p className="font-mono text-sm font-semibold text-accent-text">404</p>
      <h1 className="mt-1 text-2xl font-bold text-ink">Không tìm thấy trang này</h1>
      <p className="mt-2 text-sm text-ink-muted">
        Đường dẫn có thể đã thay đổi hoặc công cụ chưa được phát hành.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <Link
          href="/"
          className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-contrast hover:bg-accent-hover"
        >
          <ArrowLeft className="h-4 w-4" />
          Về trang chủ
        </Link>
        <Link
          href="/pdf"
          className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-surface px-5 py-2.5 text-sm font-semibold text-ink hover:bg-accent-soft hover:text-accent-text"
        >
          Mở PDF Tools
        </Link>
      </div>
    </div>
  );
}
