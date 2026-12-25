'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { Check, Copy, RefreshCw, ShieldCheck } from 'lucide-react';
import {
  calculatePasswordEntropy,
  generateSecurePassword,
  type PasswordOptions,
} from '@/lib/qr/helpers';
import { cn } from '@/lib/utils';

function getStrengthMeta(entropy: number): { label: string; color: string; bars: number } {
  if (entropy < 36) return { label: 'Yếu', color: 'bg-red-500', bars: 1 };
  if (entropy < 60) return { label: 'Trung bình', color: 'bg-amber-500', bars: 2 };
  if (entropy < 80) return { label: 'Mạnh', color: 'bg-lime-500', bars: 3 };
  return { label: 'Rất mạnh', color: 'bg-emerald-500', bars: 4 };
}

export function PasswordGenTool() {
  const [opts, setOpts] = useState<PasswordOptions>({
    length: 16,
    uppercase: true,
    lowercase: true,
    numbers: true,
    symbols: true,
    excludeAmbiguous: false,
  });
  const [passwords, setPasswords] = useState<string[]>([]);
  const [copiedIdx, setCopiedIdx] = useState<number | null>(null);

  const hasAnyPool = opts.uppercase || opts.lowercase || opts.numbers || opts.symbols;
  const entropy = useMemo(() => calculatePasswordEntropy(opts), [opts]);
  const strength = useMemo(() => getStrengthMeta(entropy), [entropy]);

  const regenerate = useCallback((nextOpts: PasswordOptions) => {
    const list = Array.from({ length: 5 }, () => generateSecurePassword(nextOpts));
    setPasswords(list);
    setCopiedIdx(null);
  }, []);

  useEffect(() => {
    if (hasAnyPool) regenerate(opts);
  }, [opts, hasAnyPool, regenerate]);

  async function copy(index: number, value: string) {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedIdx(index);
      window.setTimeout(() => setCopiedIdx(null), 1500);
    } catch {
      // Ignore clipboard error
    }
  }

  function toggle<K extends keyof Omit<PasswordOptions, 'length'>>(key: K) {
    setOpts((prev) => ({ ...prev, [key]: !prev[key] }));
  }

  return (
    <div className="space-y-5 rounded-3xl border border-line bg-surface p-5 sm:p-6">
      <div className="rounded-2xl border border-line-strong bg-canvas p-5">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <p className="break-all font-mono text-lg font-semibold text-ink sm:text-xl">
            {hasAnyPool ? (passwords[0] || '...') : 'Hãy chọn ít nhất 1 loại ký tự'}
          </p>
          <div className="flex shrink-0 items-center gap-2">
            <button
              type="button"
              disabled={!hasAnyPool}
              onClick={() => regenerate(opts)}
              className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface px-4 py-2 text-xs font-semibold text-ink hover:border-accent disabled:opacity-50 cursor-pointer"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Tạo mới
            </button>
            <button
              type="button"
              disabled={!hasAnyPool || !passwords[0]}
              onClick={() => void copy(0, passwords[0] || '')}
              className="inline-flex items-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-accent-contrast hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
            >
              {copiedIdx === 0 ? <Check className="h-3.5 w-3.5" /> : <Copy className="h-3.5 w-3.5" />}
              {copiedIdx === 0 ? 'Đã chép' : 'Sao chép'}
            </button>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-3">
          <div className="flex w-36 gap-1">
            {[1, 2, 3, 4].map((bar) => (
              <span
                key={bar}
                className={cn(
                  'h-1.5 flex-1 rounded-full transition-colors',
                  hasAnyPool && bar <= strength.bars ? strength.color : 'bg-line'
                )}
              />
            ))}
          </div>
          <span className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-muted">
            <ShieldCheck className="h-3.5 w-3.5 text-accent" />
            Độ mạnh: <strong className="text-ink">{hasAnyPool ? strength.label : '—'}</strong>
            <span className="font-mono text-ink-subtle">(~{entropy} bit entropy)</span>
          </span>
        </div>
      </div>

      <div className="space-y-4">
        <label className="block space-y-2">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
            <span>Độ dài mật khẩu</span>
            <span className="rounded-full bg-accent-soft px-2.5 py-0.5 font-mono text-accent-text">
              {opts.length} ký tự
            </span>
          </div>
          <input
            type="range"
            min={8}
            max={64}
            value={opts.length}
            onChange={(e) => setOpts((prev) => ({ ...prev, length: Number(e.target.value) }))}
            className="w-full accent-[#65a30d]"
          />
        </label>

        <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-3">
          {[
            { key: 'uppercase' as const, label: 'Chữ in hoa (A–Z)' },
            { key: 'lowercase' as const, label: 'Chữ thường (a–z)' },
            { key: 'numbers' as const, label: 'Chữ số (0–9)' },
            { key: 'symbols' as const, label: 'Ký tự đặc biệt (!@#$...)' },
            { key: 'excludeAmbiguous' as const, label: 'Tránh ký tự dễ nhầm (0/O/1/l)' },
          ].map((item) => (
            <label
              key={item.key}
              className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-sm text-ink-muted"
            >
              <input
                type="checkbox"
                checked={opts[item.key]}
                onChange={() => toggle(item.key)}
                className="h-4 w-4 rounded accent-[#65a30d]"
              />
              {item.label}
            </label>
          ))}
        </div>
      </div>

      {hasAnyPool && passwords.length > 1 ? (
        <div className="space-y-2 border-t border-line pt-4">
          <p className="text-xs font-semibold text-ink-subtle">4 gợi ý ngẫu nhiên khác</p>
          <div className="grid gap-2 sm:grid-cols-2">
            {passwords.slice(1).map((pw, i) => {
              const idx = i + 1;
              return (
                <div
                  key={`${pw}-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-xl border border-line bg-canvas px-3 py-2"
                >
                  <span className="truncate font-mono text-xs text-ink">{pw}</span>
                  <button
                    type="button"
                    onClick={() => void copy(idx, pw)}
                    aria-label="Sao chép mật khẩu"
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted hover:border-accent hover:text-accent-text cursor-pointer"
                  >
                    {copiedIdx === idx ? (
                      <Check className="h-3.5 w-3.5 text-accent" />
                    ) : (
                      <Copy className="h-3.5 w-3.5" />
                    )}
                  </button>
                </div>
              );
            })}
          </div>
        </div>
      ) : null}
    </div>
  );
}
