'use client';

import { useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, QrCode } from 'lucide-react';
import { VIETNAM_BANKS } from '@/lib/qr/banks';
import { buildVietQrUrl, formatVnd } from '@/lib/utils';

export function QrVietQrTool() {
  const [bankId, setBankId] = useState('TCB');
  const [accountNumber, setAccountNumber] = useState('');
  const [accountName, setAccountName] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [message, setMessage] = useState('');
  const [template, setTemplate] = useState<'compact2' | 'compact' | 'qr_only' | 'print'>('compact2');
  const [displayedUrl, setDisplayedUrl] = useState('');
  const [qrError, setQrError] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);

  const amount = Number(amountInput.replaceAll(/\D/g, '')) || 0;
  const ready = Boolean(bankId.trim() && accountNumber.trim());

  const qrUrl = useMemo(() => {
    if (!ready) return '';
    return buildVietQrUrl(
      {
        bankId,
        bankName: VIETNAM_BANKS.find((b) => b.id === bankId)?.shortName || bankId,
        accountNumber: accountNumber.trim(),
        accountName: accountName.trim().toUpperCase(),
        template,
        defaultMessage: '',
        presets: [],
      },
      amount,
      message
    );
  }, [ready, bankId, accountNumber, accountName, amount, message, template]);

  useEffect(() => {
    if (!qrUrl || qrUrl === displayedUrl) return;
    let cancelled = false;
    const timer = window.setTimeout(() => {
      const img = new window.Image();
      img.onload = () => {
        if (!cancelled) {
          setQrError(false);
          setDisplayedUrl(qrUrl);
        }
      };
      img.onerror = () => {
        if (!cancelled) setQrError(true);
      };
      img.src = qrUrl;
    }, 300);
    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [qrUrl, displayedUrl]);

  async function copy(key: string, text: string) {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setCopied(key);
      window.setTimeout(() => setCopied(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  }

  return (
    <div className="grid gap-6 rounded-3xl border border-line bg-surface p-5 sm:p-6 lg:grid-cols-12">
      <div className="space-y-4 lg:col-span-7">
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="space-y-1.5 sm:col-span-2">
            <span className="text-xs font-semibold text-ink-muted">Ngân hàng thụ hưởng *</span>
            <select
              value={bankId}
              onChange={(e) => setBankId(e.target.value)}
              className="w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            >
              {VIETNAM_BANKS.map((bank) => (
                <option key={bank.id} value={bank.id}>
                  {bank.shortName} ({bank.id}) — {bank.name}
                </option>
              ))}
            </select>
          </label>

          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-ink-muted">Số tài khoản *</span>
            <input
              type="text"
              inputMode="numeric"
              value={accountNumber}
              onChange={(e) => setAccountNumber(e.target.value.replaceAll(/\s+/g, ''))}
              placeholder="VD: 1111397777"
              className="w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2.5 font-mono text-sm text-ink outline-none focus:border-accent"
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-ink-muted">Tên chủ tài khoản</span>
            <input
              type="text"
              value={accountName}
              onChange={(e) => setAccountName(e.target.value.toUpperCase())}
              placeholder="VD: NGUYEN VAN A"
              className="w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2.5 text-sm uppercase text-ink outline-none focus:border-accent"
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-ink-muted">
              Số tiền (VNĐ — để trống nếu tự nhập)
            </span>
            <input
              type="text"
              inputMode="numeric"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value.replaceAll(/\D/g, ''))}
              placeholder="VD: 100000"
              className="w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2.5 font-mono text-sm text-ink outline-none focus:border-accent"
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-xs font-semibold text-ink-muted">Mẫu hiển thị</span>
            <select
              value={template}
              onChange={(e) => setTemplate(e.target.value as typeof template)}
              className="w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            >
              <option value="compact2">Đầy đủ (Compact 2)</option>
              <option value="compact">Gọn nhẹ (Compact)</option>
              <option value="qr_only">Chỉ mã QR</option>
              <option value="print">Mẫu in (Print)</option>
            </select>
          </label>

          <label className="space-y-1.5 sm:col-span-2">
            <span className="text-xs font-semibold text-ink-muted">Nội dung chuyển khoản</span>
            <input
              type="text"
              maxLength={50}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="VD: Thanh toan don hang 123"
              className="w-full rounded-xl border border-line-strong bg-canvas px-3.5 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </label>
        </div>

        <div className="flex flex-wrap gap-2">
          {[19000, 49000, 99000, 199000, 500000].map((v) => (
            <button
              key={v}
              type="button"
              onClick={() => setAmountInput(String(v))}
              className="rounded-full border border-line bg-canvas px-3 py-1 text-xs font-semibold text-ink-muted hover:border-accent hover:text-accent-text cursor-pointer"
            >
              {formatVnd(v)}
            </button>
          ))}
        </div>

        {ready ? (
          <div className="flex flex-wrap gap-2 pt-1">
            <button
              type="button"
              onClick={() => void copy('stk', accountNumber)}
              className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-canvas px-3.5 py-2 text-xs font-semibold text-ink hover:border-accent hover:text-accent-text cursor-pointer"
            >
              {copied === 'stk' ? <Check className="h-3.5 w-3.5 text-accent" /> : <Copy className="h-3.5 w-3.5" />}
              Chép STK
            </button>
            <button
              type="button"
              onClick={() => void copy('url', qrUrl)}
              className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-canvas px-3.5 py-2 text-xs font-semibold text-ink hover:border-accent hover:text-accent-text cursor-pointer"
            >
              {copied === 'url' ? <Check className="h-3.5 w-3.5 text-accent" /> : <Copy className="h-3.5 w-3.5" />}
              Chép link ảnh VietQR
            </button>
          </div>
        ) : null}
      </div>

      <div className="flex flex-col items-center justify-center lg:col-span-5">
        <div className="w-full max-w-[320px] rounded-3xl border border-line-strong bg-white p-4 text-center shadow-sm">
          <div className="mb-3 flex items-center justify-between px-1">
            <span className="inline-flex items-center gap-1.5 text-xs font-bold text-lime-900">
              <QrCode className="h-4 w-4 text-lime-600" />
              VietQR · Napas 247
            </span>
            {amount > 0 ? (
              <span className="rounded-full bg-lime-100 px-2 py-0.5 font-mono text-[11px] font-semibold text-lime-900">
                {formatVnd(amount)}
              </span>
            ) : null}
          </div>

          <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-2xl border border-lime-200 bg-white">
            {!ready ? (
              <p className="px-6 text-xs text-lime-900/70">
                Nhập số tài khoản để tạo mã VietQR tự động
              </p>
            ) : qrError && !displayedUrl ? (
              <p className="px-6 text-xs text-red-600">
                Không tải được mã VietQR. Hãy kiểm tra mã ngân hàng và STK.
              </p>
            ) : displayedUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={displayedUrl}
                alt="Mã VietQR chuyển khoản"
                className="h-full w-full object-contain p-1"
              />
            ) : null}
          </div>

          {ready ? (
            <a
              href={qrUrl}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-flex w-full items-center justify-center gap-2 rounded-full bg-lime-500 px-4 py-2.5 text-sm font-bold text-lime-950 hover:bg-lime-400"
            >
              <Download className="h-4 w-4" />
              Mở / Tải mã VietQR
            </a>
          ) : null}
        </div>
      </div>
    </div>
  );
}
