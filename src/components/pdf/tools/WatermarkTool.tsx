'use client';

import { useEffect, useState } from 'react';
import { FileText, Loader2, Stamp } from 'lucide-react';
import { FileDropzone } from '../FileDropzone';
import { ErrorAlert } from '../ErrorAlert';
import { ResultBanner } from '../ResultBanner';
import { formatBytes } from '@/lib/pdf/common';
import { applyWatermark, type WatermarkPosition } from '@/lib/pdf/operations';
import { openPdfWithPdfJs, renderPageToDataUrl } from '@/lib/pdf/render';
import type { PdfOperationResult } from '@/lib/pdf/types';
import { cn } from '@/lib/utils';

export function WatermarkTool() {
  const [file, setFile] = useState<File | null>(null);
  const [pageCount, setPageCount] = useState<number | null>(null);
  const [previewBg, setPreviewBg] = useState<string>('');
  const [kind, setKind] = useState<'text' | 'image'>('text');
  const [text, setText] = useState('D-Tools · Bản sao');
  const [fontSize, setFontSize] = useState(40);
  const [color, setColor] = useState('#4d7c0f');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreviewUrl, setImagePreviewUrl] = useState<string>('');
  const [imageScale, setImageScale] = useState(0.32);
  const [opacity, setOpacity] = useState(0.28);
  const [rotation, setRotation] = useState(-35);
  const [position, setPosition] = useState<WatermarkPosition>('center');
  const [range, setRange] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PdfOperationResult | null>(null);

  useEffect(() => {
    return () => {
      if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    };
  }, [imagePreviewUrl]);

  async function handleFiles(files: File[]) {
    const picked = files[0];
    if (!picked) return;
    setFile(picked);
    setResult(null);
    setError(null);
    setPreviewBg('');
    setPageCount(null);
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
      // Errors handled on apply
    }
  }

  function handleLogoPick(files: File[]) {
    const picked = files[0];
    if (!picked) return;
    if (imagePreviewUrl) URL.revokeObjectURL(imagePreviewUrl);
    setImageFile(picked);
    setImagePreviewUrl(URL.createObjectURL(picked));
    setResult(null);
  }

  async function handleApply() {
    if (!file) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await applyWatermark(file, {
        kind,
        text,
        fontSize,
        color,
        imageFile,
        imageScale,
        opacity,
        rotation,
        position,
        range,
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi khi đóng dấu watermark.');
    } finally {
      setBusy(false);
    }
  }

  function resetAll() {
    setFile(null);
    setPreviewBg('');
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
          title="Chọn tệp PDF cần đóng dấu Watermark"
          description="Hỗ trợ đầy đủ chữ tiếng Việt có dấu hoặc logo PNG/JPG với xem trước trực tiếp."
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
                    {pageCount ? ` · ${pageCount} trang` : ''}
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

            <div className="inline-flex rounded-full border border-line bg-canvas p-1">
              {(['text', 'image'] as const).map((k) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => {
                    setKind(k);
                    setResult(null);
                  }}
                  className={cn(
                    'rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                    kind === k
                      ? 'bg-accent text-accent-contrast'
                      : 'text-ink-muted hover:text-ink'
                  )}
                >
                  {k === 'text' ? 'Watermark chữ' : 'Watermark logo/ảnh'}
                </button>
              ))}
            </div>

            {kind === 'text' ? (
              <div className="space-y-4">
                <label className="block space-y-1.5">
                  <span className="text-xs font-semibold text-ink-muted">Nội dung chữ (hỗ trợ tiếng Việt)</span>
                  <input
                    type="text"
                    value={text}
                    onChange={(e) => {
                      setText(e.target.value);
                      setResult(null);
                    }}
                    placeholder="VD: BẢN NHÁP · KHÔNG SAO CHÉP"
                    className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-2.5 text-sm text-ink outline-none focus:border-accent"
                  />
                </label>

                <div className="grid gap-4 sm:grid-cols-2">
                  <label className="space-y-1.5">
                    <span className="text-xs font-medium text-ink-muted">
                      Cỡ chữ ({fontSize} pt)
                    </span>
                    <input
                      type="range"
                      min={14}
                      max={96}
                      value={fontSize}
                      onChange={(e) => setFontSize(Number(e.target.value))}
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
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <FileDropzone
                  compact
                  accept="image/png,image/jpeg,image/webp"
                  onFiles={handleLogoPick}
                  title={imageFile ? imageFile.name : 'Chọn ảnh logo PNG / JPG / WebP'}
                  description="Nên dùng PNG nền trong suốt để watermark đẹp mắt."
                />
                <label className="block space-y-1.5">
                  <span className="text-xs font-medium text-ink-muted">
                    Kích thước logo ({Math.round(imageScale * 100)}% chiều rộng trang)
                  </span>
                  <input
                    type="range"
                    min={0.1}
                    max={0.8}
                    step={0.02}
                    value={imageScale}
                    onChange={(e) => setImageScale(Number(e.target.value))}
                    className="w-full accent-[#65a30d]"
                  />
                </label>
              </div>
            )}

            <div className="grid gap-4 sm:grid-cols-2">
              <label className="space-y-1.5">
                <span className="text-xs font-medium text-ink-muted">
                  Độ mờ ({Math.round(opacity * 100)}%)
                </span>
                <input
                  type="range"
                  min={0.05}
                  max={1}
                  step={0.01}
                  value={opacity}
                  onChange={(e) => setOpacity(Number(e.target.value))}
                  className="w-full accent-[#65a30d]"
                />
              </label>

              <label className="space-y-1.5">
                <span className="text-xs font-medium text-ink-muted">
                  Góc xoay ({rotation}°)
                </span>
                <input
                  type="range"
                  min={-90}
                  max={90}
                  step={1}
                  value={rotation}
                  onChange={(e) => setRotation(Number(e.target.value))}
                  className="w-full accent-[#65a30d]"
                />
              </label>

              <label className="space-y-1.5">
                <span className="text-xs font-medium text-ink-muted">Vị trí đặt dấu</span>
                <select
                  value={position}
                  onChange={(e) => setPosition(e.target.value as WatermarkPosition)}
                  className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-accent"
                >
                  <option value="center">Chính giữa trang</option>
                  <option value="tile">Lặp lưới toàn trang</option>
                  <option value="top">Phía trên trang</option>
                  <option value="bottom">Phía dưới trang</option>
                </select>
              </label>

              <label className="space-y-1.5">
                <span className="text-xs font-medium text-ink-muted">
                  Áp dụng trang (trống = tất cả)
                </span>
                <input
                  type="text"
                  value={range}
                  onChange={(e) => setRange(e.target.value)}
                  placeholder="VD: 1-3, 5"
                  className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-2 font-mono text-sm text-ink outline-none focus:border-accent"
                />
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
                  Đang đóng dấu...
                </>
              ) : (
                <>
                  <Stamp className="h-4 w-4" />
                  Áp dụng Watermark
                </>
              )}
            </button>
          </div>

          <div className="lg:col-span-5">
            <p className="mb-2 text-xs font-semibold text-ink-muted">
              Xem trước tương đối trên trang 1
            </p>
            <div className="relative flex aspect-[3/4] w-full items-center justify-center overflow-hidden rounded-2xl border border-line-strong bg-white shadow-inner">
              {previewBg ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={previewBg}
                  alt="Xem trước trang 1"
                  className="h-full w-full object-contain"
                />
              ) : (
                <div className="text-xs text-neutral-400">Đang tải trang 1...</div>
              )}

              <div className="pointer-events-none absolute inset-0 overflow-hidden">
                {position === 'tile' ? (
                  <div className="grid h-full w-full grid-cols-3 grid-rows-4 place-items-center">
                    {Array.from({ length: 12 }).map((_, i) => (
                      <WatermarkPreviewMark
                        key={i}
                        kind={kind}
                        text={text}
                        color={color}
                        opacity={opacity}
                        rotation={rotation}
                        fontSize={Math.max(10, fontSize * 0.34)}
                        imageUrl={imagePreviewUrl}
                        imageScale={imageScale * 0.72}
                      />
                    ))}
                  </div>
                ) : (
                  <div
                    className={cn(
                      'flex h-full w-full justify-center',
                      position === 'top'
                        ? 'items-start pt-[12%]'
                        : position === 'bottom'
                          ? 'items-end pb-[12%]'
                          : 'items-center'
                    )}
                  >
                    <WatermarkPreviewMark
                      kind={kind}
                      text={text}
                      color={color}
                      opacity={opacity}
                      rotation={rotation}
                      fontSize={Math.max(12, fontSize * 0.55)}
                      imageUrl={imagePreviewUrl}
                      imageScale={imageScale}
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {error ? <ErrorAlert message={error} /> : null}
      {result ? <ResultBanner result={result} onReset={resetAll} /> : null}
    </div>
  );
}

function WatermarkPreviewMark(props: {
  kind: 'text' | 'image';
  text: string;
  color: string;
  opacity: number;
  rotation: number;
  fontSize: number;
  imageUrl: string;
  imageScale: number;
}) {
  if (props.kind === 'image') {
    if (!props.imageUrl) return null;
    return (
      // eslint-disable-next-line @next/next/no-img-element
      <img
        src={props.imageUrl}
        alt=""
        style={{
          width: `${Math.round(props.imageScale * 100)}%`,
          opacity: props.opacity,
          transform: `rotate(${-props.rotation}deg)`,
        }}
        className="select-none object-contain"
      />
    );
  }
  return (
    <span
      style={{
        color: props.color,
        opacity: props.opacity,
        transform: `rotate(${-props.rotation}deg)`,
        fontSize: `${props.fontSize}px`,
      }}
      className="select-none whitespace-nowrap font-bold leading-none"
    >
      {props.text}
    </span>
  );
}
