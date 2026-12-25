'use client';

import { useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Loader2,
  RotateCcw,
  RotateCw,
  Trash2,
  Undo2,
} from 'lucide-react';
import { FileDropzone } from '../FileDropzone';
import { ErrorAlert } from '../ErrorAlert';
import { ResultBanner } from '../ResultBanner';
import { formatBytes } from '@/lib/pdf/common';
import { organizePdf } from '@/lib/pdf/operations';
import { openPdfWithPdfJs, renderPageToDataUrl } from '@/lib/pdf/render';
import type { PdfOperationResult } from '@/lib/pdf/types';
import { cn } from '@/lib/utils';

interface PageCardState {
  id: string;
  originalIndex: number;
  thumbUrl: string;
  rotationDelta: number;
  deleted: boolean;
}

export function OrganizeTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pages, setPages] = useState<PageCardState[]>([]);
  const [loadingThumbs, setLoadingThumbs] = useState(false);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PdfOperationResult | null>(null);

  async function handleFiles(files: File[]) {
    const picked = files[0];
    if (!picked) return;
    setFile(picked);
    setPages([]);
    setResult(null);
    setError(null);
    setLoadingThumbs(true);

    try {
      const bytes = new Uint8Array(await picked.arrayBuffer());
      const opened = await openPdfWithPdfJs(bytes);
      try {
        const doc = opened.doc;
        const loaded: PageCardState[] = [];

        for (let i = 1; i <= doc.numPages; i++) {
          const rendered = await renderPageToDataUrl(doc, i, {
            maxWidth: 260,
            format: 'image/jpeg',
            quality: 0.78,
          });
          loaded.push({
            id: `page-${i}-${crypto.randomUUID()}`,
            originalIndex: i - 1,
            thumbUrl: rendered.dataUrl,
            rotationDelta: 0,
            deleted: false,
          });
        }

        setPages(loaded);
      } finally {
        await opened.destroy();
      }
    } catch (err) {
      const msg = err instanceof Error ? err.message.toLowerCase() : '';
      setError(
        msg.includes('password')
          ? 'Tệp đang được đặt mật khẩu. Hãy gỡ mật khẩu trước khi sắp xếp trang.'
          : 'Không thể đọc tệp PDF này. Vui lòng thử tệp khác.'
      );
      setFile(null);
    } finally {
      setLoadingThumbs(false);
    }
  }

  function movePage(from: number, to: number) {
    if (to < 0 || to >= pages.length || from === to) return;
    setPages((prev) => {
      const next = [...prev];
      const [moved] = next.splice(from, 1);
      next.splice(to, 0, moved);
      return next;
    });
    setResult(null);
  }

  function rotatePage(id: string, delta: number) {
    setPages((prev) =>
      prev.map((p) =>
        p.id === id ? { ...p, rotationDelta: (p.rotationDelta + delta + 360) % 360 } : p
      )
    );
    setResult(null);
  }

  function rotateAll(delta: number) {
    setPages((prev) =>
      prev.map((p) =>
        p.deleted ? p : { ...p, rotationDelta: (p.rotationDelta + delta + 360) % 360 }
      )
    );
    setResult(null);
  }

  function toggleDelete(id: string) {
    setPages((prev) => prev.map((p) => (p.id === id ? { ...p, deleted: !p.deleted } : p)));
    setResult(null);
  }

  async function handleSave() {
    if (!file) return;
    const kept = pages.filter((p) => !p.deleted);
    if (kept.length === 0) {
      setError('Cần giữ lại ít nhất 1 trang để xuất PDF.');
      return;
    }

    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await organizePdf(
        file,
        kept.map((p) => ({
          originalIndex: p.originalIndex,
          rotationDelta: p.rotationDelta,
        }))
      );
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi khi lưu PDF mới.');
    } finally {
      setBusy(false);
    }
  }

  function resetAll() {
    setFile(null);
    setPages([]);
    setResult(null);
    setError(null);
  }

  const keptCount = pages.filter((p) => !p.deleted).length;

  return (
    <div className="space-y-5">
      {!file ? (
        <FileDropzone
          accept="application/pdf,.pdf"
          onFiles={handleFiles}
          title="Chọn tệp PDF để sắp xếp, xoay hoặc xóa trang"
          description="Kéo thả trực tiếp các trang để đổi thứ tự, xoay 90° trái/phải hoặc đánh dấu xóa."
        />
      ) : (
        <div className="space-y-5 rounded-3xl border border-line bg-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-canvas p-4">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-ink">{file.name}</p>
              <p className="font-mono text-xs text-ink-subtle">
                {formatBytes(file.size)} · Giữ lại {keptCount}/{pages.length} trang
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => rotateAll(-90)}
                className="inline-flex items-center gap-1 rounded-full border border-line-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink-muted hover:border-accent hover:text-accent-text cursor-pointer"
              >
                <RotateCcw className="h-3.5 w-3.5" />
                Xoay trái tất cả
              </button>
              <button
                type="button"
                onClick={() => rotateAll(90)}
                className="inline-flex items-center gap-1 rounded-full border border-line-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink-muted hover:border-accent hover:text-accent-text cursor-pointer"
              >
                <RotateCw className="h-3.5 w-3.5" />
                Xoay phải tất cả
              </button>
              <button
                type="button"
                onClick={resetAll}
                className="rounded-full border border-line-strong bg-surface px-3 py-1.5 text-xs font-medium text-ink-muted hover:text-ink cursor-pointer"
              >
                Đổi tệp
              </button>
            </div>
          </div>

          {loadingThumbs ? (
            <div className="flex items-center justify-center gap-2 py-16 text-sm text-ink-muted">
              <Loader2 className="h-5 w-5 animate-spin text-accent" />
              Đang tạo ảnh xem trước các trang...
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
              {pages.map((page, idx) => (
                <div
                  key={page.id}
                  draggable
                  onDragStart={() => setDragIndex(idx)}
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={() => {
                    if (dragIndex !== null && dragIndex !== idx) {
                      movePage(dragIndex, idx);
                    }
                    setDragIndex(null);
                  }}
                  onDragEnd={() => setDragIndex(null)}
                  className={cn(
                    'flex flex-col overflow-hidden rounded-2xl border bg-canvas transition-all',
                    page.deleted
                      ? 'border-red-400/50 opacity-50'
                      : dragIndex === idx
                        ? 'border-accent ring-2 ring-accent/40 scale-[0.98]'
                        : 'border-line hover:border-accent/60'
                  )}
                >
                  <div className="relative flex aspect-[3/4] cursor-grab items-center justify-center overflow-hidden bg-surface-muted p-2 active:cursor-grabbing">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={page.thumbUrl}
                      alt={`Trang gốc ${page.originalIndex + 1}`}
                      style={{ transform: `rotate(${page.rotationDelta}deg)` }}
                      className="max-h-full max-w-full rounded-sm object-contain shadow-xs transition-transform duration-200"
                    />
                    <span className="absolute top-2 left-2 rounded-full bg-ink/80 px-2 py-0.5 font-mono text-[10px] font-bold text-canvas">
                      #{idx + 1}
                    </span>
                    {page.originalIndex + 1 !== idx + 1 ? (
                      <span className="absolute top-2 right-2 rounded-full bg-accent-soft px-1.5 py-0.5 font-mono text-[10px] font-semibold text-accent-text">
                        gốc {page.originalIndex + 1}
                      </span>
                    ) : null}
                    {page.deleted ? (
                      <span className="absolute inset-x-2 bottom-2 rounded-lg bg-red-600/90 py-1 text-center text-[10px] font-bold text-white">
                        Sẽ xóa
                      </span>
                    ) : null}
                  </div>

                  <div className="flex items-center justify-between gap-1 border-t border-line p-2">
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => movePage(idx, idx - 1)}
                        aria-label="Chuyển sang trái"
                        className="rounded-md p-1 text-ink-muted hover:bg-surface hover:text-ink disabled:opacity-30 cursor-pointer"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === pages.length - 1}
                        onClick={() => movePage(idx, idx + 1)}
                        aria-label="Chuyển sang phải"
                        className="rounded-md p-1 text-ink-muted hover:bg-surface hover:text-ink disabled:opacity-30 cursor-pointer"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                    <div className="flex items-center gap-0.5">
                      <button
                        type="button"
                        onClick={() => rotatePage(page.id, 90)}
                        aria-label="Xoay 90 độ"
                        className="rounded-md p-1 text-ink-muted hover:bg-accent-soft hover:text-accent-text cursor-pointer"
                      >
                        <RotateCw className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => toggleDelete(page.id)}
                        aria-label={page.deleted ? 'Khôi phục trang' : 'Xóa trang'}
                        className={cn(
                          'rounded-md p-1 cursor-pointer',
                          page.deleted
                            ? 'text-accent-text hover:bg-accent-soft'
                            : 'text-ink-muted hover:bg-red-500/10 hover:text-red-500'
                        )}
                      >
                        {page.deleted ? (
                          <Undo2 className="h-3.5 w-3.5" />
                        ) : (
                          <Trash2 className="h-3.5 w-3.5" />
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 border-t border-line pt-4">
            <p className="text-xs text-ink-subtle">
              Mẹo: Kéo thả thẻ trang trực tiếp hoặc dùng nút mũi tên trái/phải.
            </p>
            <button
              type="button"
              disabled={busy || loadingThumbs || keptCount === 0}
              onClick={handleSave}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-contrast shadow-xs transition-colors hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
            >
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Đang lưu PDF...
                </>
              ) : (
                <>
                  <LayoutGrid className="h-4 w-4" />
                  Xuất PDF ({keptCount} trang)
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {error ? <ErrorAlert message={error} /> : null}
      {result ? <ResultBanner result={result} onReset={resetAll} /> : null}
    </div>
  );
}
