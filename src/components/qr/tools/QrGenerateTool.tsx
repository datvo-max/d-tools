'use client';

import { useEffect, useRef, useState } from 'react';
import { Check, Copy, Download, ImagePlus, X } from 'lucide-react';
import { downloadBlob } from '@/lib/pdf/common';
import {
  renderQrToCanvas,
  renderQrToSvgString,
  type QrErrorLevel,
} from '@/lib/qr/helpers';
import { cn } from '@/lib/utils';

type PayloadKind = 'url' | 'text' | 'phone' | 'email';

const PRESET_COLORS = [
  { label: 'Đen xanh lá', dark: '#1a2e05', light: '#ffffff' },
  { label: 'Xanh lá mạ đậm', dark: '#3f6212', light: '#f7fee7' },
  { label: 'Đen cổ điển', dark: '#111827', light: '#ffffff' },
  { label: 'Xanh dương', dark: '#1e3a8a', light: '#eff6ff' },
];

export function QrGenerateTool() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const logoInputRef = useRef<HTMLInputElement | null>(null);

  const [kind, setKind] = useState<PayloadKind>('url');
  const [content, setContent] = useState('https://tools.votandat.vn');
  const [darkColor, setDarkColor] = useState('#1a2e05');
  const [lightColor, setLightColor] = useState('#ffffff');
  const [size, setSize] = useState(512);
  const [margin, setMargin] = useState(2);
  const [errorLevel, setErrorLevel] = useState<QrErrorLevel>('M');
  const [logoDataUrl, setLogoDataUrl] = useState('');
  const [logoScale, setLogoScale] = useState(0.2);
  const [copied, setCopied] = useState(false);

  const payload = (() => {
    const trimmed = content.trim();
    if (!trimmed) return '';
    if (kind === 'phone') return trimmed.startsWith('tel:') ? trimmed : `tel:${trimmed}`;
    if (kind === 'email') return trimmed.startsWith('mailto:') ? trimmed : `mailto:${trimmed}`;
    return trimmed;
  })();

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !payload) return;
    renderQrToCanvas(canvas, {
      text: payload,
      size,
      margin,
      darkColor,
      lightColor,
      errorCorrectionLevel: errorLevel,
      logoDataUrl: logoDataUrl || undefined,
      logoScale,
    }).catch(() => {
      // Ignore transient draw error
    });
  }, [payload, size, margin, darkColor, lightColor, errorLevel, logoDataUrl, logoScale]);

  function handleLogoChange(file: File | undefined) {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setLogoDataUrl(reader.result);
    };
    reader.readAsDataURL(file);
  }

  function handleDownloadPng() {
    const canvas = canvasRef.current;
    if (!canvas || !payload) return;
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, 'd-tools-qr.png');
    }, 'image/png');
  }

  async function handleDownloadSvg() {
    if (!payload) return;
    const svg = await renderQrToSvgString({
      text: payload,
      margin,
      darkColor,
      lightColor,
      errorCorrectionLevel: logoDataUrl ? 'H' : errorLevel,
    });
    downloadBlob(new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }), 'd-tools-qr.svg');
  }

  async function handleCopyImage() {
    const canvas = canvasRef.current;
    if (!canvas || !payload || typeof ClipboardItem === 'undefined') return;
    canvas.toBlob(async (blob) => {
      if (!blob) return;
      try {
        await navigator.clipboard.write([new ClipboardItem({ 'image/png': blob })]);
        setCopied(true);
        window.setTimeout(() => setCopied(false), 1800);
      } catch {
        // Ignore clipboard permission errors
      }
    }, 'image/png');
  }

  return (
    <div className="grid gap-6 rounded-3xl border border-line bg-surface p-5 sm:p-6 lg:grid-cols-12">
      <div className="space-y-5 lg:col-span-7">
        <div className="flex flex-wrap gap-2">
          {(
            [
              { id: 'url', label: 'Đường dẫn URL' },
              { id: 'text', label: 'Văn bản' },
              { id: 'phone', label: 'Số điện thoại' },
              { id: 'email', label: 'Email' },
            ] as const
          ).map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => setKind(item.id)}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                kind === item.id
                  ? 'border-accent bg-accent text-accent-contrast'
                  : 'border-line bg-canvas text-ink-muted hover:border-accent/60 hover:text-ink'
              )}
            >
              {item.label}
            </button>
          ))}
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-semibold text-ink-muted">
            {kind === 'url'
              ? 'Đường dẫn URL'
              : kind === 'phone'
                ? 'Số điện thoại'
                : kind === 'email'
                  ? 'Địa chỉ Email'
                  : 'Nội dung văn bản'}
          </span>
          {kind === 'text' ? (
            <textarea
              rows={3}
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Nhập nội dung bất kỳ..."
              className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          ) : (
            <input
              type="text"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder={
                kind === 'url'
                  ? 'https://example.com'
                  : kind === 'phone'
                    ? '0901234567'
                    : 'hello@example.com'
              }
              className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          )}
        </label>

        <div className="space-y-2">
          <p className="text-xs font-semibold text-ink-muted">Phối màu nhanh</p>
          <div className="flex flex-wrap gap-2">
            {PRESET_COLORS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                onClick={() => {
                  setDarkColor(preset.dark);
                  setLightColor(preset.light);
                }}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-canvas px-3 py-1.5 text-xs font-medium text-ink-muted hover:border-accent cursor-pointer"
              >
                <span
                  className="h-3.5 w-3.5 rounded-full ring-1 ring-black/15"
                  style={{ background: `linear-gradient(135deg, ${preset.dark} 50%, ${preset.light} 50%)` }}
                />
                {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5">
            <span className="text-xs font-medium text-ink-muted">Màu mã QR</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={darkColor}
                onChange={(e) => setDarkColor(e.target.value)}
                className="h-9 w-12 cursor-pointer rounded-lg border border-line-strong bg-canvas p-0.5"
              />
              <span className="font-mono text-xs text-ink-muted">{darkColor}</span>
            </div>
          </label>

          <label className="space-y-1.5">
            <span className="text-xs font-medium text-ink-muted">Màu nền</span>
            <div className="flex items-center gap-2">
              <input
                type="color"
                value={lightColor}
                onChange={(e) => setLightColor(e.target.value)}
                className="h-9 w-12 cursor-pointer rounded-lg border border-line-strong bg-canvas p-0.5"
              />
              <span className="font-mono text-xs text-ink-muted">{lightColor}</span>
            </div>
          </label>

          <label className="space-y-1.5">
            <span className="text-xs font-medium text-ink-muted">Kích thước ảnh ({size}px)</span>
            <select
              value={size}
              onChange={(e) => setSize(Number(e.target.value))}
              className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-accent"
            >
              <option value={256}>256 × 256 px</option>
              <option value={512}>512 × 512 px (Khuyên dùng)</option>
              <option value={768}>768 × 768 px</option>
              <option value={1024}>1024 × 1024 px (In ấn)</option>
            </select>
          </label>

          <label className="space-y-1.5">
            <span className="text-xs font-medium text-ink-muted">Độ sửa lỗi</span>
            <select
              value={logoDataUrl ? 'H' : errorLevel}
              disabled={Boolean(logoDataUrl)}
              onChange={(e) => setErrorLevel(e.target.value as QrErrorLevel)}
              className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-2 text-sm text-ink outline-none focus:border-accent disabled:opacity-60"
            >
              <option value="L">L (7% — gọn nhất)</option>
              <option value="M">M (15% — mặc định)</option>
              <option value="Q">Q (25% — bền hơn)</option>
              <option value="H">H (30% — dùng khi chèn logo)</option>
            </select>
          </label>

          <label className="space-y-1.5">
            <span className="text-xs font-medium text-ink-muted">Viền trắng ({margin} ô)</span>
            <input
              type="range"
              min={0}
              max={6}
              value={margin}
              onChange={(e) => setMargin(Number(e.target.value))}
              className="w-full accent-[#65a30d]"
            />
          </label>

          <div className="space-y-1.5">
            <span className="block text-xs font-medium text-ink-muted">Logo giữa mã QR (tùy chọn)</span>
            <input
              ref={logoInputRef}
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => {
                handleLogoChange(e.target.files?.[0]);
                e.target.value = '';
              }}
            />
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => logoInputRef.current?.click()}
                className="inline-flex items-center gap-1.5 rounded-xl border border-line-strong bg-canvas px-3 py-2 text-xs font-semibold text-ink hover:border-accent cursor-pointer"
              >
                <ImagePlus className="h-3.5 w-3.5 text-accent" />
                {logoDataUrl ? 'Đổi logo' : 'Chọn logo'}
              </button>
              {logoDataUrl ? (
                <button
                  type="button"
                  onClick={() => setLogoDataUrl('')}
                  className="inline-flex items-center gap-1 rounded-xl border border-line bg-canvas px-2.5 py-2 text-xs text-ink-muted hover:text-red-500 cursor-pointer"
                >
                  <X className="h-3.5 w-3.5" />
                  Gỡ
                </button>
              ) : null}
            </div>
          </div>
        </div>

        {logoDataUrl ? (
          <label className="block space-y-1.5 max-w-xs">
            <span className="text-xs font-medium text-ink-muted">
              Kích thước logo ({Math.round(logoScale * 100)}%)
            </span>
            <input
              type="range"
              min={0.14}
              max={0.26}
              step={0.01}
              value={logoScale}
              onChange={(e) => setLogoScale(Number(e.target.value))}
              className="w-full accent-[#65a30d]"
            />
          </label>
        ) : null}
      </div>

      <div className="flex flex-col items-center justify-center gap-4 lg:col-span-5">
        <div className="w-full max-w-[320px] rounded-3xl border border-line-strong bg-canvas p-5 text-center shadow-sm">
          <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl border border-line bg-white p-2">
            {payload ? (
              <canvas ref={canvasRef} className="max-h-full max-w-full rounded-lg" />
            ) : (
              <p className="text-xs text-neutral-400">Nhập nội dung để tạo mã QR</p>
            )}
          </div>

          <div className="mt-4 flex flex-col gap-2">
            <button
              type="button"
              disabled={!payload}
              onClick={handleDownloadPng}
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-4 py-2.5 text-sm font-semibold text-accent-contrast hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
            >
              <Download className="h-4 w-4" />
              Tải PNG ({size}px)
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!payload}
                onClick={() => void handleDownloadSvg()}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-line-strong bg-surface px-3 py-2 text-xs font-semibold text-ink hover:border-accent hover:text-accent-text disabled:opacity-50 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Tải SVG
              </button>
              <button
                type="button"
                disabled={!payload}
                onClick={() => void handleCopyImage()}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-line-strong bg-surface px-3 py-2 text-xs font-semibold text-ink hover:border-accent hover:text-accent-text disabled:opacity-50 cursor-pointer"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-accent" /> : <Copy className="h-3.5 w-3.5" />}
                {copied ? 'Đã chép' : 'Chép ảnh'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
