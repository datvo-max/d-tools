'use client';

import { useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  FileText,
  Layers,
  Loader2,
  Trash2,
} from 'lucide-react';
import { FileDropzone } from '../FileDropzone';
import { ErrorAlert } from '../ErrorAlert';
import { ResultBanner } from '../ResultBanner';
import { formatBytes } from '@/lib/pdf/common';
import { mergePdfs } from '@/lib/pdf/operations';
import { getPdfPageCountQuick } from '@/lib/pdf/render';
import type { PdfOperationResult } from '@/lib/pdf/types';

interface MergeRow {
  id: string;
  file: File;
  pageCount: number | null;
  range: string;
}

export function MergeTool() {
  const [items, setItems] = useState<MergeRow[]>([]);
  const [outputName, setOutputName] = useState('d-tools-merged');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<PdfOperationResult | null>(null);

  async function addFiles(files: File[]) {
    setError(null);
    setResult(null);
    const pdfs = files.filter(
      (f) => f.type === 'application/pdf' || f.name.toLowerCase().endsWith('.pdf')
    );
    if (pdfs.length === 0) {
      setError('Chỉ hỗ trợ tệp định dạng .pdf.');
      return;
    }

    const newRows: MergeRow[] = pdfs.map((file) => ({
      id: `${file.name}-${file.size}-${crypto.randomUUID()}`,
      file,
      pageCount: null,
      range: '',
    }));

    setItems((prev) => [...prev, ...newRows]);

    await Promise.all(
      newRows.map(async (row) => {
        try {
          const count = await getPdfPageCountQuick(row.file);
          setItems((prev) =>
            prev.map((item) => (item.id === row.id ? { ...item, pageCount: count } : item))
          );
        } catch {
          // Encrypted or unreadable PDF will be reported cleanly on merge
        }
      })
    );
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
    setItems((prev) => prev.filter((item) => item.id !== id));
    setResult(null);
  }

  function updateRange(id: string, range: string) {
    setItems((prev) => prev.map((item) => (item.id === id ? { ...item, range } : item)));
    setResult(null);
  }

  async function handleMerge() {
    setBusy(true);
    setError(null);
    setResult(null);
    try {
      const res = await mergePdfs(
        items.map((i) => ({ file: i.file, range: i.range })),
        outputName.trim() || 'd-tools-merged'
      );
      setResult(res);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Có lỗi khi gộp PDF.');
    } finally {
      setBusy(false);
    }
  }

  function resetAll() {
    setItems([]);
    setResult(null);
    setError(null);
  }

  return (
    <div className="space-y-5">
      <FileDropzone
        accept="application/pdf,.pdf"
        multiple
        compact={items.length > 0}
        onFiles={addFiles}
        title={items.length > 0 ? 'Thêm tệp PDF khác để gộp' : 'Kéo thả các tệp PDF vào đây'}
        description="Chọn 2 hoặc nhiều tệp PDF. Bạn có thể đổi thứ tự và chỉ lấy một vài trang từ mỗi tệp."
      />

      {items.length > 0 ? (
        <div className="rounded-3xl border border-line bg-surface p-5 sm:p-6 space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-sm font-bold text-ink">
              Danh sách tệp ({items.length})
            </h2>
            <button
              type="button"
              onClick={resetAll}
              className="text-xs font-medium text-ink-subtle hover:text-red-600 cursor-pointer"
            >
              Xóa tất cả
            </button>
          </div>

          <ul className="space-y-2.5">
            {items.map((item, idx) => (
              <li
                key={item.id}
                className="flex flex-col gap-3 rounded-2xl border border-line bg-canvas p-3.5 sm:flex-row sm:items-center"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3">
                  <span className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-accent-soft font-mono text-xs font-bold text-accent-text">
                    {idx + 1}
                  </span>
                  <FileText className="h-4 w-4 shrink-0 text-accent" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{item.file.name}</p>
                    <p className="font-mono text-xs text-ink-subtle">
                      {formatBytes(item.file.size)}
                      {item.pageCount !== null ? ` · ${item.pageCount} trang` : ''}
                    </p>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 sm:shrink-0">
                  <input
                    type="text"
                    value={item.range}
                    onChange={(e) => updateRange(item.id, e.target.value)}
                    placeholder="Tất cả trang (VD: 1-3)"
                    aria-label={`Khoảng trang cho ${item.file.name}`}
                    className="w-44 rounded-xl border border-line-strong bg-surface px-3 py-1.5 font-mono text-xs text-ink outline-none focus:border-accent"
                  />
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => move(idx, -1)}
                      aria-label="Di chuyển lên"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted hover:border-accent disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronUp className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      disabled={idx === items.length - 1}
                      onClick={() => move(idx, 1)}
                      aria-label="Di chuyển xuống"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted hover:border-accent disabled:opacity-40 cursor-pointer"
                    >
                      <ChevronDown className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => remove(item.id)}
                      aria-label="Xóa tệp"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-line bg-surface text-ink-muted hover:border-red-400 hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </li>
            ))}
          </ul>

          <div className="flex flex-col justify-between gap-4 border-t border-line pt-4 sm:flex-row sm:items-end">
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
              disabled={busy || items.length < 2}
              onClick={handleMerge}
              className="inline-flex items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-contrast shadow-xs transition-colors hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
            >
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Đang gộp PDF...
                </>
              ) : (
                <>
                  <Layers className="h-4 w-4" />
                  Gộp {items.length} tệp PDF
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
