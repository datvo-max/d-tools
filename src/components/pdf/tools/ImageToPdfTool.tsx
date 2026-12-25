'use client';

import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight, Images, Loader2, Trash2 } from 'lucide-react';
import { FileDropzone } from '../FileDropzone';
import { ErrorAlert } from '../ErrorAlert';
import { ResultBanner } from '../ResultBanner';
import { formatBytes } from '@/lib/pdf/common';
import {
  imagesToPdf,
  type MarginOption,
  type OrientationOption,
  type PageSizeOption,
} from '@/lib/pdf/operations';
import type { PdfOperationResult } from '@/lib/pdf/types';

interface ImageItem {
  id: string;
  file: File;
  previewUrl: string;
}

export function ImageToPdfTool() {
  const [items, setItems] = useState<ImageItem[]>([]);
  const [pageSize, setPageSize] = useState<PageSizeOption>('a4');
  const [orientation, setOrientation] = useState<OrientationOption>('auto');
  const [margin, setMargin] = useState<MarginOption>('small');
  const [fitMode, setFitMode] = useState<'contain' | 'cover'>('contain');
  const [outputName, setOutputName] = useState('d-tools-images');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PdfOperationResult | null>(null);

  useEffect(() => {
    return () => {
      for (const item of items) URL.revokeObjectURL(item.previewUrl);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  function addFiles(files: File[]) {
    setError(null);
    setResult(null);
    const imgs = files.filter((f) => f.type.startsWith('image/'));
    if (imgs.length === 0) {
      setError('Vui lòng chọn tệp hình ảnh (JPG, PNG, WebP...).');
      return;
    }
    const added = imgs.map((file) => ({
      id: `${file.name}-${crypto.randomUUID()}`,
      file,
      previewUrl: URL.createObjectURL(file),
    }));
    setItems((prev) => [...prev, ...added]);
  }

  function move(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    setItems((prev) => {
      const next = [...prev];
      const [item] = next.splice(index, 1);
      next.splice(target, 0, item);
      return next;
    });
    setResult(null);
  }

  function remove(id: string) {
    setItems((prev) => {
      const target = prev.find((i) => i.id === id);
      if (target) URL.revokeObjectURL(target.previewUrl);
      return prev.filter((i) => i.id !== id);
    });
    setResult(null);
  }

  function resetAll() {
    for (const item of items) URL.revokeObjectURL(item.previewUrl);
    setItems([]);
    setResult(null);
    setError(null);
  }

  async function handleConvert() {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await imagesToPdf(
        items.map((i) => i.file),
        { pageSize, orientation, margin, fitMode },
        outputName.trim() || 'd-tools-images'
      );
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi khi tạo PDF từ ảnh.');
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <FileDropzone
        accept="image/*"
        multiple
        compact={items.length > 0}
        onFiles={addFiles}
        title={items.length > 0 ? 'Thêm hình ảnh khác' : 'Kéo thả các hình ảnh vào đây'}
        description="Hỗ trợ JPG, PNG, WebP. Ảnh WebP sẽ tự động chuyển đổi để nhúng sắc nét vào PDF."
      />

      {items.length > 0 ? (
        <div className="space-y-5 rounded-3xl border border-line bg-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-ink">
              Hình ảnh đã chọn ({items.length})
            </h2>
            <button
              type="button"
              onClick={resetAll}
              className="text-xs font-medium text-ink-subtle hover:text-red-600 cursor-pointer"
            >
              Xóa tất cả
            </button>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
            {items.map((item, idx) => (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border border-line bg-canvas"
              >
                <div className="relative aspect-[3/4] bg-surface-muted">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={item.previewUrl}
                    alt={item.file.name}
                    className="h-full w-full object-contain p-1.5"
                  />
                  <span className="absolute top-2 left-2 rounded-full bg-ink/80 px-2 py-0.5 font-mono text-[10px] font-bold text-canvas">
                    #{idx + 1}
                  </span>
                </div>
                <div className="space-y-2 p-2.5">
                  <p className="truncate text-xs font-medium text-ink" title={item.file.name}>
                    {item.file.name}
                  </p>
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-[10px] text-ink-subtle">
                      {formatBytes(item.file.size)}
                    </span>
                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        disabled={idx === 0}
                        onClick={() => move(idx, -1)}
                        aria-label="Sang trái"
                        className="rounded-md border border-line bg-surface p-1 text-ink-muted hover:border-accent disabled:opacity-35 cursor-pointer"
                      >
                        <ChevronLeft className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        disabled={idx === items.length - 1}
                        onClick={() => move(idx, 1)}
                        aria-label="Sang phải"
                        className="rounded-md border border-line bg-surface p-1 text-ink-muted hover:border-accent disabled:opacity-35 cursor-pointer"
                      >
                        <ChevronRight className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => remove(item.id)}
                        aria-label="Xóa ảnh"
                        className="rounded-md border border-line bg-surface p-1 text-ink-muted hover:border-red-400 hover:text-red-500 cursor-pointer"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="grid gap-4 border-t border-line pt-5 sm:grid-cols-2 lg:grid-cols-4">
            <label className="space-y-1.5">
              <span className="text-xs font-medium text-ink-muted">Khổ giấy</span>
              <select
                value={pageSize}
                onChange={(e) => {
                  setPageSize(e.target.value as PageSizeOption);
                  setResult(null);
                }}
                className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-accent"
              >
                <option value="a4">A4 (210 × 297 mm)</option>
                <option value="letter">Letter</option>
                <option value="fit">Vừa khít kích thước ảnh</option>
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-medium text-ink-muted">Hướng trang</span>
              <select
                value={orientation}
                disabled={pageSize === 'fit'}
                onChange={(e) => {
                  setOrientation(e.target.value as OrientationOption);
                  setResult(null);
                }}
                className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-accent disabled:opacity-50"
              >
                <option value="auto">Tự động theo từng ảnh</option>
                <option value="portrait">Dọc (Portrait)</option>
                <option value="landscape">Ngang (Landscape)</option>
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-medium text-ink-muted">Lề trang</span>
              <select
                value={margin}
                onChange={(e) => {
                  setMargin(e.target.value as MarginOption);
                  setResult(null);
                }}
                className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-accent"
              >
                <option value="none">Không lề (0 pt)</option>
                <option value="small">Nhỏ (24 pt)</option>
                <option value="medium">Vừa (48 pt)</option>
              </select>
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-medium text-ink-muted">Căn ảnh</span>
              <select
                value={fitMode}
                disabled={pageSize === 'fit'}
                onChange={(e) => {
                  setFitMode(e.target.value as 'contain' | 'cover');
                  setResult(null);
                }}
                className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-accent disabled:opacity-50"
              >
                <option value="contain">Giữ trọn ảnh (Contain)</option>
                <option value="cover">Lấp đầy trang (Cover)</option>
              </select>
            </label>
          </div>

          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <label className="space-y-1.5 sm:max-w-xs sm:flex-1">
              <span className="text-xs font-medium text-ink-muted">Tên file đầu ra</span>
              <div className="flex items-center rounded-xl border border-line-strong bg-canvas px-3 py-2 focus-within:border-accent">
                <input
                  type="text"
                  value={outputName}
                  onChange={(e) => setOutputName(e.target.value)}
                  className="w-full bg-transparent text-sm text-ink outline-none"
                />
                <span className="font-mono text-xs text-ink-subtle">.pdf</span>
              </div>
            </label>

            <button
              type="button"
              disabled={busy}
              onClick={handleConvert}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-contrast shadow-xs transition-colors hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
            >
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Đang tạo PDF...
                </>
              ) : (
                <>
                  <Images className="h-4 w-4" />
                  Tạo PDF từ {items.length} ảnh
                </>
              )}
            </button>
          </div>
        </div>
      ) : null}

      {error ? <ErrorAlert message={error} /> : null}
      {result ? <ResultBanner result={result} onReset={resetAll} /> : null}
    </div>
  );
}
