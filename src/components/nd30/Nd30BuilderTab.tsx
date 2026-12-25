'use client';

import { useEffect, useRef, useState } from 'react';
import {
  BookmarkPlus,
  Calendar,
  Database,
  Download,
  FolderOpen,
  Loader2,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { Nd30A4Preview } from './Nd30A4Preview';
import { Nd30SettingsPanel } from './Nd30SettingsPanel';
import { downloadBlob } from '@/lib/pdf/common';
import { buildNd30DocxBlob } from '@/lib/nd30/docx-builder';
import {
  DOC_SYSTEM_INFO,
  DOC_TYPE_LABELS,
  type Nd30DocSystem,
  type Nd30DocType,
  type Nd30DocumentDraft,
  type Nd30PageSettings,
} from '@/lib/nd30/specs';
import {
  deleteSnapshot,
  listSavedSnapshots,
  saveSnapshot,
  type SavedDocumentSnapshot,
} from '@/lib/nd30/storage';
import { cn } from '@/lib/utils';

interface Nd30BuilderTabProps {
  docSystem: Nd30DocSystem;
  docType: Nd30DocType;
  draft: Nd30DocumentDraft;
  settings: Nd30PageSettings;
  savedStatus: 'idle' | 'saving' | 'saved';
  onSystemChange: (system: Nd30DocSystem) => void;
  onDocTypeChange: (type: Nd30DocType) => void;
  onDraftChange: (next: Nd30DocumentDraft) => void;
  onResetCurrentTemplate: () => void;
  onSettingsChange: (next: Nd30PageSettings) => void;
  onLoadSnapshot: (snap: SavedDocumentSnapshot) => void;
}

function isoToDmy(iso: string): string {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  return m ? `${m[3]}/${m[2]}/${m[1]}` : '';
}

function dmyToIso(dmy: string): string | null {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4})$/.exec(dmy.trim());
  if (!m) return null;
  const d = Number(m[1]);
  const mo = Number(m[2]);
  const y = Number(m[3]);
  if (d < 1 || d > 31 || mo < 1 || mo > 12 || y < 1900 || y > 2200) return null;
  return `${String(y).padStart(4, '0')}-${String(mo).padStart(2, '0')}-${String(d).padStart(2, '0')}`;
}

export function Nd30BuilderTab({
  docSystem,
  docType,
  draft,
  settings,
  savedStatus,
  onSystemChange,
  onDocTypeChange,
  onDraftChange,
  onResetCurrentTemplate,
  onSettingsChange,
  onLoadSnapshot,
}: Nd30BuilderTabProps) {
  const [dateInput, setDateInput] = useState<string>(() => isoToDmy(draft.date));
  const [busy, setBusy] = useState(false);
  const [snapshots, setSnapshots] = useState<SavedDocumentSnapshot[]>([]);
  const [showSavedList, setShowSavedList] = useState(false);
  const [snapshotName, setSnapshotName] = useState('');
  const [justSavedSnap, setJustSavedSnap] = useState(false);
  const pickerRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    setDateInput(isoToDmy(draft.date));
  }, [draft.date]);

  useEffect(() => {
    void listSavedSnapshots().then(setSnapshots);
  }, []);

  function update<K extends keyof Nd30DocumentDraft>(key: K, value: Nd30DocumentDraft[K]) {
    onDraftChange({ ...draft, [key]: value });
  }

  function handleDateTextChange(raw: string) {
    setDateInput(raw);
    const iso = dmyToIso(raw);
    if (iso) update('date', iso);
  }

  function handlePickerChange(iso: string) {
    if (!iso) return;
    update('date', iso);
    setDateInput(isoToDmy(iso));
  }

  async function handleExport() {
    setBusy(true);
    try {
      const blob = await buildNd30DocxBlob(draft, settings);
      const prefix = docSystem === 'dang' ? 'dang-' : '';
      downloadBlob(blob, `${prefix}${draft.docType}-chuan.docx`);
    } finally {
      setBusy(false);
    }
  }

  async function handleSaveSnapshot() {
    const autoLabel =
      snapshotName.trim() ||
      `${DOC_TYPE_LABELS[draft.docType].label} ${draft.docNumber.trim() || ''} — ${draft.subject.trim().slice(0, 42) || 'Bản nháp'}`.trim();

    const snap: SavedDocumentSnapshot = {
      id: `snap-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
      label: autoLabel,
      docSystem,
      docType,
      draft,
      settings,
      savedAt: Date.now(),
    };
    const ok = await saveSnapshot(snap);
    if (ok) {
      setSnapshotName('');
      setJustSavedSnap(true);
      window.setTimeout(() => setJustSavedSnap(false), 1800);
      const next = await listSavedSnapshots();
      setSnapshots(next);
      setShowSavedList(true);
    }
  }

  async function handleDeleteSnapshot(id: string) {
    await deleteSnapshot(id);
    const next = await listSavedSnapshots();
    setSnapshots(next);
  }

  const systemInfo = DOC_SYSTEM_INFO[docSystem];
  const isParty = docSystem === 'dang';
  const showRecipients = docType === 'cong-van' || docType === 'to-trinh';

  return (
    <div className="space-y-5">
      {/* System switcher: Hành chính vs Văn bản của Đảng */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="inline-flex rounded-full border border-line-strong bg-surface p-1">
          {(['hanh-chinh', 'dang'] as const).map((sys) => {
            const active = docSystem === sys;
            return (
              <button
                key={sys}
                type="button"
                onClick={() => onSystemChange(sys)}
                className={cn(
                  'rounded-full px-4 py-1.5 text-xs font-semibold transition-colors cursor-pointer sm:text-sm',
                  active
                    ? 'bg-accent text-accent-contrast shadow-xs'
                    : 'text-ink-muted hover:text-ink'
                )}
              >
                {DOC_SYSTEM_INFO[sys].label}
              </button>
            );
          })}
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-line bg-surface px-3 py-1 text-ink-muted">
            <Database className="h-3.5 w-3.5 text-accent" />
            {savedStatus === 'saving'
              ? 'Đang lưu...'
              : 'Tự lưu trên trình duyệt (IndexedDB)'}
          </span>
          <button
            type="button"
            onClick={() => setShowSavedList((v) => !v)}
            className="inline-flex items-center gap-1.5 rounded-full border border-line-strong bg-surface px-3 py-1 font-semibold text-ink hover:border-accent hover:text-accent-text cursor-pointer"
          >
            <FolderOpen className="h-3.5 w-3.5" />
            Bản nháp ({snapshots.length})
          </button>
        </div>
      </div>

      {/* Basis note + Doc type buttons */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 text-xs font-semibold text-ink-muted">Mẫu văn bản:</span>
          {systemInfo.docTypes.map((type) => (
            <button
              key={`${docSystem}-${type}`}
              type="button"
              onClick={() => onDocTypeChange(type)}
              className={cn(
                'rounded-full border px-3.5 py-1.5 text-xs font-semibold transition-colors cursor-pointer',
                docType === type
                  ? 'border-accent bg-accent-soft text-accent-text ring-1 ring-accent/40'
                  : 'border-line bg-surface text-ink-muted hover:border-accent/60 hover:text-ink'
              )}
            >
              {DOC_TYPE_LABELS[type].label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[11px] text-ink-subtle">
            Căn cứ: <strong className="font-medium text-ink-muted">{systemInfo.legalBasis}</strong>
          </span>
          <button
            type="button"
            onClick={onResetCurrentTemplate}
            title="Khôi phục nội dung mẫu gốc"
            className="inline-flex items-center gap-1 rounded-full border border-line bg-surface px-2.5 py-1 text-[11px] font-medium text-ink-subtle hover:border-line-strong hover:text-ink cursor-pointer"
          >
            <RotateCcw className="h-3 w-3" />
            Mẫu gốc
          </button>
        </div>
      </div>

      {/* Saved drafts library (IndexedDB) */}
      {showSavedList ? (
        <div className="space-y-3 rounded-3xl border border-line-strong bg-surface p-4 sm:p-5">
          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <input
              type="text"
              value={snapshotName}
              onChange={(e) => setSnapshotName(e.target.value)}
              placeholder="Đặt tên bản nháp (để trống sẽ tự lấy theo Số hiệu / Trích yếu)..."
              className="flex-1 rounded-xl border border-line-strong bg-canvas px-3.5 py-2 text-xs text-ink outline-none focus:border-accent"
            />
            <button
              type="button"
              onClick={() => void handleSaveSnapshot()}
              className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full bg-accent px-4 py-2 text-xs font-semibold text-accent-contrast hover:bg-accent-hover cursor-pointer"
            >
              <BookmarkPlus className="h-3.5 w-3.5" />
              {justSavedSnap ? 'Đã lưu bản nháp!' : 'Lưu bản nháp hiện tại'}
            </button>
          </div>

          {snapshots.length === 0 ? (
            <p className="py-2 text-xs text-ink-subtle">
              Chưa có bản nháp nào được lưu. Nhấn <strong>&ldquo;Lưu bản nháp hiện tại&rdquo;</strong>{' '}
              để lưu lại và tái sử dụng sau (dữ liệu nằm ngay trên trình duyệt của bạn).
            </p>
          ) : (
            <ul className="max-h-56 space-y-2 overflow-y-auto pr-1">
              {snapshots.map((snap) => (
                <li
                  key={snap.id}
                  className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-line bg-canvas px-3.5 py-2.5 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-semibold text-ink">{snap.label}</p>
                    <p className="text-[11px] text-ink-subtle">
                      {DOC_SYSTEM_INFO[snap.docSystem].shortLabel} ·{' '}
                      {DOC_TYPE_LABELS[snap.docType].label} ·{' '}
                      {new Date(snap.savedAt).toLocaleString('vi-VN')}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        onLoadSnapshot(snap);
                        setShowSavedList(false);
                      }}
                      className="rounded-full border border-accent/50 bg-accent-soft px-3 py-1 font-semibold text-accent-text hover:bg-accent hover:text-accent-contrast cursor-pointer"
                    >
                      Mở lại
                    </button>
                    <button
                      type="button"
                      onClick={() => void handleDeleteSnapshot(snap.id)}
                      aria-label="Xóa bản nháp"
                      className="inline-flex h-7 w-7 items-center justify-center rounded-full border border-line bg-surface text-ink-subtle hover:border-red-400 hover:text-red-500 cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      ) : null}

      <div className="grid gap-6 rounded-3xl border border-line bg-surface p-5 sm:p-6 xl:grid-cols-12">
        <div className="space-y-4 xl:col-span-6">
          <div className="grid gap-3 sm:grid-cols-2">
            <label className="space-y-1">
              <span className="text-xs font-medium text-ink-muted">
                {isParty ? 'Cấp ủy / Cơ quan cấp trên' : 'Cơ quan chủ quản'}
              </span>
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
              <span className="text-xs font-medium text-ink-muted">
                Số, ký hiệu {isParty ? '(VD: 337-CV/VPTU)' : '(VD: 86/PNV-VT)'}
              </span>
              <input
                type="text"
                value={draft.docNumber}
                onChange={(e) => update('docNumber', e.target.value)}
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
                <div className="relative flex items-center">
                  <input
                    type="text"
                    inputMode="numeric"
                    placeholder="dd/mm/yyyy"
                    value={dateInput}
                    onChange={(e) => handleDateTextChange(e.target.value)}
                    onBlur={() => {
                      const iso = dmyToIso(dateInput);
                      if (iso) setDateInput(isoToDmy(iso));
                    }}
                    className="w-full rounded-xl border border-line-strong bg-canvas py-2 pr-8 pl-2.5 font-mono text-xs text-ink outline-none focus:border-accent"
                  />
                  <button
                    type="button"
                    aria-label="Chọn ngày trên lịch"
                    onClick={() => {
                      const el = pickerRef.current;
                      if (!el) return;
                      if (typeof el.showPicker === 'function') {
                        el.showPicker();
                      } else {
                        el.click();
                      }
                    }}
                    className="absolute right-2 inline-flex h-6 w-6 items-center justify-center rounded-md text-ink-subtle hover:text-accent-text cursor-pointer"
                  >
                    <Calendar className="h-3.5 w-3.5" />
                  </button>
                  <input
                    ref={pickerRef}
                    type="date"
                    tabIndex={-1}
                    aria-hidden="true"
                    value={draft.date}
                    onChange={(e) => handlePickerChange(e.target.value)}
                    className="pointer-events-none absolute right-0 bottom-0 h-0 w-0 opacity-0"
                  />
                </div>
              </label>
            </div>
          </div>

          <label className="block space-y-1">
            <span className="text-xs font-medium text-ink-muted">
              Trích yếu nội dung (
              {docType === 'cong-van' ? (isParty ? 'về việc...' : 'V/v...') : 'Về việc...'})
            </span>
            <input
              type="text"
              value={draft.subject}
              onChange={(e) => update('subject', e.target.value)}
              className="w-full rounded-xl border border-line-strong bg-canvas px-3 py-2 text-xs text-ink outline-none focus:border-accent"
            />
          </label>

          {showRecipients ? (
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
                  Quyền hạn ký {isParty ? '(VD: T/M BAN THƯỜNG VỤ)' : '(VD: KT. GIÁM ĐỐC)'}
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

          <div className="flex flex-col gap-2.5 sm:flex-row">
            <button
              type="button"
              disabled={busy}
              onClick={() => void handleExport()}
              className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-accent px-6 py-3 text-sm font-semibold text-accent-contrast shadow-xs hover:bg-accent-hover disabled:opacity-50 cursor-pointer"
            >
              {busy ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Đang xuất tệp Word...
                </>
              ) : (
                <>
                  <Download className="h-4 w-4" />
                  Tải file Word (.DOCX)
                </>
              )}
            </button>

            <button
              type="button"
              onClick={() => void handleSaveSnapshot()}
              className="inline-flex items-center justify-center gap-1.5 rounded-full border border-line-strong bg-canvas px-5 py-3 text-sm font-semibold text-ink hover:border-accent hover:text-accent-text cursor-pointer"
            >
              <BookmarkPlus className="h-4 w-4" />
              {justSavedSnap ? 'Đã lưu!' : 'Lưu nháp'}
            </button>
          </div>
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
