'use client';

import { useState } from 'react';
import { Eye, EyeOff, FileText, Loader2, Unlock } from 'lucide-react';
import { FileDropzone } from '../FileDropzone';
import { ErrorAlert } from '../ErrorAlert';
import { ResultBanner } from '../ResultBanner';
import { formatBytes } from '@/lib/pdf/common';
import { unlockPdf } from '@/lib/pdf/operations';
import type { PdfOperationResult } from '@/lib/pdf/types';

export function UnlockTool() {
  const [file, setFile] = useState<File | null>(null);
  const [password, setPassword] = useState('');
  const [showPw, setShowPw] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PdfOperationResult | null>(null);

  async function handleUnlock() {
    if (!file) return;
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await unlockPdf(file, password);
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Không thể gỡ mật khẩu PDF.');
    } finally {
      setBusy(false);
    }
  }

  function resetAll() {
    setFile(null);
    setPassword('');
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
          title="Chọn tệp PDF đang bị khóa mật khẩu"
          description="Nhập mật khẩu hiện tại để xuất bản sao không cần mật khẩu (hoặc để trống nếu tệp chỉ khóa quyền chỉnh sửa)."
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

          <div className="space-y-1.5 max-w-md">
            <label htmlFor="unlock-pw" className="text-xs font-semibold text-ink-muted">
              Mật khẩu hiện tại của tệp PDF
            </label>
            <div className="relative">
              <input
                id="unlock-pw"
                type={showPw ? 'text' : 'password'}
                value={password}
                onChange={(e) => {
                  setPassword(e.target.value);
                  setResult(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') void handleUnlock();
                }}
                placeholder="Nhập mật khẩu (hoặc để trống nếu chỉ khóa quyền)"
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
            <p className="text-xs text-ink-subtle">
              Chỉ sử dụng với tệp PDF thuộc quyền sở hữu hoặc bạn được phép mở khóa.
            </p>
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={handleUnlock}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-contrast shadow-xs transition-colors hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
          >
            {busy ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Đang giải mã...
              </>
            ) : (
              <>
                <Unlock className="h-4 w-4" />
                Gỡ mật khẩu &amp; Lưu bản sao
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
