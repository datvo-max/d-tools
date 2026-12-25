'use client';

import { useCallback, useEffect, useState } from 'react';
import { Check, Copy, RefreshCw } from 'lucide-react';
import { generateHexToken, generateShortId, generateUuidV4 } from '@/lib/qr/helpers';
import { cn } from '@/lib/utils';

type TokenKind = 'uuid' | 'shortid' | 'hex';

export function UuidTokenTool() {
  const [kind, setKind] = useState<TokenKind>('uuid');
  const [count, setCount] = useState(5);
  const [shortLen, setShortLen] = useState(12);
  const [hexBytes, setHexBytes] = useState(32);
  const [uppercase, setUppercase] = useState(false);
  const [noHyphens, setNoHyphens] = useState(false);
  const [items, setItems] = useState<string[]>([]);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const generate = useCallback(() => {
    const qty = Math.max(1, Math.min(50, count));
    const list = Array.from({ length: qty }, () => {
      if (kind === 'shortid') return generateShortId(shortLen);
      if (kind === 'hex') return generateHexToken(hexBytes, uppercase);
      return generateUuidV4({ uppercase, noHyphens });
    });
    setItems(list);
    setCopiedKey(null);
  }, [kind, count, shortLen, hexBytes, uppercase, noHyphens]);

  useEffect(() => {
    generate();
  }, [generate]);

  async function copy(key: string, text: string) {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1500);
    } catch {
      // Ignore clipboard error
    }
  }

  return (
    <div className="space-y-5 rounded-3xl border border-line bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap gap-2">
        {(
          [
            { id: 'uuid', label: 'UUID v4' },
            { id: 'shortid', label: 'Short ID' },
            { id: 'hex', label: 'Hex Token (API/Secret)' },
          ] as const
        ).map((tab) => (
          <button
            key={tab.id}
            type="button"
            onClick={() => setKind(tab.id)}
            className={cn(
              'rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
              kind === tab.id
                ? 'border-accent bg-accent text-accent-contrast'
                : 'border-line bg-canvas text-ink-muted hover:border-accent/60 hover:text-ink'
            )}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <label className="space-y-1.5">
          <span className="text-xs font-semibold text-ink-muted">Số lượng (1–50)</span>
          <input
            type="number"
            min={1}
            max={50}
            value={count}
            onChange={(e) => setCount(Math.max(1, Math.min(50, Number(e.target.value) || 1)))}
            className="w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 font-mono text-sm text-ink outline-none focus:border-accent"
          />
        </label>

        {kind === 'shortid' ? (
          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-ink-muted">Độ dài ({shortLen} ký tự)</span>
            <input
              type="range"
              min={6}
              max={32}
              value={shortLen}
              onChange={(e) => setShortLen(Number(e.target.value))}
              className="mt-2.5 w-full accent-[#65a30d]"
            />
          </label>
        ) : null}

        {kind === 'hex' ? (
          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-ink-muted">Số byte</span>
            <select
              value={hexBytes}
              onChange={(e) => setHexBytes(Number(e.target.value))}
              className="w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-sm text-ink outline-none focus:border-accent"
            >
              <option value={16}>16 bytes (32 ký tự hex)</option>
              <option value={24}>24 bytes (48 ký tự hex)</option>
              <option value={32}>32 bytes (64 ký tự hex)</option>
              <option value={64}>64 bytes (128 ký tự hex)</option>
            </select>
          </label>
        ) : null}

        {kind !== 'shortid' ? (
          <label className="flex cursor-pointer items-center gap-2 self-end rounded-xl border border-line bg-canvas px-3.5 py-2 text-sm text-ink-muted">
            <input
              type="checkbox"
              checked={uppercase}
              onChange={(e) => setUppercase(e.target.checked)}
              className="h-4 w-4 rounded accent-[#65a30d]"
            />
            Chữ IN HOA
          </label>
        ) : null}

        {kind === 'uuid' ? (
          <label className="flex cursor-pointer items-center gap-2 self-end rounded-xl border border-line bg-canvas px-3.5 py-2 text-sm text-ink-muted">
            <input
              type="checkbox"
              checked={noHyphens}
              onChange={(e) => setNoHyphens(e.target.checked)}
              className="h-4 w-4 rounded accent-[#65a30d]"
            />
            Bỏ dấu gạch nối (-)
          </label>
        ) : null}
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          onClick={generate}
          className="inline-flex items-center gap-1.5 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-contrast hover:bg-accent-hover cursor-pointer"
        >
          <RefreshCw className="h-4 w-4" />
          Tạo lại
        </button>
        <button
          type="button"
          onClick={() => void copy('all', items.join('\n'))}
          className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-canvas px-4 py-2.5 text-sm font-semibold text-ink hover:border-accent hover:text-accent-text cursor-pointer"
        >
          {copiedKey === 'all' ? <Check className="h-4 w-4 text-accent" /> : <Copy className="h-4 w-4" />}
          {copiedKey === 'all' ? 'Đã chép tất cả' : `Chép tất cả (${items.length})`}
        </button>
      </div>

      <ul className="max-h-96 space-y-2 overflow-y-auto pr-1">
        {items.map((value, idx) => (
          <li
            key={`${value}-${idx}`}
            className="flex items-center justify-between gap-2 rounded-xl border border-line bg-canvas px-3.5 py-2.5"
          >
            <span className="truncate font-mono text-xs text-ink sm:text-sm">{value}</span>
            <button
              type="button"
              onClick={() => void copy(String(idx), value)}
              aria-label="Sao chép mã"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted hover:border-accent hover:text-accent-text cursor-pointer"
            >
              {copiedKey === String(idx) ? (
                <Check className="h-3.5 w-3.5 text-accent" />
              ) : (
                <Copy className="h-3.5 w-3.5" />
              )}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
