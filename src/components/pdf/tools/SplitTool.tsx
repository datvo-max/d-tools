'use client';

import { useState } from 'react';
import { FileText, Loader2, Scissors } from 'lucide-react';
import { FileDropzone } from '../FileDropzone';
import { ErrorAlert } from '../ErrorAlert';
import { ResultBanner } from '../ResultBanner';
import { formatBytes } from '@/lib/pdf/common';
import { splitPdf, type SplitMode } from '@/lib/pdf/operations';
import { getPdfPageCountQuick } from '@/lib/pdf/render';
import type { PdfOperationResult } from '@/lib/pdf/types';
import { cn } from '@/lib/utils';

const MODES: Array<{ id: SplitMode; title: string; desc: string }> = [
  {
    id: 'range-combined',
    title: 'Trích xuất thành 1 PDF',
    desc: 'Chọn các trang cần lấy (VD: 1-3, 5) và gộp thành 1 tệp.',
  },
  {
    id: 'range-separate',
    title: 'Mỗi khoảng thành 1 PDF (.ZIP)',
    desc: 'VD: "1-2, 3-5" sẽ tạo ra 2 tệp PDF riêng biệt.',
  },
  {
    id: 'every-page',
    title: 'Tách từng trang (.ZIP)',
    desc: 'Mỗi trang trong tài liệu trở thành 1 tệp PDF độc lập.',
  },
  {
    id: 'fixed-chunk',
    title: 'Chia đều theo số trang (.ZIP)',
    desc: 'Cắt tài liệu thành nhiều phần có số trang bằng nhau.',
  },
];

export function SplitTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [mode, setMode] = useState<SplitMode>('range-combined');
  const [range, setRange] = useState('1-2');
  const [chunkSize, setChunkSize] = useState(2);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PdfOperationResult | null>(null);

  async function handleFiles(files: File[]) {
    const picked = files[0];
    if (!picked) return;
    setFile(picked);
    setResult(null);
    setError(null);
    setPageCount(null);
    try {
      const count = await getPdfPageCountQuick(picked);
      setPageCount(count);
      setRange(count > 1 ? `1-${Math.min(2, count)}` : '1');
    } catch {
      // Handled when user executes split
    }
  }

  async function handleSplit() {
    if (!file) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await splitPdf(file, {
        mode,
        range,
        chunkSize,
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi khi tách PDF.');
    } finally {
      setBusy(false);
    }
  }

  function resetAll() {
    setFile(null);
    setPageCount(null);
    setResult(null);
    setError(null);
  }

  return (
    <div className="space-y-5">
      {!file ? (
        <FileDropzone
          accept="application/pdf,.pdf"
          onFiles={handleFiles}
          title="Chọn tệp PDF cần tách"
          description="Hỗ trợ tách theo khoảng trang, tách từng trang hoặc chia đều thành nhiều tệp nhỏ."
        />
      ) : (
        <div className="rounded-3xl border border-line bg-surface p-5 sm:p-6 space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-canvas p-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-text">
                <FileText className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{file.name}</p>
                <p className="font-mono text-xs text-ink-subtle">
                  {formatBytes(file.size)}
                  {pageCount !== null ? ` · ${pageCount} trang` : ''}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={resetAll}
              className="rounded-full border border-line-strong bg-surface px-3.5 py-1.5 text-xs font-medium text-ink-muted hover:text-ink cursor-pointer"
            >
              Đổi tệp khác
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {MODES.map((m) => {
              const active = mode === m.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setMode(m.id);
                    setResult(null);
                  }}
                  className={cn(
                    'rounded-2xl border p-4 text-left transition-all cursor-pointer',
                    active
                      ? 'border-accent bg-accent-soft/70 ring-1 ring-accent/40'
                      : 'border-line bg-canvas hover:border-line-strong'
                  )}
                >
                  <p className="text-sm font-bold text-ink">{m.title}</p>
                  <p className="mt-1 text-xs leading-relaxed text-ink-muted">{m.desc}</p>
                </button>
              );
            })}
          </div>

          {mode === 'range-combined' || mode === 'range-separate' ? (
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-ink-muted">
                Khoảng trang {pageCount ? `(1–${pageCount})` : ''}
              </span>
              <input
                type="text"
                value={range}
                onChange={(e) => {
                  setRange(e.target.value);
                  setResult(null);
                }}
                placeholder="VD: 1-3, 5, 7-9"
                className="w-full max-w-md rounded-xl border border-line-strong bg-canvas px-4 py-2.5 font-mono text-sm text-ink outline-none focus:border-accent"
              />
            </label>
          ) : null}

          {mode === 'fixed-chunk' ? (
            <label className="block space-y-1.5">
              <span className="text-xs font-semibold text-ink-muted">Số trang mỗi tệp</span>
              <input
                type="number"
                min={1}
                max={pageCount ?? 999}
                value={chunkSize}
                onChange={(e) => {
                  setChunkSize(Math.max(1, Number(e.target.value) || 1));
                  setResult(null);
                }}
                className="w-36 rounded-xl border border-line-strong bg-canvas px-4 py-2.5 font-mono text-sm text-ink outline-none focus:border-accent"
              />
            </label>
          ) : null}

          <button
            type="button"
            disabled={busy}
            onClick={handleSplit}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-contrast shadow-xs transition-colors hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
          >
            {busy ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Đang tách PDF...
              </>
            ) : (
              <>
                <Scissors className="h-4 w-4" />
                Thực hiện tách PDF
              </>
            )}
          </button>
        </div>
      )}

      {error ? <ErrorAlert message={error} /> : null}
      {result ? <ResultBanner result={result} onReset={resetAll} /> : null}
    </div>
  );
}
