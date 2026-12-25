'use client';

import { useState } from 'react';
import { ArrowLeftRight, Check, Copy } from 'lucide-react';
import { ErrorAlert } from '@/components/pdf/ErrorAlert';
import { base64ToUtf8, toVietnameseSlug, utf8ToBase64 } from '@/lib/qr/helpers';
import { cn } from '@/lib/utils';

type Mode = 'base64-encode' | 'base64-decode' | 'url-encode' | 'url-decode' | 'slug';

const MODES: Array<{ id: Mode; label: string; placeholder: string }> = [
  { id: 'base64-encode', label: 'Base64 Encode', placeholder: 'Nhập văn bản tiếng Việt hoặc chuỗi bất kỳ...' },
  { id: 'base64-decode', label: 'Base64 Decode', placeholder: 'Dán chuỗi Base64 cần giải mã...' },
  { id: 'url-encode', label: 'URL Encode', placeholder: 'https://tools.votandat.vn/?q=xin chào việt nam' },
  { id: 'url-decode', label: 'URL Decode', placeholder: 'https%3A%2F%2Ftools.votandat.vn%2F%3Fq%3Dxin%20ch%C3%A0o' },
  { id: 'slug', label: 'Tạo Slug SEO', placeholder: 'VD: Hướng dẫn sử dụng D-Tools siêu nhanh 2026!' },
];

export function EncoderTool() {
  const [mode, setMode] = useState<Mode>('slug');
  const [input, setInput] = useState('');
  const [copied, setCopied] = useState(false);

  const computed = (() => {
    if (!input) return { output: '', error: null as string | null };
    try {
      switch (mode) {
        case 'base64-encode':
          return { output: utf8ToBase64(input), error: null };
        case 'base64-decode':
          return { output: base64ToUtf8(input), error: null };
        case 'url-encode':
          return { output: encodeURIComponent(input), error: null };
        case 'url-decode':
          return { output: decodeURIComponent(input), error: null };
        case 'slug':
          return { output: toVietnameseSlug(input), error: null };
      }
    } catch {
      return {
        output: '',
        error:
          mode === 'base64-decode'
            ? 'Chuỗi Base64 không hợp lệ hoặc không phải dữ liệu UTF-8.'
            : 'Chuỗi URL encoded không hợp lệ.',
      };
    }
  })();

  function swap() {
    if (!computed.output) return;
    if (mode === 'base64-encode') setMode('base64-decode');
    else if (mode === 'base64-decode') setMode('base64-encode');
    else if (mode === 'url-encode') setMode('url-decode');
    else if (mode === 'url-decode') setMode('url-encode');
    setInput(computed.output);
  }

  async function handleCopy() {
    if (!computed.output) return;
    try {
      await navigator.clipboard.writeText(computed.output);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard error
    }
  }

  const currentMeta = MODES.find((m) => m.id === mode)!;

  return (
    <div className="space-y-5 rounded-3xl border border-line bg-surface p-5 sm:p-6">
      <div className="flex flex-wrap gap-2">
        {MODES.map((m) => (
          <button
            key={m.id}
            type="button"
            onClick={() => setMode(m.id)}
            className={cn(
              'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
              mode === m.id
                ? 'border-accent bg-accent text-accent-contrast'
                : 'border-line bg-canvas text-ink-muted hover:border-accent/60 hover:text-ink'
            )}
          >
            {m.label}
          </button>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <label className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
            <span>Đầu vào</span>
            <span className="font-mono text-ink-subtle">{input.length} ký tự</span>
          </div>
          <textarea
            rows={6}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={currentMeta.placeholder}
            className="w-full rounded-2xl border border-line-strong bg-canvas p-4 font-mono text-sm text-ink outline-none focus:border-accent"
          />
        </label>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
            <span>Kết quả</span>
            <span className="font-mono text-ink-subtle">{computed.output.length} ký tự</span>
          </div>
          <textarea
            readOnly
            rows={6}
            value={computed.output}
            placeholder="Kết quả sẽ xuất hiện ngay tại đây..."
            className="w-full rounded-2xl border border-line bg-canvas/70 p-4 font-mono text-sm text-ink outline-none"
          />
        </div>
      </div>

      {computed.error ? <ErrorAlert message={computed.error} /> : null}

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          disabled={!computed.output}
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-contrast hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
        >
          {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
          {copied ? 'Đã sao chép' : 'Sao chép kết quả'}
        </button>

        {mode !== 'slug' ? (
          <button
            type="button"
            disabled={!computed.output}
            onClick={swap}
            className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-canvas px-4 py-2.5 text-sm font-semibold text-ink hover:border-accent hover:text-accent-text disabled:opacity-50 cursor-pointer"
          >
            <ArrowLeftRight className="h-4 w-4" />
            Đảo chiều
          </button>
        ) : null}

        {input ? (
          <button
            type="button"
            onClick={() => setInput('')}
            className="rounded-full px-3 py-2 text-xs font-medium text-ink-subtle hover:text-ink cursor-pointer"
          >
            Xóa trắng
          </button>
        ) : null}
      </div>
    </div>
  );
}
