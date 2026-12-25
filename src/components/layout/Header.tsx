'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Menu, X } from 'lucide-react';
import { useState } from 'react';
import { Logo } from '@/components/brand/Logo';
import { ThemeToggle } from '@/components/theme/ThemeToggle';
import { siteConfig } from '@/config/site';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/', label: 'Trang chủ' },
  { href: '/pdf', label: 'PDF Tools' },
  { href: '/qr', label: 'QR & Tiện ích' },
  { href: '/van-ban', label: 'Văn bản NĐ 30' },
  { href: '/gop-y', label: 'Góp ý' },
  { href: '/#donate', label: 'Ủng hộ' },
];

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-line/80 bg-canvas/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-4 px-4 sm:px-6">
        <div className="flex items-center gap-3">
          <Link href="/" className="focus:outline-none" onClick={() => setOpen(false)}>
            <Logo />
          </Link>
          <span className="hidden rounded-full border border-line bg-accent-soft px-2 py-0.5 font-mono text-[11px] font-medium text-accent-text md:inline-flex">
            v{siteConfig.version}
          </span>
        </div>

        <nav aria-label="Điều hướng chính" className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => {
            const isActive =
              item.href === '/'
                ? pathname === '/'
                : item.href === '/pdf'
                  ? pathname.startsWith('/pdf')
                  : item.href === '/qr'
                    ? pathname.startsWith('/qr')
                    : item.href === '/van-ban'
                      ? pathname.startsWith('/van-ban')
                      : item.href === '/gop-y'
                        ? pathname.startsWith('/gop-y')
                        : false;

            return (
              <Link
                key={item.href}
                href={item.href}
                className={cn(
                  'rounded-full px-3.5 py-1.5 text-sm font-medium transition-colors',
                  isActive
                    ? 'bg-accent-soft text-accent-text'
                    : 'text-ink-muted hover:bg-surface-muted hover:text-ink'
                )}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-label={open ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={open}
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-line bg-surface-muted text-ink md:hidden"
          >
            {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
          </button>
        </div>
      </div>

      {open ? (
        <nav
          aria-label="Điều hướng di động"
          className="border-t border-line bg-surface px-4 py-3 md:hidden"
        >
          <div className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                onClick={() => setOpen(false)}
                className="rounded-xl px-3 py-2 text-sm font-medium text-ink-muted transition-colors hover:bg-accent-soft hover:text-accent-text"
              >
                {item.label}
              </Link>
            ))}
          </div>
        </nav>
      ) : null}
    </header>
  );
}
