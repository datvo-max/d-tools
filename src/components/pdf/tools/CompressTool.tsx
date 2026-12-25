'use client';

import { useState } from 'react';
import { FileText, Loader2, Minimize2 } from 'lucide-react';
import { FileDropzone } from '../FileDropzone';
import { ErrorAlert } from '../ErrorAlert';
import { ResultBanner } from '../ResultBanner';
import { formatBytes } from '@/lib/pdf/common';
import { compressPdf, type CompressLevel } from '@/lib/pdf/operations';
import type { PdfOperationResult } from '@/lib/pdf/types';
import { cn } from '@/lib/utils';

const LEVELS: Array<{ id: CompressLevel; title: string; badge: string; desc: string }> = [
  {
    id: 'lossless',
    title: 'Tối ưu cấu trúc (Không giảm nét)',
    badge: 'Giữ nguyên chữ',
    desc: 'Lưu lại PDF với object streams gọn gàng, giữ nguyên 100% văn bản chọn được và đồ họa vector.',
  },
  {
    id: 'balanced',
    title: 'Nén cân bằng (Khuyên dùng)',
    badge: 'Giảm vừa–nhiều',
    desc: 'Chuyển các trang thành ảnh JPG tối ưu (tỉ lệ 1.45×, chất lượng 72%) — chữ vẫn đọc rõ mà file nhẹ hơn hẳn.',
  },
  {
    id: 'strong',
    title: 'Nén mạnh (Ưu tiên dung lượng nhỏ)',
    badge: 'Nhỏ nhất',
    desc: 'Phù hợp gửi email/Zalo khi file gốc quá nặng (tỉ lệ 1.05×, JPG 52%). Lưu ý chữ sẽ trở thành ảnh.',
  },
];

export function CompressTool() {
  const [file, setFile] = useState<File | null>(null);
  const [level, setLevel] = useState<CompressLevel>('balanced');
  const [busy, setBusy] = useState(false);
  const [progress, setProgress] = useState<{ current: number; total: number } | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PdfOperationResult | null>(null);

  async function handleCompress() {
    if (!file) return;
    setBusy(true);
    setError(null);
    setResult(null);
    setProgress(null);
    try {
      const res = await compressPdf(file, level, (current, total) =>
        setProgress({ current, total })
      );
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi khi nén PDF.');
    } finally {
      setBusy(false);
      setProgress(null);
    }
  }

  function resetAll() {
    setFile(null);
    setResult(null);
    setError(null);
  }

  return (
    <div className="space-y-5">
      {!file ? (
        <FileDropzone
          accept="application/pdf,.pdf"
          onFiles={(files) => {
            setFile(files[0]);
            setResult(null);
            setError(null);
          }}
          title="Chọn tệp PDF cần nén giảm dung lượng"
          description="Chọn mức tối ưu cấu trúc (giữ nguyên vector) hoặc nén ảnh cân bằng / nén mạnh."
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
                  Dung lượng gốc: {formatBytes(file.size)}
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

          <div className="grid gap-3">
            {LEVELS.map((opt) => {
              const active = level === opt.id;
              return (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => {
                    setLevel(opt.id);
                    setResult(null);
                  }}
                  className={cn(
                    'flex flex-col items-start gap-1.5 rounded-2xl border p-4 text-left transition-all cursor-pointer',
                    active
                      ? 'border-accent bg-accent-soft/70 ring-1 ring-accent/40'
                      : 'border-line bg-canvas hover:border-line-strong'
                  )}
                >
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-bold text-ink">{opt.title}</span>
                    <span className="rounded-full bg-surface px-2.5 py-0.5 text-[11px] font-semibold text-accent-text ring-1 ring-line">
                      {opt.badge}
                    </span>
                  </div>
                  <p className="text-xs leading-relaxed text-ink-muted">{opt.desc}</p>
                </button>
              );
            })}
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleCompress}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-contrast shadow-xs transition-colors hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
          >
            {busy ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                {progress
                  ? `Đang nén trang ${progress.current}/${progress.total}...`
                  : 'Đang tối ưu PDF...'}
              </>
            ) : (
              <>
                <Minimize2 className="h-4 w-4" />
                Bắt đầu nén PDF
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
