'use client';

import { useState } from 'react';
import { Check, Copy, Download, Wand2 } from 'lucide-react';
import { downloadBlob } from '@/lib/pdf/common';
import { buildPlainTextDocxBlob } from '@/lib/nd30/docx-builder';
import { normalizeNd30Text, type TextNormalizeResult } from '@/lib/nd30/text-normalizer';
import type { Nd30PageSettings } from '@/lib/nd30/specs';

const SAMPLE_MESSY = `cộng hòa xã hội chủ nghĩa việt nam
Độc lập-Tự do-Hạnh phúc
TP. Hồ Chí Minh, ngày 5 tháng 2 năm 2026

Căn cứ Nghị định số 30/2020/nđ - cp ngày 5 tháng 03 năm 2020 của Chính phủ về công tác văn thư ;
  •   Văn bản   chứa   nhiều khoảng trắng   thừa  , dấu câu đặt sai chỗ :chẳng hạn như ( thế này ).


Đề nghị các đơn vị  triển khai thực hiện nghiêm túc./.`;

export function Nd30TextTab({ settings }: { settings: Nd30PageSettings }) {
  const [input, setInput] = useState(SAMPLE_MESSY);
  const [result, setResult] = useState<TextNormalizeResult | null>(null);
  const [copied, setCopied] = useState(false);

  function handleNormalize() {
    setResult(normalizeNd30Text(input));
  }

  async function handleCopy() {
    if (!result?.text) return;
    try {
      await navigator.clipboard.writeText(result.text);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // Ignore clipboard error
    }
  }

  async function handleExportDocx() {
    const text = result?.text ?? normalizeNd30Text(input).text;
    const blob = await buildPlainTextDocxBlob(text, settings);
    downloadBlob(blob, 'van-ban-chuan-ND30.docx');
  }

  return (
    <div className="space-y-5 rounded-3xl border border-line bg-surface p-5 sm:p-6">
      <div className="grid gap-4 lg:grid-cols-2">
        <label className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
            <span>Văn bản gốc cần soát &amp; chuẩn hóa</span>
            <button
              type="button"
              onClick={() => {
                setInput('');
                setResult(null);
              }}
              className="font-normal text-ink-subtle hover:text-ink cursor-pointer"
            >
              Xóa trắng
            </button>
          </div>
          <textarea
            rows={10}
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Dán nội dung văn bản hành chính vào đây..."
            className="w-full rounded-2xl border border-line-strong bg-canvas p-4 text-sm leading-relaxed text-ink outline-none focus:border-accent"
          />
        </label>

        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-xs font-semibold text-ink-muted">
            <span>Kết quả sau chuẩn hóa</span>
            {result ? (
              <span className="rounded-full bg-accent-soft px-2 py-0.5 font-mono text-[11px] font-semibold text-accent-text">
                {result.stats.totalFixes} chỉnh sửa
              </span>
            ) : null}
          </div>
          <textarea
            readOnly
            rows={10}
            value={result?.text ?? ''}
            placeholder="Nhấn “Chuẩn hóa văn bản” để xem kết quả..."
            className="w-full rounded-2xl border border-line bg-canvas/70 p-4 text-sm leading-relaxed text-ink outline-none"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2.5">
        <button
          type="button"
          disabled={!input.trim()}
          onClick={handleNormalize}
          className="inline-flex items-center gap-2 rounded-full bg-accent px-5 py-2.5 text-sm font-semibold text-accent-contrast hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
        >
          <Wand2 className="h-4 w-4" />
          Chuẩn hóa văn bản
        </button>

        <button
          type="button"
          disabled={!result?.text}
          onClick={() => void handleCopy()}
          className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-canvas px-4 py-2.5 text-sm font-semibold text-ink hover:border-accent hover:text-accent-text disabled:opacity-50 cursor-pointer"
        >
          {copied ? <Check className="h-4 w-4 text-accent" /> : <Copy className="h-4 w-4" />}
          {copied ? 'Đã chép' : 'Sao chép kết quả'}
        </button>

        <button
          type="button"
          disabled={!input.trim()}
          onClick={() => void handleExportDocx()}
          className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-canvas px-4 py-2.5 text-sm font-semibold text-ink hover:border-accent hover:text-accent-text disabled:opacity-50 cursor-pointer"
        >
          <Download className="h-4 w-4" />
          Xuất .DOCX chuẩn lề NĐ 30
        </button>
      </div>

      {result ? (
        <div className="grid grid-cols-2 gap-2.5 rounded-2xl border border-line bg-canvas p-4 text-xs sm:grid-cols-3 lg:grid-cols-6">
          {[
            { label: 'Khoảng trắng thừa', value: result.stats.multiSpacesFixed },
            { label: 'Dấu câu & ngoặc', value: result.stats.punctuationFixed },
            { label: 'Ngày tháng NĐ 30', value: result.stats.datesFixed },
            { label: 'Quốc hiệu / Tiêu ngữ', value: result.stats.mottoFixed },
            { label: 'Gạch đầu dòng', value: result.stats.bulletsFixed },
            { label: 'Dòng trống dư', value: result.stats.emptyLinesCollapsed },
          ].map((stat) => (
            <div key={stat.label} className="rounded-xl bg-surface p-2.5 text-center">
              <p className="font-mono text-lg font-bold text-accent-text">{stat.value}</p>
              <p className="mt-0.5 text-[11px] text-ink-subtle">{stat.label}</p>
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}
