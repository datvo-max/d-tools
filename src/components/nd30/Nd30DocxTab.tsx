'use client';

import { useState } from 'react';
import {
  CheckCircle2,
  Download,
  FileText,
  Loader2,
  RotateCcw,
  Wand2,
} from 'lucide-react';
import { FileDropzone } from '@/components/pdf/FileDropzone';
import { ErrorAlert } from '@/components/pdf/ErrorAlert';
import { Nd30SettingsPanel } from './Nd30SettingsPanel';
import { downloadBlob, formatBytes } from '@/lib/pdf/common';
import {
  normalizeDocxFile,
  type DocxNormalizeReport,
} from '@/lib/nd30/docx-normalizer';
import type { Nd30PageSettings } from '@/lib/nd30/specs';

interface Nd30DocxTabProps {
  settings: Nd30PageSettings;
  onSettingsChange: (next: Nd30PageSettings) => void;
}

export function Nd30DocxTab({ settings, onSettingsChange }: Nd30DocxTabProps) {
  const [file, setFile] = useState<File | null>(null);
  const [forceBlackText, setForceBlackText] = useState(true);
  const [normalizeBodyIndent, setNormalizeBodyIndent] = useState(true);
  const [justifyBody, setJustifyBody] = useState(true);
  const [normalizeTextContent, setNormalizeTextContent] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [report, setReport] = useState<DocxNormalizeReport | null>(null);

  async function handleNormalize() {
    if (!file) return;
    setBusy(true);
    setError(null);
    setReport(null);
    try {
      const res = await normalizeDocxFile(file, {
        settings,
        forceBlackText,
        normalizeBodyIndent,
        justifyBody,
        normalizeTextContent,
      });
      setReport(res);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'Không thể chuẩn hóa tệp Word này. Hãy đảm bảo tệp có định dạng .docx.'
      );
    } finally {
      setBusy(false);
    }
  }

  function reset() {
    setFile(null);
    setReport(null);
    setError(null);
  }

  return (
    <div className="space-y-5">
      {!file ? (
        <FileDropzone
          accept=".docx,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
          onFiles={(files) => {
            setFile(files[0]);
            setReport(null);
            setError(null);
          }}
          title="Chọn hoặc kéo thả file Word (.docx) cần chuẩn hóa"
          description="Tự động chuyển sang khổ A4, lề chuẩn 30/2020/NĐ-CP, font Times New Roman, căn đều/lùi đầu dòng chính văn, đánh số trang giữa lề trên và sửa lỗi ngày tháng/dấu câu."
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
              onClick={reset}
              className="rounded-full border border-line-strong bg-surface px-3.5 py-1.5 text-xs font-medium text-ink-muted hover:text-ink cursor-pointer"
            >
              Đổi tệp khác
            </button>
          </div>

          <Nd30SettingsPanel settings={settings} onChange={onSettingsChange} />

          <div className="grid gap-2.5 sm:grid-cols-2">
            {[
              {
                label: 'Chuyển màu chữ về đen (#000000)',
                checked: forceBlackText,
                set: setForceBlackText,
              },
              {
                label: 'Căn đều hai lề (Justify) cho chính văn',
                checked: justifyBody,
                set: setJustifyBody,
              },
              {
                label: `Tự thụt đầu dòng (${settings.firstLineIndentCm} cm) đoạn chính văn`,
                checked: normalizeBodyIndent,
                set: setNormalizeBodyIndent,
              },
              {
                label: 'Tự sửa dấu cách, dấu câu, ngày tháng & Tiêu ngữ',
                checked: normalizeTextContent,
                set: setNormalizeTextContent,
              },
            ].map((opt) => (
              <label
                key={opt.label}
                className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-line bg-canvas px-3.5 py-2.5 text-xs font-medium text-ink-muted"
              >
                <input
                  type="checkbox"
                  checked={opt.checked}
                  onChange={(e) => {
                    opt.set(e.target.checked);
                    setReport(null);
                  }}
                  className="h-4 w-4 rounded accent-[#65a30d]"
                />
                {opt.label}
              </label>
            ))}
          </div>

          <button
            type="button"
            disabled={busy}
            onClick={() => void handleNormalize()}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-contrast shadow-xs hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
          >
            {busy ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Đang chuẩn hóa file .docx...
              </>
            ) : (
              <>
                <Wand2 className="h-4 w-4" />
                Chuẩn hóa theo 30/2020/NĐ-CP
              </>
            )}
          </button>
        </div>
      )}

      {error ? <ErrorAlert message={error} /> : null}

      {report ? (
        <div className="space-y-4 rounded-3xl border border-accent/40 bg-accent-soft/60 p-5 sm:p-6">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
            <div className="flex items-start gap-3">
              <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-accent text-accent-contrast">
                <CheckCircle2 className="h-5 w-5" />
              </span>
              <div>
                <h3 className="text-base font-bold text-ink">
                  Đã chuẩn hóa xong tệp Word theo Nghị định 30/2020/NĐ-CP!
                </h3>
                <p className="font-mono text-xs text-ink-muted">
                  {report.filename} · {formatBytes(report.outputSize)} · {report.runsFontUpdated}{' '}
                  vùng chữ đã ép Times New Roman
                </p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => downloadBlob(report.blob, report.filename)}
                className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-contrast hover:bg-accent-hover cursor-pointer"
              >
                <Download className="h-4 w-4" />
                Tải file .DOCX
              </button>
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface px-4 py-2.5 text-sm font-medium text-ink hover:bg-surface-muted cursor-pointer"
              >
                <RotateCcw className="h-4 w-4" />
                Tệp khác
              </button>
            </div>
          </div>

          <div className="overflow-hidden rounded-2xl border border-line bg-surface">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-line bg-surface-muted text-ink-muted">
                <tr>
                  <th className="px-4 py-2.5 font-semibold">Hạng mục kiểm tra</th>
                  <th className="px-4 py-2.5 font-semibold">Trước chuẩn hóa</th>
                  <th className="px-4 py-2.5 font-semibold">Sau chuẩn hóa</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {report.audits.map((row) => (
                  <tr key={row.label}>
                    <td className="px-4 py-2.5 font-medium text-ink">{row.label}</td>
                    <td className="px-4 py-2.5 text-ink-subtle">{row.before}</td>
                    <td className="px-4 py-2.5 font-semibold text-accent-text">{row.after}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <p className="text-xs text-ink-subtle">
            Lưu ý: Nên mở lại bằng Microsoft Word và kiểm tra phần bảng Quốc hiệu / Tiêu ngữ / Chữ ký
            nếu tệp gốc có nhiều định dạng đặc thù.
          </p>
        </div>
      ) : null}
    </div>
  );
}
