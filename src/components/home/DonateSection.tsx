'use client';

import { useEffect, useMemo, useState } from 'react';
import QRCode from 'qrcode';
import { Check, Coffee, Copy, Download, Heart, Info, QrCode } from 'lucide-react';
import { isDonateConfigured, siteConfig } from '@/config/site';
import { buildVietQrUrl, cn, formatVnd } from '@/lib/utils';

export function DonateSection() {
  const { donate } = siteConfig;
  const configured = isDonateConfigured(donate);

  const [selectedPreset, setSelectedPreset] = useState<number | 'custom'>(
    donate.presets[1] ?? 50000
  );
  const [customAmount, setCustomAmount] = useState<string>('50000');
  const [message, setMessage] = useState<string>(donate.defaultMessage);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [qrLoading, setQrLoading] = useState<boolean>(false);
  const [qrError, setQrError] = useState<boolean>(false);
  const [previewQrDataUrl, setPreviewQrDataUrl] = useState<string>('');

  const amount = useMemo(() => {
    if (selectedPreset === 'custom') {
      const numeric = Number(customAmount.replaceAll(/\D/g, ''));
      return Number.isFinite(numeric) ? numeric : 0;
    }
    return selectedPreset;
  }, [selectedPreset, customAmount]);

  const vietQrUrl = useMemo(() => {
    if (!configured) return '';
    return buildVietQrUrl(donate, amount, message);
  }, [configured, donate, amount, message]);

  useEffect(() => {
    if (configured) return;
    let active = true;
    QRCode.toDataURL(siteConfig.repoUrl, {
      width: 320,
      margin: 2,
      color: {
        dark: '#1a2e05',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setPreviewQrDataUrl(url);
      })
      .catch(() => {
        // Ignore preview QR generation failure
      });
    return () => {
      active = false;
    };
  }, [configured]);

  useEffect(() => {
    if (!vietQrUrl) return;
    setQrLoading(true);
    setQrError(false);
  }, [vietQrUrl]);

  async function handleCopy(field: string, value: string) {
    if (!value) return;
    try {
      await navigator.clipboard.writeText(value);
      setCopiedField(field);
      window.setTimeout(() => setCopiedField(null), 1800);
    } catch {
      // Clipboard API may fail in insecure contexts
    }
  }

  return (
    <section id="donate" className="mx-auto max-w-6xl scroll-mt-20 px-4 py-12 sm:px-6">
      <div className="relative overflow-hidden rounded-3xl border border-line-strong bg-gradient-to-br from-surface via-surface to-accent-soft/60 p-6 shadow-sm sm:p-10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-24 -left-24 h-64 w-64 rounded-full bg-lime-400/20 blur-3xl"
        />

        <div className="relative grid items-center gap-10 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-7">
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-text">
                <Coffee className="h-3.5 w-3.5" />
                Mời mình một ly cà phê
              </span>
              <h2 className="text-3xl font-bold tracking-tight text-ink">
                Ủng hộ phát triển {siteConfig.name}
              </h2>
              <p className="max-w-xl text-sm leading-relaxed text-ink-muted sm:text-base">
                Tất cả công cụ trên {siteConfig.name} đều miễn phí và không chèn quảng cáo gây khó
                chịu. Nếu thấy hữu ích, bạn có thể quét mã VietQR để tiếp thêm động lực cho mình
                cập nhật thêm nhiều công cụ mới nhé!
              </p>
            </div>

            <div className="space-y-3">
              <p className="text-xs font-semibold uppercase tracking-wider text-ink-subtle">
                Chọn nhanh số tiền
              </p>
              <div className="flex flex-wrap gap-2">
                {donate.presets.map((preset) => {
                  const active = selectedPreset === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setSelectedPreset(preset)}
                      className={cn(
                        'rounded-full border px-4 py-2 text-sm font-semibold transition-all cursor-pointer',
                        active
                          ? 'border-accent bg-accent text-accent-contrast shadow-xs'
                          : 'border-line-strong bg-surface text-ink-muted hover:border-accent hover:text-accent-text'
                      )}
                    >
                      {formatVnd(preset)}
                    </button>
                  );
                })}
                <button
                  type="button"
                  onClick={() => setSelectedPreset('custom')}
                  className={cn(
                    'rounded-full border px-4 py-2 text-sm font-semibold transition-all cursor-pointer',
                    selectedPreset === 'custom'
                      ? 'border-accent bg-accent text-accent-contrast shadow-xs'
                      : 'border-line-strong bg-surface text-ink-muted hover:border-accent hover:text-accent-text'
                  )}
                >
                  Tùy chọn
                </button>
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              {selectedPreset === 'custom' ? (
                <label className="space-y-1.5">
                  <span className="text-xs font-medium text-ink-muted">Số tiền (VNĐ)</span>
                  <input
                    type="text"
                    inputMode="numeric"
                    value={customAmount}
                    onChange={(e) => setCustomAmount(e.target.value.replaceAll(/\D/g, ''))}
                    placeholder="VD: 50000"
                    className="w-full rounded-xl border border-line-strong bg-surface px-3.5 py-2.5 font-mono text-sm text-ink outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20"
                  />
                </label>
              ) : null}

              <label
                className={cn('space-y-1.5', selectedPreset === 'custom' ? '' : 'sm:col-span-2')}
              >
                <span className="text-xs font-medium text-ink-muted">
                  Lời nhắn / Nội dung chuyển khoản
                </span>
                <input
                  type="text"
                  maxLength={50}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Ung ho D-Tools"
                  className="w-full rounded-xl border border-line-strong bg-surface px-3.5 py-2.5 text-sm text-ink outline-none transition-colors focus:border-accent focus:ring-2 focus:ring-accent/20"
                />
              </label>
            </div>

            {configured ? (
              <div className="grid gap-2.5 rounded-2xl border border-line bg-surface/90 p-4 sm:grid-cols-2">
                <CopyRow
                  label="Ngân hàng"
                  value={donate.bankName || donate.bankId}
                  field="bank"
                  copiedField={copiedField}
                  onCopy={handleCopy}
                />
                <CopyRow
                  label="Chủ tài khoản"
                  value={donate.accountName}
                  field="name"
                  copiedField={copiedField}
                  onCopy={handleCopy}
                />
                <CopyRow
                  label="Số tài khoản"
                  value={donate.accountNumber}
                  field="account"
                  mono
                  copiedField={copiedField}
                  onCopy={handleCopy}
                />
                <CopyRow
                  label="Nội dung CK"
                  value={message || donate.defaultMessage}
                  field="msg"
                  copiedField={copiedField}
                  onCopy={handleCopy}
                />
              </div>
            ) : (
              <div className="flex items-start gap-3 rounded-2xl border border-dashed border-line-strong bg-surface/80 p-4 text-sm text-ink-muted">
                <Info className="mt-0.5 h-4 w-4 shrink-0 text-accent" />
                <div className="space-y-1">
                  <p className="font-semibold text-ink">Sẵn sàng tạo VietQR tự động</p>
                  <p className="text-xs leading-relaxed">
                    Hiện chưa điền thông tin tài khoản nhận. Chỉ cần cập nhật{' '}
                    <code className="rounded bg-surface-muted px-1 py-0.5 font-mono text-[11px] text-ink">
                      bankId
                    </code>
                    ,{' '}
                    <code className="rounded bg-surface-muted px-1 py-0.5 font-mono text-[11px] text-ink">
                      accountNumber
                    </code>{' '}
                    và{' '}
                    <code className="rounded bg-surface-muted px-1 py-0.5 font-mono text-[11px] text-ink">
                      accountName
                    </code>{' '}
                    trong{' '}
                    <code className="rounded bg-surface-muted px-1 py-0.5 font-mono text-[11px] text-ink">
                      src/config/site.ts
                    </code>{' '}
                    là mã VietQR sẽ tự động cập nhật theo số tiền và lời nhắn người dùng chọn.
                  </p>
                </div>
              </div>
            )}
          </div>

          <div className="flex flex-col items-center lg:col-span-5">
            <div className="w-full max-w-[300px] rounded-3xl border border-line-strong bg-white p-4 text-center shadow-lg shadow-lime-950/10">
              <div className="mb-3 flex items-center justify-between px-1">
                <span className="inline-flex items-center gap-1.5 text-xs font-bold text-lime-900">
                  <QrCode className="h-4 w-4 text-lime-600" />
                  {configured ? 'VietQR · Napas 247' : 'Xem trước khung QR'}
                </span>
                {amount > 0 ? (
                  <span className="rounded-full bg-lime-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-lime-900">
                    {formatVnd(amount)}
                  </span>
                ) : null}
              </div>

              <div className="relative flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl border border-lime-200 bg-white">
                {configured ? (
                  <>
                    {qrLoading ? (
                      <div className="absolute inset-0 animate-pulse bg-lime-50" />
                    ) : null}
                    {qrError ? (
                      <div className="p-4 text-xs text-lime-900">
                        Không tải được ảnh VietQR. Vui lòng kiểm tra mã ngân hàng/STK hoặc thử lại.
                      </div>
                    ) : (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={vietQrUrl}
                        alt={`Mã VietQR ủng hộ ${siteConfig.name}`}
                        className="h-full w-full object-contain p-1"
                        onLoad={() => setQrLoading(false)}
                        onError={() => {
                          setQrLoading(false);
                          setQrError(true);
                        }}
                      />
                    )}
                  </>
                ) : previewQrDataUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={previewQrDataUrl}
                    alt="Mã QR mẫu trỏ tới GitHub D-Tools"
                    className="h-full w-full object-contain p-3 opacity-90"
                  />
                ) : (
                  <div className="h-full w-full animate-pulse bg-lime-50" />
                )}
              </div>

              <p className="mt-3 text-xs font-medium text-lime-900/80">
                {configured
                  ? `${donate.bankName || donate.bankId} · ${donate.accountName}`
                  : 'QR mẫu trỏ đến GitHub D-Tools'}
              </p>

              {configured ? (
                <a
                  href={vietQrUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-lime-500 px-3 py-2 text-xs font-bold text-lime-950 transition-colors hover:bg-lime-400"
                >
                  <Download className="h-3.5 w-3.5" />
                  Mở / Lưu mã QR
                </a>
              ) : (
                <div className="mt-3 inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-lime-100 px-3 py-2 text-xs font-semibold text-lime-900">
                  <Heart className="h-3.5 w-3.5 text-lime-600" />
                  Cảm ơn bạn đã ghé D-Tools!
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

interface CopyRowProps {
  label: string;
  value: string;
  field: string;
  mono?: boolean;
  copiedField: string | null;
  onCopy: (field: string, value: string) => void;
}

function CopyRow({ label, value, field, mono, copiedField, onCopy }: CopyRowProps) {
  const isCopied = copiedField === field;
  return (
    <div className="flex items-center justify-between gap-2 rounded-xl bg-canvas px-3 py-2">
      <div className="min-w-0">
        <p className="text-[11px] text-ink-subtle">{label}</p>
        <p className={cn('truncate text-sm font-semibold text-ink', mono && 'font-mono')}>
          {value}
        </p>
      </div>
      <button
        type="button"
        onClick={() => onCopy(field, value)}
        aria-label={`Sao chép ${label}`}
        className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted transition-colors hover:border-accent hover:text-accent-text cursor-pointer"
      >
        {isCopied ? <Check className="h-3.5 w-3.5 text-accent" /> : <Copy className="h-3.5 w-3.5" />}
      </button>
    </div>
  );
}
