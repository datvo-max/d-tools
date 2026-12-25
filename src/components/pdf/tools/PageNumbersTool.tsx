'use client';

import { useState } from 'react';
import { FileText, Hash, Loader2 } from 'lucide-react';
import { FileDropzone } from '../FileDropzone';
import { ErrorAlert } from '../ErrorAlert';
import { ResultBanner } from '../ResultBanner';
import { formatBytes } from '@/lib/pdf/common';
import {
  addPageNumbers,
  formatPageNumberLabel,
  type PageNumberFormat,
  type PageNumberPosition,
} from '@/lib/pdf/operations';
import { openPdfWithPdfJs, renderPageToDataUrl } from '@/lib/pdf/render';
import type { PdfOperationResult } from '@/lib/pdf/types';
import { cn } from '@/lib/utils';

const POSITIONS: Array<{ id: PageNumberPosition; label: string }> = [
  { id: 'top-left', label: 'Trên trái' },
  { id: 'top-center', label: 'Trên giữa' },
  { id: 'top-right', label: 'Trên phải' },
  { id: 'bottom-left', label: 'Dưới trái' },
  { id: 'bottom-center', label: 'Dưới giữa' },
  { id: 'bottom-right', label: 'Dưới phải' },
];

export function PageNumbersTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number>(0);
  const [previewBg, setPreviewBg] = useState<string>('');
  const [position, setPosition] = useState<PageNumberPosition>('bottom-center');
  const [format, setFormat] = useState<PageNumberFormat>('trang-of-total');
  const [startNumber, setStartNumber] = useState(1);
  const [fontSize, setFontSize] = useState(11);
  const [color, setColor] = useState('#334155');
  const [margin, setMargin] = useState(24);
  const [skipFirstPage, setSkipFirstPage] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PdfOperationResult | null>(null);

  async function handleFiles(files: File[]) {
    const picked = files[0];
    if (!picked) return;
    setFile(picked);
    setResult(null);
    setError(null);
    setPreviewBg('');
    setPageCount(0);
    try {
      const bytes = new Uint8Array(await picked.arrayBuffer());
      const opened = await openPdfWithPdfJs(bytes);
      try {
        setPageCount(opened.doc.numPages);
        const rendered = await renderPageToDataUrl(opened.doc, 1, {
          maxWidth: 460,
          format: 'image/jpeg',
          quality: 0.8,
        });
        setPreviewBg(rendered.dataUrl);
      } finally {
        await opened.destroy();
      }
    } catch {
      // Handled when submitting
    }
  }

  async function handleApply() {
    if (!file) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await addPageNumbers(file, {
        position,
        format,
        startNumber,
        fontSize,
        color,
        margin,
        skipFirstPage,
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi khi đánh số trang.');
    } finally {
      setBusy(false);
    }
  }

  function resetAll() {
    setFile(null);
    setPageCount(0);
    setPreviewBg('');
    setResult(null);
    setError(null);
  }

  const previewSample = formatPageNumberLabel(
    format,
    startNumber,
    Math.max(startNumber, (pageCount || 10) - (skipFirstPage ? 1 : 0) + startNumber - 1)
  );

  return (
    <div className="space-y-5">
      {!file ? (
        <FileDropzone
          accept="application/pdf,.pdf"
          onFiles={handleFiles}
          title="Chọn tệp PDF cần đánh số trang"
          description="Tùy chỉnh 6 vị trí, định dạng tiếng Việt, số bắt đầu và tùy chọn bỏ qua trang bìa."
        />
      ) : (
        <div className="grid gap-6 rounded-3xl border border-line bg-surface p-5 sm:p-6 lg:grid-cols-12">
          <div className="space-y-5 lg:col-span-7">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-canvas p-3.5">
              <div className="flex min-w-0 items-center gap-3">
                <FileText className="h-5 w-5 shrink-0 text-accent" />
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-ink">{file.name}</p>
                  <p className="font-mono text-xs text-ink-subtle">
                    {formatBytes(file.size)}
                    {pageCount > 0 ? ` · ${pageCount} trang` : ''}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={resetAll}
                className="rounded-full border border-line-strong bg-surface px-3 py-1 text-xs font-medium text-ink-muted hover:text-ink cursor-pointer"
              >
                Đổi tệp
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-semibold text-ink-muted">Vị trí số trang</p>
              <div className="grid grid-cols-3 gap-2">
                {POSITIONS.map((pos) => {
                  const active = position === pos.id;
                  return (
                    <button
                      key={pos.id}
                      type="button"
                      onClick={() => {
                        setPosition(pos.id);
                        setResult(null);
                      }}
                      className={cn(
                        'rounded-xl border px-3 py-2 text-xs font-semibold transition-colors cursor-pointer',
                        active
                          ? 'border-accent bg-accent text-accent-contrast'
                          : 'border-line bg-canvas text-ink-muted hover:border-accent/60 hover:text-ink'
                      )}
                    >
                      {pos.label}
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5">
                <span className="text-xs font-medium text-ink-muted">Định dạng hiển thị</span>
                <select
                  value={format}
                  onChange={(e) => setFormat(e.target.value as PageNumberFormat)}
                  className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-accent"
                >
                  <option value="number">Chỉ số (1, 2, 3...)</option>
                  <option value="number-of-total">1 / 10</option>
                  <option value="trang-number">Trang 1</option>
                  <option value="trang-of-total">Trang 1 / 10</option>
                </select>
              </label>

              <label className="space-y-1.5">
                <span className="text-xs font-medium text-ink-muted">Bắt đầu từ số</span>
                <input
                  type="number"
                  min={1}
                  value={startNumber}
                  onChange={(e) => setStartNumber(Math.max(1, Number(e.target.value) || 1))}
                  className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-2 font-mono text-sm text-ink outline-none focus:border-accent"
                />
              </label>

              <label className="space-y-1.5">
                <span className="text-xs font-medium text-ink-muted">
                  Cỡ chữ ({fontSize} pt)
                </span>
                <input
                  type="range"
                  min={8}
                  max={24}
                  value={fontSize}
                  onChange={(e) => setFontSize(Number(e.target.value))}
                  className="w-full accent-[#65a30d]"
                />
              </label>

              <label className="space-y-1.5">
                <span className="text-xs font-medium text-ink-muted">
                  Cách mép ({margin} pt)
                </span>
                <input
                  type="range"
                  min={10}
                  max={64}
                  value={margin}
                  onChange={(e) => setMargin(Number(e.target.value))}
                  className="w-full accent-[#65a30d]"
                />
              </label>

              <label className="space-y-1.5">
                <span className="text-xs font-medium text-ink-muted">Màu chữ</span>
                <div className="flex items-center gap-2">
                  <input
                    type="color"
                    value={color}
                    onChange={(e) => setColor(e.target.value)}
                    className="h-9 w-12 cursor-pointer rounded-lg border border-line-strong bg-canvas p-0.5"
                  />
                  <span className="font-mono text-xs text-ink-muted">{color}</span>
                </div>
              </label>

              <label className="flex cursor-pointer items-center gap-2.5 self-end rounded-xl border border-line bg-canvas px-3 py-2.5 text-sm text-ink-muted">
                <input
                  type="checkbox"
                  checked={skipFirstPage}
                  onChange={(e) => setSkipFirstPage(e.target.checked)}
                  className="h-4 w-4 rounded accent-[#65a30d]"
                />
                Bỏ qua trang đầu (trang bìa)
              </label>
            </div>

            <button
              type="button"
              disabled={busy}
              onClick={handleApply}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-contrast shadow-xs transition-colors hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
            >
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Đang đánh số trang...
                </>
              ) : (
                <>
                  <Hash className="h-4 w-4" />
                  Thêm số trang
                </>
              )}
            </button>
          </div>

          <div className="lg:col-span-5">
            <p className="mb-2 text-xs font-semibold text-ink-muted">
              Xem trước vị trí ({skipFirstPage ? 'bắt đầu từ trang 2' : 'trên trang 1'})
            </p>
            <div className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-2xl border border-line-strong bg-white shadow-inner">
              {previewBg ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewBg}
                  alt="Xem trước trang mẫu"
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="text-xs text-neutral-400">Đang tải trang mẫu...</div>
              )}

              <span
                style={{
                  color,
                  fontSize: `${Math.max(9, fontSize * 0.85)}px`,
                }}
                className={cn(
                  'pointer-events-none absolute rounded bg-white/80 px-1.5 py-0.5 font-medium shadow-xs',
                  position.startsWith('top') ? 'top-4' : 'bottom-4',
                  position.endsWith('left')
                    ? 'left-4'
                    : position.endsWith('right')
                      ? 'right-4'
                      : 'left-1/2 -translate-x-1/2'
                )}
              >
                {previewSample}
              </span>
            </div>
          </div>
        </div>
      )}

      {error ? <ErrorAlert message={error} /> : null}
      {result ? <ResultBanner result={result} onReset={resetAll} /> : null}
    </div>
  );
}
