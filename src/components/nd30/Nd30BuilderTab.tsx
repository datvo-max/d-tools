'use client';

import { useState } from 'react';
import { Download, Loader2 } from 'lucide-react';
import { Nd30A4Preview } from './Nd30A4Preview';
import { Nd30SettingsPanel } from './Nd30SettingsPanel';
import { downloadBlob } from '@/lib/pdf/common';
import { buildNd30DocxBlob } from '@/lib/nd30/docx-builder';
import {
  createSampleDraft,
  DOC_TYPE_LABELS,
  type Nd30DocType,
  type Nd30DocumentDraft,
  type Nd30PageSettings,
} from '@/lib/nd30/specs';
import { cn } from '@/lib/utils';

interface Nd30BuilderTabProps {
  settings: Nd30PageSettings;
  onSettingsChange: (next: Nd30PageSettings) => void;
}

const DOC_TYPES: Nd30DocType[] = ['cong-van', 'quyet-dinh', 'thong-bao', 'to-trinh'];

export function Nd30BuilderTab({ settings, onSettingsChange }: Nd30BuilderTabProps) {
  const [draft, setDraft] = useState<Nd30DocumentDraft>(() => createSampleDraft('cong-van'));
  const [busy, setBusy] = useState(false);

  function switchDocType(nextType: Nd30DocType) {
    setDraft(createSampleDraft(nextType));
  }

  function update<K extends keyof Nd30DocumentDraft>(key: K, value: Nd30DocumentDraft[K]) {
    setDraft((prev) => ({ ...prev, [key]: value }));
  }

  async function handleExport() {
    setBusy(true);
    try {
      const blob = await buildNd30DocxBlob(draft, settings);
      const slug = draft.docType;
      downloadBlob(blob, `${slug}-chuan-ND30.docx`);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 text-xs font-semibold text-ink-muted">Chọn mẫu văn bản:</span>
        {DOC_TYPES.map((type) => (
          <button
            key={type}
            type="button"
            onClick={() => switchDocType(type)}
            className={cn(
              'rounded-full border px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
              draft.docType === type
                ? 'border-accent bg-accent text-accent-contrast'
                : 'border-line bg-surface text-ink-muted hover:border-accent/60 hover:text-ink'
            )}
          >
            {DOC_TYPE_LABELS[type].label}
          </button>
        ))}
      </div>

      <div className="grid gap-6 rounded-3xl border border-line bg-surface p-5 sm:p-6 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1">
              <span className="text-xs font-medium text-ink-muted">Cơ quan chủ quản</span>
              <input
                type="text"
                value={draft.parentOrg}
                onChange={(e) => update('parentOrg', e.target.value)}
                placeholder="Không bắt buộc"
                className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-2 text-xs text-ink outline-none focus:border-accent"
              />
            </label>

            <label className="space-y-1">
              <span className="text-xs font-medium text-ink-muted">Cơ quan ban hành *</span>
              <input
                type="text"
                value={draft.issuingOrg}
                onChange={(e) => update('issuingOrg', e.target.value)}
                className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-2 text-xs text-ink outline-none focus:border-accent"
              />
            </label>

            <label className="space-y-1">
              <span className="text-xs font-medium text-ink-muted">Số, ký hiệu</span>
              <input
                type="text"
                value={draft.docNumber}
                onChange={(e) => update('docNumber', e.target.value)}
                placeholder="VD: 86/PNV-VT"
                className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-2 font-mono text-xs text-ink outline-none focus:border-accent"
              />
            </label>

            <div className="grid grid-cols-2 gap-2">
              <label className="space-y-1">
                <span className="text-xs font-medium text-ink-muted">Địa danh</span>
                <input
                  type="text"
                  value={draft.place}
                  onChange={(e) => update('place', e.target.value)}
                  className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-2 text-xs text-ink outline-none focus:border-accent"
                />
              </label>
              <label className="space-y-1">
                <span className="text-xs font-medium text-ink-muted">Ngày ban hành</span>
                <input
                  type="date"
                  value={draft.date}
                  onChange={(e) => update('date', e.target.value)}
                  className="w-full rounded-xl border border-line-strong bg-canvas px-2.5 py-2 text-xs text-ink outline-none focus:border-accent"
                />
              </label>
            </div>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-ink-muted">
              Trích yếu nội dung ({draft.docType === 'cong-van' ? 'V/v...' : 'Về việc...'})
            </span>
            <input
              type="text"
              value={draft.subject}
              onChange={(e) => update('subject', e.target.value)}
              className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-2 text-xs text-ink outline-none focus:border-accent"
            />
          </label>

          {draft.docType === 'cong-van' || draft.docType === 'to-trinh' ? (
            <label className="block space-y-1">
              <span className="text-xs font-medium text-ink-muted">
                Kính gửi (mỗi dòng 1 cơ quan/đơn vị)
              </span>
              <textarea
                rows={2}
                value={draft.recipients}
                onChange={(e) => update('recipients', e.target.value)}
                className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-2 text-xs text-ink outline-none focus:border-accent"
              />
            </label>
          ) : null}

          <label className="block space-y-1">
            <span className="text-xs font-medium text-ink-muted">
              Nội dung chính (xuống dòng để tách đoạn mới)
            </span>
            <textarea
              rows={7}
              value={draft.body}
              onChange={(e) => update('body', e.target.value)}
              className="w-full rounded-xl border border-line-strong bg-canvas p-3 text-xs leading-relaxed text-ink outline-none focus:border-accent"
            />
          </label>

          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1 sm:row-span-2">
              <span className="text-xs font-medium text-ink-muted">
                Nơi nhận (mỗi dòng 1 mục)
              </span>
              <textarea
                rows={4}
                value={draft.ccList}
                onChange={(e) => update('ccList', e.target.value)}
                className="w-full rounded-xl border border-line-strong bg-canvas p-3 text-xs leading-relaxed text-ink outline-none focus:border-accent"
              />
            </label>

            <div className="space-y-2.5">
              <label className="block space-y-1">
                <span className="text-xs font-medium text-ink-muted">
                  Quyền hạn ký (VD: KT. GIÁM ĐỐC)
                </span>
                <input
                  type="text"
                  value={draft.signerAuthority}
                  onChange={(e) => update('signerAuthority', e.target.value)}
                  placeholder="Không bắt buộc"
                  className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-1.5 text-xs text-ink outline-none focus:border-accent"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-ink-muted">Chức vụ người ký</span>
                <input
                  type="text"
                  value={draft.signerTitle}
                  onChange={(e) => update('signerTitle', e.target.value)}
                  className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-1.5 text-xs text-ink outline-none focus:border-accent"
                />
              </label>

              <label className="block space-y-1">
                <span className="text-xs font-medium text-ink-muted">Họ và tên người ký</span>
                <input
                  type="text"
                  value={draft.signerName}
                  onChange={(e) => update('signerName', e.target.value)}
                  className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-1.5 text-xs text-ink outline-none focus:border-accent"
                />
              </label>
            </div>
          </div>

          <Nd30SettingsPanel settings={settings} onChange={onSettingsChange} />

          <button
            type="button"
            disabled={busy}
            onClick={() => void handleExport()}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-contrast shadow-xs hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
          >
            {busy ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Đang xuất tệp Word...
              </>
            ) : (
              <>
                <Download className="h-4 w-4" />
                Tải file Word (.DOCX) chuẩn NĐ 30/2020
              </>
            )}
          </button>
        </div>

        <div className="xl:col-span-6">
          <div className="xl:sticky xl:top-20">
            <Nd30A4Preview draft={draft} settings={settings} />
          </div>
        </div>
      </div>
    </div>
  );
}
