'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  AlignLeft,
  BookOpen,
  ChevronDown,
  ChevronRight,
  ChevronUp,
  FileCheck2,
  FilePlus2,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import { Nd30DocxTab } from './Nd30DocxTab';
import { Nd30BuilderTab } from './Nd30BuilderTab';
import { Nd30TextTab } from './Nd30TextTab';
import {
  createSampleDraft,
  DEFAULT_ND30_SETTINGS,
  DOC_SYSTEM_INFO,
  ND30_REFERENCE_TABLE,
  type Nd30DocSystem,
  type Nd30DocType,
  type Nd30DocumentDraft,
  type Nd30PageSettings,
} from '@/lib/nd30/specs';
import {
  draftKey,
  loadPersistedBundle,
  savePersistedBundle,
  type SavedDocumentSnapshot,
} from '@/lib/nd30/storage';
import { cn } from '@/lib/utils';

type TabId = 'docx' | 'builder' | 'text';

const DEFAULT_SAMPLE_TEXT = `cộng hòa xã hội chủ nghĩa việt nam
Độc lập-Tự do-Hạnh phúc
TP. Hồ Chí Minh, ngày 5 tháng 2 năm 2026

Căn cứ Nghị định số 30/2020/nđ - cp ngày 5 tháng 03 năm 2020 của Chính phủ về công tác văn thư ;
  •   Văn bản   chứa   nhiều khoảng trắng   thừa  , dấu câu đặt sai chỗ :chẳng hạn như ( thế này ).


Đề nghị các đơn vị  triển khai thực hiện nghiêm túc./.`;

const TABS: Array<{ id: TabId; label: string; desc: string; icon: typeof FileCheck2 }> = [
  {
    id: 'docx',
    label: 'Chuẩn hóa file .DOCX',
    desc: 'Tải file Word có sẵn để ép chuẩn lề, font, giãn dòng, số trang',
    icon: FileCheck2,
  },
  {
    id: 'builder',
    label: 'Soạn mới theo mẫu',
    desc: 'Hành chính (30/2020/NĐ-CP) & Văn bản Đảng, tự lưu IndexedDB',
    icon: FilePlus2,
  },
  {
    id: 'text',
    label: 'Soát & chuẩn hóa chữ',
    desc: 'Dán văn bản thô để sửa dấu cách, dấu câu, ngày tháng, Tiêu ngữ',
    icon: AlignLeft,
  },
];

export function Nd30Workbench() {
  const [tab, setTab] = useState<TabId>('builder');
  const [hydrated, setHydrated] = useState(false);
  const [activeSystem, setActiveSystem] = useState<Nd30DocSystem>('hanh-chinh');
  const [activeDocType, setActiveDocType] = useState<Nd30DocType>('cong-van');
  const [settings, setSettings] = useState<Nd30PageSettings>(DEFAULT_ND30_SETTINGS);
  const [drafts, setDrafts] = useState<Record<string, Nd30DocumentDraft>>({});
  const [textCheckerInput, setTextCheckerInput] = useState(DEFAULT_SAMPLE_TEXT);
  const [savedStatus, setSavedStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  const [showRef, setShowRef] = useState(false);

  // Restore saved workspace state from IndexedDB on mount
  useEffect(() => {
    let active = true;
    void loadPersistedBundle().then((bundle) => {
      if (!active) return;
      if (bundle) {
        if (bundle.activeSystem) setActiveSystem(bundle.activeSystem);
        if (bundle.activeDocType) setActiveDocType(bundle.activeDocType);
        if (bundle.settings) setSettings({ ...DEFAULT_ND30_SETTINGS, ...bundle.settings });
        if (bundle.drafts && typeof bundle.drafts === 'object') setDrafts(bundle.drafts);
        if (typeof bundle.textCheckerInput === 'string') {
          setTextCheckerInput(bundle.textCheckerInput);
        }
        setSavedStatus('saved');
      }
      setHydrated(true);
    });
    return () => {
      active = false;
    };
  }, []);

  // Debounced auto-save to IndexedDB whenever user edits drafts/settings/text
  useEffect(() => {
    if (!hydrated) return;
    setSavedStatus('saving');
    const timer = window.setTimeout(() => {
      void savePersistedBundle({
        activeSystem,
        activeDocType,
        settings,
        drafts,
        textCheckerInput,
        updatedAt: Date.now(),
      }).then((ok) => {
        setSavedStatus(ok ? 'saved' : 'idle');
      });
    }, 350);
    return () => window.clearTimeout(timer);
  }, [hydrated, activeSystem, activeDocType, settings, drafts, textCheckerInput]);

  const currentKey = draftKey(activeSystem, activeDocType);
  const currentDraft =
    drafts[currentKey] ?? createSampleDraft(activeDocType, activeSystem);

  function handleSystemChange(nextSystem: Nd30DocSystem) {
    setActiveSystem(nextSystem);
    const allowed = DOC_SYSTEM_INFO[nextSystem].docTypes;
    if (!allowed.includes(activeDocType)) {
      setActiveDocType(allowed[0]);
    }
  }

  function handleDraftChange(next: Nd30DocumentDraft) {
    setDrafts((prev) => ({
      ...prev,
      [draftKey(next.docSystem, next.docType)]: next,
    }));
  }

  function handleResetCurrentTemplate() {
    setDrafts((prev) => {
      const next = { ...prev };
      delete next[currentKey];
      return next;
    });
  }

  function handleLoadSnapshot(snap: SavedDocumentSnapshot) {
    setActiveSystem(snap.docSystem);
    setActiveDocType(snap.docType);
    setSettings({ ...DEFAULT_ND30_SETTINGS, ...snap.settings });
    setDrafts((prev) => ({
      ...prev,
      [draftKey(snap.docSystem, snap.docType)]: snap.draft,
    }));
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-8 sm:px-6 sm:py-12">
      <nav
        aria-label="Breadcrumb"
        className="mb-6 flex flex-wrap items-center gap-1.5 text-xs text-ink-subtle"
      >
        <Link href="/" className="hover:text-accent-text">
          Trang chủ
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-ink">Chuẩn hóa văn bản 30/2020/NĐ-CP &amp; Đảng</span>
      </nav>

      <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div className="space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-text">
            <Sparkles className="h-3.5 w-3.5" />
            Văn bản &amp; Hành chính · Đảng
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Chuẩn hóa văn bản 30/2020/NĐ-CP &amp; Đảng
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
            Hỗ trợ cả <strong>văn bản hành chính</strong> (Nghị định 30/2020/NĐ-CP) và{' '}
            <strong>văn bản của Đảng</strong> (Quy định 399-QĐ/TW &amp; Hướng dẫn 05-HD/VPTW). Tự
            động lưu nháp bằng IndexedDB ngay trên trình duyệt để bạn tái sử dụng bất kỳ lúc nào.
          </p>
        </div>

        <span className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-2xl border border-line-strong bg-surface px-4 py-2.5 text-xs font-medium text-ink-muted md:self-auto">
          <ShieldCheck className="h-4 w-4 text-accent" />
          100% xử lý trên máy bạn
        </span>
      </div>

      {/* Mode tabs */}
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {TABS.map(({ id, label, desc, icon: Icon }) => {
          const active = tab === id;
          return (
            <button
              key={id}
              type="button"
              onClick={() => setTab(id)}
              className={cn(
                'flex items-start gap-3 rounded-2xl border p-4 text-left transition-all cursor-pointer',
                active
                  ? 'border-accent bg-accent-soft/75 ring-1 ring-accent/40 shadow-xs'
                  : 'border-line bg-surface hover:border-line-strong'
              )}
            >
              <span
                className={cn(
                  'inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl',
                  active
                    ? 'bg-accent text-accent-contrast'
                    : 'bg-surface-muted text-ink-muted'
                )}
              >
                <Icon className="h-5 w-5" />
              </span>
              <div>
                <p className="text-sm font-bold text-ink">{label}</p>
                <p className="mt-0.5 text-xs leading-snug text-ink-muted">{desc}</p>
              </div>
            </button>
          );
        })}
      </div>

      {tab === 'docx' ? (
        <Nd30DocxTab settings={settings} onSettingsChange={setSettings} />
      ) : tab === 'builder' ? (
        <Nd30BuilderTab
          docSystem={activeSystem}
          docType={activeDocType}
          draft={currentDraft}
          settings={settings}
          savedStatus={savedStatus}
          onSystemChange={handleSystemChange}
          onDocTypeChange={setActiveDocType}
          onDraftChange={handleDraftChange}
          onResetCurrentTemplate={handleResetCurrentTemplate}
          onSettingsChange={setSettings}
          onLoadSnapshot={handleLoadSnapshot}
        />
      ) : (
        <Nd30TextTab
          settings={settings}
          input={textCheckerInput}
          onInputChange={setTextCheckerInput}
        />
      )}

      {/* Collapsible quick reference table */}
      <div className="mt-8 overflow-hidden rounded-3xl border border-line bg-surface">
        <button
          type="button"
          onClick={() => setShowRef((prev) => !prev)}
          aria-expanded={showRef}
          className="flex w-full items-center justify-between gap-3 px-5 py-4 text-left transition-colors hover:bg-surface-muted/60 cursor-pointer sm:px-6"
        >
          <span className="inline-flex items-center gap-2.5 text-sm font-bold text-ink">
            <BookOpen className="h-4 w-4 text-accent" />
            Bảng tra cứu nhanh thể thức 30/2020/NĐ-CP &amp; Văn bản Đảng (05-HD/VPTW)
          </span>
          {showRef ? (
            <ChevronUp className="h-4 w-4 text-ink-subtle" />
          ) : (
            <ChevronDown className="h-4 w-4 text-ink-subtle" />
          )}
        </button>

        {showRef ? (
          <div className="overflow-x-auto border-t border-line">
            <table className="w-full text-left text-xs sm:text-sm">
              <thead className="bg-surface-muted text-ink-muted">
                <tr>
                  <th className="px-5 py-3 font-semibold">Thành phần thể thức</th>
                  <th className="px-5 py-3 font-semibold">Quy định chuẩn</th>
                  <th className="px-5 py-3 font-semibold">Ghi chú</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-line">
                {ND30_REFERENCE_TABLE.map((row) => (
                  <tr key={row.component}>
                    <td className="whitespace-nowrap px-5 py-2.5 font-semibold text-ink">
                      {row.component}
                    </td>
                    <td className="whitespace-nowrap px-5 py-2.5 font-mono text-xs text-accent-text">
                      {row.spec}
                    </td>
                    <td className="px-5 py-2.5 text-ink-muted">{row.note}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </div>
  );
}
