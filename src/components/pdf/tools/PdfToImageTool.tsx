'use client';

import { useEffect, useState } from 'react';
import { Archive, Download, FileImage, FileText, Loader2 } from 'lucide-react';
import { FileDropzone } from '../FileDropzone';
import { ErrorAlert } from '../ErrorAlert';
import { downloadBlob, formatBytes } from '@/lib/pdf/common';
import { convertPdfToImages, type ExportedImageItem } from '@/lib/pdf/operations';
import { getPdfPageCountQuick } from '@/lib/pdf/render';

export function PdfToImageTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [format, setFormat] = useState<'png' | 'jpg'>('png');
  const [scale, setScale] = useState(2);
  const [quality, setQuality] = useState(0.9);
  const [range, setRange] = useState('');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [exported, setExported] = useState<{
    items: ExportedImageItem[];
    zipBlob: Blob;
    zipFilename: string;
  } | null>(null);

  useEffect(() => {
    return () => {
      if (exported) {
        for (const item of exported.items) URL.revokeObjectURL(item.previewUrl);
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function clearExported() {
    if (exported) {
      for (const item of exported.items) URL.revokeObjectURL(item.previewUrl);
    }
    setExported(null);
  }

  async function handleFiles(files: File[]) {
    const picked = files[0];
    if (!picked) return;
    clearExported();
    setFile(picked);
    setError(null);
    setPageCount(null);
    setRange('');
    try {
      const count = await getPdfPageCountQuick(picked);
      setPageCount(count);
    } catch {
      // Errors handled on convert
    }
  }

  async function handleConvert() {
    if (!file) return;
    clearExported();
    setBusy(true);
    setError(null);
    setProgress(null);
    try {
      const res = await convertPdfToImages(
        file,
        { format, scale, quality, range },
        (current, total) => setProgress({ current, total })
      );
      setExported(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi khi chuyển PDF sang ảnh.');
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  function resetAll() {
    clearExported();
    setFile(null);
    setPageCount(null);
    setError(null);
    setRange('');
  }

  return (
    <div className="space-y-5">
      {!file ? (
        <FileDropzone
          accept="application/pdf,.pdf"
          onFiles={handleFiles}
          title="Chọn tệp PDF cần xuất thành ảnh"
          description="Xuất từng trang hoặc khoảng trang tùy chọn sang PNG sắc nét hoặc JPG nhẹ gọn."
        />
      ) : (
        <div className="space-y-5 rounded-3xl border border-line bg-surface p-5 sm:p-6">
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

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <label className="space-y-1.5">
              <span className="text-xs font-medium text-ink-muted">Định dạng ảnh</span>
              <select
                value={format}
                onChange={(e) => setFormat(e.target.value as 'png' | 'jpg')}
                className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-accent"
              >
                <option value="png">PNG (sắc nét, giữ chữ rõ)</option>
                <option value="jpg">JPG (dung lượng nhỏ hơn)</option>
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-medium text-ink-muted">Độ phân giải</span>
              <select
                value={scale}
                onChange={(e) => setScale(Number(e.target.value))}
                className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-accent"
              >
                <option value={1}>Tiêu chuẩn (1×)</option>
                <option value={1.5}>Khá nét (1.5×)</option>
                <option value={2}>Rõ nét (2× · Khuyên dùng)</option>
                <option value={3}>Siêu nét (3×)</option>
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-medium text-ink-muted">
                Chất lượng JPG ({Math.round(quality * 100)}%)
              </span>
              <input
                type="range"
                min={0.5}
                max={1}
                step={0.05}
                disabled={format === 'png'}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="mt-2 w-full accent-[#65a30d] disabled:opacity-40"
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-medium text-ink-muted">
                Khoảng trang (để trống = tất cả)
              </span>
              <input
                type="text"
                value={range}
                onChange={(e) => setRange(e.target.value)}
                placeholder={pageCount ? `VD: 1-${Math.min(3, pageCount)}` : 'VD: 1-3, 5'}
                className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-2 font-mono text-sm text-ink outline-none focus:border-accent"
              />
            </label>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleConvert}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-contrast shadow-xs transition-colors hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
          >
            {busy ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {progress
                  ? `Đang xuất trang ${progress.current}/${progress.total}...`
                  : 'Đang chuẩn bị...'}
              </>
            ) : (
              <>
                <FileImage className="h-4 w-4" />
                Chuyển PDF sang ảnh
              </>
            )}
          </button>
        </div>
      )}

      {error ? <ErrorAlert message={error} /> : null}

      {exported ? (
        <div className="space-y-5 rounded-3xl border border-accent/40 bg-accent-soft/50 p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <h3 className="text-base font-bold text-ink">
                Đã xuất {exported.items.length} ảnh thành công
              </h3>
              <p className="font-mono text-xs text-ink-muted">
                Tổng dung lượng ZIP: {formatBytes(exported.zipBlob.size)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => downloadBlob(exported.zipBlob, exported.zipFilename)}
              className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-contrast hover:bg-accent-hover cursor-pointer"
            >
              <Archive className="h-4 w-4" />
              Tải tất cả (.ZIP)
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {exported.items.map((item) => (
              <div
                key={item.filename}
                className="overflow-hidden rounded-2xl border border-line bg-surface"
              >
                <div className="aspect-[3/4] bg-surface-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.previewUrl}
                    alt={`Trang ${item.pageNumber}`}
                    className="h-full w-full object-contain p-1.5"
                  />
                </div>
                <div className="flex items-center justify-between gap-2 p-2.5">
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-ink">Trang {item.pageNumber}</p>
                    <p className="font-mono text-[10px] text-ink-subtle">
                      {item.width}×{item.height} · {formatBytes(item.blob.size)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => downloadBlob(item.blob, item.filename)}
                    aria-label={`Tải trang ${item.pageNumber}`}
                    className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-canvas text-ink-muted hover:border-accent hover:text-accent-text cursor-pointer"
                  >
                    <Download className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}
    </div>
  );
}
