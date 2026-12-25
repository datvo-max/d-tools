'use client';

import { CheckCircle2, Download, RotateCcw } from 'lucide-react';
import { downloadBlob, formatBytes } from '@/lib/pdf/common';
import type { PdfOperationResult } from '@/lib/pdf/types';

interface ResultBannerProps {
  result: PdfOperationResult;
  onReset?: () => void;
}

export function ResultBanner({ result, onReset }: ResultBannerProps) {
  const diff = result.outputSize - result.originalSize;
  const pct =
    result.originalSize > 0
      ? Math.round((Math.abs(diff) / result.originalSize) * 100)
      : 0;

  return (
    <div className="rounded-3xl border border-accent/40 bg-accent-soft/70 p-5 sm:p-6">
      <div className="flex flex-col justify-between gap-5 sm:flex-row sm:items-center">
        <div className="flex items-start gap-3.5">
          <span className="mt-0.5 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-contrast">
            <CheckCircle2 className="h-5 w-5" />
          </span>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-ink">Xử lý hoàn tất!</h3>
            <p className="break-all font-mono text-xs text-ink-muted">{result.filename}</p>
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1 pt-1 text-xs text-ink-muted">
              <span>
                Gốc: <strong className="font-mono text-ink">{formatBytes(result.originalSize)}</strong>
              </span>
              <span>
                Kết quả:{' '}
                <strong className="font-mono text-accent-text">
                  {formatBytes(result.outputSize)}
                </strong>
                {result.originalSize > 0 && pct > 0 ? (
                  <span className="ml-1 font-mono text-[11px] opacity-80">
                    ({diff < 0 ? `-${pct}%` : `+${pct}%`})
                  </span>
                ) : null}
              </span>
              {typeof result.pageCount === 'number' ? (
                <span>
                  Trang: <strong className="font-mono text-ink">{result.pageCount}</strong>
                </span>
              ) : null}
              {typeof result.fileCount === 'number' && result.fileCount > 1 ? (
                <span>
                  Số tệp: <strong className="font-mono text-ink">{result.fileCount}</strong>
                </span>
              ) : null}
            </div>
            {result.note ? <p className="pt-1 text-xs text-ink-subtle">{result.note}</p> : null}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 sm:shrink-0">
          <button
            type="button"
            onClick={() => downloadBlob(result.blob, result.filename)}
            className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-contrast shadow-xs transition-colors hover:bg-accent-hover cursor-pointer"
          >
            <Download className="h-4 w-4" />
            Tải về
          </button>
          {onReset ? (
            <button
              type="button"
              onClick={onReset}
              className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface px-4 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-surface-muted cursor-pointer"
            >
              <RotateCcw className="h-4 w-4" />
              Làm tệp khác
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
}
