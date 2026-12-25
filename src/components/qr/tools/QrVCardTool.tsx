'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import { Contact, Download } from 'lucide-react';
import { downloadBlob } from '@/lib/pdf/common';
import {
  buildVCardPayload,
  renderQrToCanvas,
  renderQrToSvgString,
  type VCardData,
} from '@/lib/qr/helpers';

export function QrVCardTool() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [form, setForm] = useState<VCardData>({
    fullName: '',
    organization: '',
    title: '',
    phone: '',
    email: '',
    website: '',
    address: '',
    note: '',
  });

  const hasContent = Boolean(form.fullName.trim() || form.phone.trim() || form.email.trim());
  const payload = useMemo(() => (hasContent ? buildVCardPayload(form) : ''), [form, hasContent]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !payload) return;
    renderQrToCanvas(canvas, {
      text: payload,
      size: 512,
      margin: 2,
      darkColor: '#1a2e05',
      lightColor: '#ffffff',
      errorCorrectionLevel: 'M',
    }).catch(() => {});
  }, [payload]);

  function update<K extends keyof VCardData>(key: K, value: string) {
    setForm((prev) => ({ ...prev, [key]: value }));
  }

  function handleDownloadPng() {
    const canvas = canvasRef.current;
    if (!canvas || !payload) return;
    canvas.toBlob((blob) => {
      if (blob) downloadBlob(blob, `vcard-${form.fullName || 'contact'}.png`);
    }, 'image/png');
  }

  async function handleDownloadSvg() {
    if (!payload) return;
    const svg = await renderQrToSvgString({
      text: payload,
      margin: 2,
      darkColor: '#1a2e05',
      lightColor: '#ffffff',
      errorCorrectionLevel: 'M',
    });
    downloadBlob(
      new Blob([svg], { type: 'image/svg+xml;charset=utf-8' }),
      `vcard-${form.fullName || 'contact'}.svg`
    );
  }

  function handleDownloadVcf() {
    if (!payload) return;
    downloadBlob(
      new Blob([payload], { type: 'text/vcard;charset=utf-8' }),
      `${form.fullName || 'contact'}.vcf`
    );
  }

  return (
    <div className="grid gap-6 rounded-3xl border border-line bg-surface p-5 sm:p-6 lg:grid-cols-12">
      <div className="grid gap-4 sm:grid-cols-2 lg:col-span-7">
        <label className="space-y-1.5 sm:col-span-2">
          <span className="text-xs font-semibold text-ink-muted">Họ và tên *</span>
          <input
            type="text"
            value={form.fullName}
            onChange={(e) => update('fullName', e.target.value)}
            placeholder="VD: Nguyễn Văn A"
            className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-2.5 text-sm text-ink outline-none focus:border-accent"
          />
        </label>

        <label className="space-y-1.5">
          <span className="text-xs font-semibold text-ink-muted">Công ty / Tổ chức</span>
          <input
            type="text"
            value={form.organization}
            onChange={(e) => update('organization', e.target.value)}
            placeholder="VD: D-Tools"
            className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-2.5 text-sm text-ink outline-none focus:border-accent"
          />
        </label>

        <label className="space-y-1.5">
          <span className="text-xs font-semibold text-ink-muted">Chức danh</span>
          <input
            type="text"
            value={form.title}
            onChange={(e) => update('title', e.target.value)}
            placeholder="VD: Product Designer"
            className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-2.5 text-sm text-ink outline-none focus:border-accent"
          />
        </label>

        <label className="space-y-1.5">
          <span className="text-xs font-semibold text-ink-muted">Số điện thoại *</span>
          <input
            type="tel"
            value={form.phone}
            onChange={(e) => update('phone', e.target.value)}
            placeholder="VD: 0901234567"
            className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-2.5 text-sm text-ink outline-none focus:border-accent"
          />
        </label>

        <label className="space-y-1.5">
          <span className="text-xs font-semibold text-ink-muted">Email</span>
          <input
            type="email"
            value={form.email}
            onChange={(e) => update('email', e.target.value)}
            placeholder="hello@example.com"
            className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-2.5 text-sm text-ink outline-none focus:border-accent"
          />
        </label>

        <label className="space-y-1.5 sm:col-span-2">
          <span className="text-xs font-semibold text-ink-muted">Website</span>
          <input
            type="url"
            value={form.website}
            onChange={(e) => update('website', e.target.value)}
            placeholder="https://tools.votandat.vn"
            className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-2.5 text-sm text-ink outline-none focus:border-accent"
          />
        </label>

        <label className="space-y-1.5 sm:col-span-2">
          <span className="text-xs font-semibold text-ink-muted">Địa chỉ</span>
          <input
            type="text"
            value={form.address}
            onChange={(e) => update('address', e.target.value)}
            placeholder="VD: TP. Hồ Chí Minh, Việt Nam"
            className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-2.5 text-sm text-ink outline-none focus:border-accent"
          />
        </label>

        <label className="space-y-1.5 sm:col-span-2">
          <span className="text-xs font-semibold text-ink-muted">Ghi chú</span>
          <input
            type="text"
            value={form.note}
            onChange={(e) => update('note', e.target.value)}
            placeholder="Thông tin thêm..."
            className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-2.5 text-sm text-ink outline-none focus:border-accent"
          />
        </label>
      </div>

      <div className="flex flex-col items-center justify-center lg:col-span-5">
        <div className="w-full max-w-[320px] rounded-3xl border border-line-strong bg-canvas p-5 text-center shadow-sm">
          <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl border border-line bg-white p-2">
            {payload ? (
              <canvas ref={canvasRef} className="max-h-full max-w-full rounded-lg" />
            ) : (
              <p className="px-6 text-xs text-neutral-400">
                Nhập họ tên, SĐT hoặc email để tạo QR danh thiếp
              </p>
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
              Tải QR PNG
            </button>
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                disabled={!payload}
                onClick={() => void handleDownloadSvg()}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-line-strong bg-surface px-3 py-2 text-xs font-semibold text-ink hover:border-accent disabled:opacity-50 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Tải SVG
              </button>
              <button
                type="button"
                disabled={!payload}
                onClick={handleDownloadVcf}
                className="inline-flex items-center justify-center gap-1.5 rounded-full border border-line-strong bg-surface px-3 py-2 text-xs font-semibold text-ink hover:border-accent disabled:opacity-50 cursor-pointer"
              >
                <Contact className="h-3.5 w-3.5" />
                Tải .VCF
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
