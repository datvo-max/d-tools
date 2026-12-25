'use client';

import { useMemo, useState } from 'react';
import { Eye, EyeOff, FileText, Loader2, Lock, ShieldCheck } from 'lucide-react';
import { FileDropzone } from '../FileDropzone';
import { ErrorAlert } from '../ErrorAlert';
import { ResultBanner } from '../ResultBanner';
import { formatBytes } from '@/lib/pdf/common';
import { protectPdf } from '@/lib/pdf/operations';
import type { PdfOperationResult } from '@/lib/pdf/types';
import { cn } from '@/lib/utils';

function getStrength(pw: string): { score: number; label: string; color: string } {
  if (!pw) return { score: 0, label: '', color: 'bg-line' };
  let score = 0;
  if (pw.length >= 6) score++;
  if (pw.length >= 10) score++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) score++;
  if (/\d/.test(pw) || /[^A-Za-z0-9]/.test(pw)) score++;
  if (score <= 1) return { score: 1, label: 'Yếu', color: 'bg-red-500' };
  if (score === 2) return { score: 2, label: 'Trung bình', color: 'bg-amber-500' };
  if (score === 3) return { score: 3, label: 'Khá mạnh', color: 'bg-lime-500' };
  return { score: 4, label: 'Rất mạnh', color: 'bg-emerald-500' };
}

export function ProtectTool() {
  const [file, setFile] = useState<File | null>(null);
  const [userPassword, setUserPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [ownerPassword, setOwnerPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [allowPrinting, setAllowPrinting] = useState(true);
  const [allowCopying, setAllowCopying] = useState(false);
  const [allowModifying, setAllowModifying] = useState(false);
  const [allowAnnotating, setAllowAnnotating] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PdfOperationResult | null>(null);

  const strength = useMemo(() => getStrength(userPassword), [userPassword]);

  async function handleProtect() {
    if (!file) return;
    if (!userPassword.trim()) {
      setError('Vui lòng nhập mật khẩu mở tệp PDF.');
      return;
    }
    if (userPassword !== confirmPassword) {
      setError('Mật khẩu xác nhận không khớp.');
      return;
    }

    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await protectPdf(file, {
        userPassword,
        ownerPassword,
        allowPrinting,
        allowCopying,
        allowModifying,
        allowAnnotating,
      });
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi khi mã hóa PDF.');
    } finally {
      setBusy(false);
    }
  }

  function resetAll() {
    setFile(null);
    setUserPassword('');
    setConfirmPassword('');
    setOwnerPassword('');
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
          title="Chọn tệp PDF cần đặt mật khẩu"
          description="Tệp được mã hóa chuẩn AES-256 trực tiếp trên trình duyệt — mật khẩu của bạn không bao giờ rời khỏi máy."
        />
      ) : (
        <div className="space-y-6 rounded-3xl border border-line bg-surface p-5 sm:p-6">
          <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-line bg-canvas p-4">
            <div className="flex min-w-0 items-center gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-accent-soft text-accent-text">
                <FileText className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-ink">{file.name}</p>
                <p className="font-mono text-xs text-ink-subtle">{formatBytes(file.size)}</p>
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

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label htmlFor="protect-pw" className="text-xs font-semibold text-ink-muted">
                Mật khẩu mở tệp *
              </label>
              <div className="relative">
                <input
                  id="protect-pw"
                  type={showPw ? 'text' : 'password'}
                  value={userPassword}
                  onChange={(e) => {
                    setUserPassword(e.target.value);
                    setResult(null);
                  }}
                  placeholder="Nhập mật khẩu bảo vệ"
                  className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-2.5 pr-10 text-sm text-ink outline-none focus:border-accent"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  aria-label={showPw ? 'Ẩn mật khẩu' : 'Hiện mật khẩu'}
                  className="absolute inset-y-0 right-2 flex items-center text-ink-subtle hover:text-ink cursor-pointer"
                >
                  {showPw ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {userPassword ? (
                <div className="flex items-center gap-2 pt-1">
                  <div className="flex flex-1 gap-1">
                    {[1, 2, 3, 4].map((level) => (
                      <span
                        key={level}
                        className={cn(
                          'h-1.5 flex-1 rounded-full transition-colors',
                          level <= strength.score ? strength.color : 'bg-line'
                        )}
                      />
                    ))}
                  </div>
                  <span className="text-[11px] font-medium text-ink-subtle">{strength.label}</span>
                </div>
              ) : null}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="protect-pw-confirm" className="text-xs font-semibold text-ink-muted">
                Xác nhận mật khẩu *
              </label>
              <input
                id="protect-pw-confirm"
                type={showPw ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => {
                  setConfirmPassword(e.target.value);
                  setResult(null);
                }}
                placeholder="Nhập lại mật khẩu"
                className="w-full rounded-xl border border-line-strong bg-canvas px-4 py-2.5 text-sm text-ink outline-none focus:border-accent"
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <label htmlFor="protect-owner-pw" className="text-xs font-semibold text-ink-muted">
              Mật khẩu quản trị / chủ sở hữu (tùy chọn)
            </label>
            <input
              id="protect-owner-pw"
              type={showPw ? 'text' : 'password'}
              value={ownerPassword}
              onChange={(e) => setOwnerPassword(e.target.value)}
              placeholder="Để trống nếu dùng chung với mật khẩu mở tệp"
              className="w-full max-w-md rounded-xl border border-line-strong bg-canvas px-4 py-2.5 text-sm text-ink outline-none focus:border-accent"
            />
          </div>

          <div className="space-y-3 rounded-2xl border border-line bg-canvas p-4">
            <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-ink">
              <ShieldCheck className="h-4 w-4 text-accent" />
              Quyền của người đọc (mã hóa AES-256)
            </p>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {[
                { label: 'Cho phép in tài liệu', checked: allowPrinting, set: setAllowPrinting },
                { label: 'Cho phép sao chép văn bản', checked: allowCopying, set: setAllowCopying },
                { label: 'Cho phép chỉnh sửa nội dung', checked: allowModifying, set: setAllowModifying },
                { label: 'Cho phép thêm ghi chú / bình luận', checked: allowAnnotating, set: setAllowAnnotating },
              ].map((opt) => (
                <label
                  key={opt.label}
                  className="flex cursor-pointer items-center gap-2.5 rounded-xl bg-surface px-3 py-2 text-sm text-ink-muted"
                >
                  <input
                    type="checkbox"
                    checked={opt.checked}
                    onChange={(e) => opt.set(e.target.checked)}
                    className="h-4 w-4 rounded accent-[#65a30d]"
                  />
                  {opt.label}
                </label>
              ))}
            </div>
          </div>

          <button
            type="button"
            disabled={busy || !userPassword}
            onClick={handleProtect}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-contrast shadow-xs transition-colors hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
          >
            {busy ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Đang mã hóa AES-256...
              </>
            ) : (
              <>
                <Lock className="h-4 w-4" />
                Khóa &amp; Đặt mật khẩu PDF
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
