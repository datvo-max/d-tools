'use client';

import { useState } from 'react';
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
  DEFAULT_ND30_SETTINGS,
  ND30_REFERENCE_TABLE,
  type Nd30PageSettings,
} from '@/lib/nd30/specs';
import { cn } from '@/lib/utils';

type TabId = 'docx' | 'builder' | 'text';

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
    desc: 'Công văn, Quyết định, Thông báo, Tờ trình kèm xem trước A4',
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
  const [tab, setTab] = useState<TabId>('docx');
  const [settings, setSettings] = useState<Nd30PageSettings>(DEFAULT_ND30_SETTINGS);
  const [showRef, setShowRef] = useState(false);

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
        <span className="font-medium text-ink">Chuẩn hóa văn bản 30/2020/NĐ-CP</span>
      </nav>

      <div className="mb-8 flex flex-col justify-between gap-5 md:flex-row md:items-end">
        <div className="space-y-3">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-accent-soft px-3 py-1 text-xs font-semibold text-accent-text">
            <Sparkles className="h-3.5 w-3.5" />
            Văn bản &amp; Hành chính · Phụ lục I
          </span>
          <h1 className="text-3xl font-extrabold tracking-tight text-ink sm:text-4xl">
            Chuẩn hóa văn bản Nghị định 30/2020/NĐ-CP
          </h1>
          <p className="max-w-2xl text-sm leading-relaxed text-ink-muted sm:text-base">
            Tự động kiểm tra và định dạng văn bản hành chính Việt Nam đúng thể thức: khổ A4, lề
            chuẩn, font Times New Roman (Unicode), ngày tháng, Quốc hiệu/Tiêu ngữ và đánh số trang
            giữa lề trên.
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
        <Nd30BuilderTab settings={settings} onSettingsChange={setSettings} />
      ) : (
        <Nd30TextTab settings={settings} />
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
            Bảng tra cứu nhanh thể thức Nghị định 30/2020/NĐ-CP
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
                    <td className="px-5 py-2.5 font-semibold text-ink whitespace-nowrap">
                      {row.component}
                    </td>
                    <td className="px-5 py-2.5 font-mono text-xs text-accent-text whitespace-nowrap">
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
