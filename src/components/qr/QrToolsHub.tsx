'use client';

import Link from 'next/link';
import { useMemo, useState } from 'react';
import { ArrowRight, Search, ShieldCheck, Sparkles } from 'lucide-react';
import { QR_CATEGORIES, QR_TOOLS } from '@/lib/qr/tools-meta';
import type { QrToolCategory } from '@/lib/qr/types';
import { QrToolIcon } from './QrToolIcon';
import { cn } from '@/lib/utils';

function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/đ/g, 'd');
}

export function QrToolsHub() {
  const [category, setCategory] = useState<QrToolCategory>('all');
  const [query, setQuery] = useState('');

  const filtered = useMemo(() => {
    const q = normalizeText(query.trim());
    return QR_TOOLS.filter((tool) => {
      if (category !== 'all' && tool.category !== category) return false;
      if (!q) return true;
      const haystack = normalizeText(
        [tool.title, tool.shortTitle, tool.description, tool.categoryLabel, ...tool.keywords].join(' ')
      );
      return haystack.includes(q);
    });
  }, [category, query]);

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
      <div className="mb-10 flex flex-col justify-between gap-6 md:flex-row md:items-end">
        <div className="space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-text">
            <Sparkles className="h-3.5 w-3.5" />
            Bộ QR &amp; Tiện ích · 8 công cụ
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            QR &amp; Tiện ích
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
            Tạo và quét mã QR, mã chuyển khoản VietQR, thẻ WiFi, danh thiếp vCard cùng các tiện
            ích mật khẩu, UUID và mã hóa Base64/URL/Slug ngay trên trình duyệt.
          </p>
        </div>

        <div className="inline-flex items-center gap-2 self-start rounded-2xl border border-line-strong bg-surface px-4 py-2.5 text-xs font-medium text-ink-muted md:self-auto">
          <ShieldCheck className="h-4 w-4 shrink-0 text-accent" />
          <span>Miễn phí · Không lưu dữ liệu</span>
        </div>
      </div>

      <div className="mb-8 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
        <div className="flex flex-wrap gap-2">
          {QR_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setCategory(cat.id)}
                className={cn(
                  'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer sm:text-sm',
                  active
                    ? 'border-accent bg-accent text-accent-contrast shadow-xs'
                    : 'border-line bg-surface text-ink-muted hover:border-accent/60 hover:text-accent-text'
                )}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        <div className="relative w-full lg:max-w-xs">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 h-4 w-4 -translate-y-1/2 text-ink-subtle" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Tìm công cụ QR hoặc tiện ích..."
            aria-label="Tìm công cụ QR hoặc tiện ích"
            className="w-full rounded-full border border-line-strong bg-surface py-2 pr-4 pl-10 text-sm text-ink outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-dashed border-line-strong bg-surface/60 px-6 py-16 text-center">
          <p className="text-base font-semibold text-ink">Không tìm thấy công cụ phù hợp</p>
          <p className="mt-1 text-sm text-ink-muted">
            Thử từ khóa khác hoặc chọn lại danh mục &ldquo;Tất cả&rdquo;.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((tool) => (
            <Link
              key={tool.slug}
              href={`/qr/${tool.slug}`}
              className="group flex flex-col justify-between rounded-3xl border border-line bg-surface p-5 shadow-xs transition-all duration-200 hover:-translate-y-0.5 hover:border-accent hover:shadow-md hover:shadow-lime-950/10"
            >
              <div className="space-y-4">
                <div className="flex items-start justify-between gap-3">
                  <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-accent-soft text-accent-text transition-colors group-hover:bg-accent group-hover:text-accent-contrast">
                    <QrToolIcon icon={tool.icon} className="h-5 w-5" />
                  </span>
                  <div className="flex items-center gap-1.5">
                    {tool.badge ? (
                      <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-[11px] font-semibold text-accent-text">
                        {tool.badge}
                      </span>
                    ) : null}
                    <span className="rounded-full bg-surface-muted px-2.5 py-0.5 text-[11px] font-medium text-ink-subtle">
                      {tool.categoryLabel}
                    </span>
                  </div>
                </div>

                <div>
                  <h2 className="text-lg font-bold text-ink">{tool.title}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-muted">
                    {tool.description}
                  </p>
                </div>
              </div>

              <div className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-accent-text">
                Mở công cụ
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
