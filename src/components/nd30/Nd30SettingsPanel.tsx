'use client';

import type { Nd30PageSettings } from '@/lib/nd30/specs';

interface Nd30SettingsPanelProps {
  settings: Nd30PageSettings;
  onChange: (next: Nd30PageSettings) => void;
}

export function Nd30SettingsPanel({ settings, onChange }: Nd30SettingsPanelProps) {
  function set<K extends keyof Nd30PageSettings>(key: K, value: Nd30PageSettings[K]) {
    onChange({ ...settings, [key]: value });
  }

  return (
    <div className="space-y-4 rounded-2xl border border-line bg-canvas p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <p className="text-xs font-bold uppercase tracking-wider text-accent-text">
          Thông số kỹ thuật (Biên độ chuẩn NĐ 30/2020)
        </p>
        <span className="font-mono text-[11px] text-ink-subtle">A4 · Times New Roman</span>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <label className="space-y-1">
          <span className="text-[11px] font-medium text-ink-muted">Lề trên (20–25 mm)</span>
          <input
            type="number"
            min={20}
            max={25}
            value={settings.topMm}
            onChange={(e) =>
              set('topMm', Math.max(20, Math.min(25, Number(e.target.value) || 20)))
            }
            className="w-full rounded-xl border border-line-strong bg-surface px-3 py-1.5 font-mono text-xs text-ink outline-none focus:border-accent"
          />
        </label>

        <label className="space-y-1">
          <span className="text-[11px] font-medium text-ink-muted">Lề dưới (20–25 mm)</span>
          <input
            type="number"
            min={20}
            max={25}
            value={settings.bottomMm}
            onChange={(e) =>
              set('bottomMm', Math.max(20, Math.min(25, Number(e.target.value) || 20)))
            }
            className="w-full rounded-xl border border-line-strong bg-surface px-3 py-1.5 font-mono text-xs text-ink outline-none focus:border-accent"
          />
        </label>

        <label className="space-y-1">
          <span className="text-[11px] font-medium text-ink-muted">Lề trái (30–35 mm)</span>
          <input
            type="number"
            min={30}
            max={35}
            value={settings.leftMm}
            onChange={(e) =>
              set('leftMm', Math.max(30, Math.min(35, Number(e.target.value) || 30)))
            }
            className="w-full rounded-xl border border-line-strong bg-surface px-3 py-1.5 font-mono text-xs text-ink outline-none focus:border-accent"
          />
        </label>

        <label className="space-y-1">
          <span className="text-[11px] font-medium text-ink-muted">Lề phải (15–20 mm)</span>
          <input
            type="number"
            min={15}
            max={20}
            value={settings.rightMm}
            onChange={(e) =>
              set('rightMm', Math.max(15, Math.min(20, Number(e.target.value) || 15)))
            }
            className="w-full rounded-xl border border-line-strong bg-surface px-3 py-1.5 font-mono text-xs text-ink outline-none focus:border-accent"
          />
        </label>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <label className="space-y-1">
          <span className="text-[11px] font-medium text-ink-muted">Cỡ chữ nội dung</span>
          <select
            value={settings.bodyFontSizePt}
            onChange={(e) => set('bodyFontSizePt', Number(e.target.value) as 13 | 14)}
            className="w-full rounded-xl border border-line-strong bg-surface px-2.5 py-1.5 text-xs text-ink outline-none focus:border-accent"
          >
            <option value={13}>13 pt</option>
            <option value={14}>14 pt (Phổ biến)</option>
          </select>
        </label>

        <label className="space-y-1">
          <span className="text-[11px] font-medium text-ink-muted">Giãn dòng</span>
          <select
            value={settings.lineSpacing}
            onChange={(e) =>
              set('lineSpacing', Number(e.target.value) as 1.15 | 1.25 | 1.3 | 1.5)
            }
            className="w-full rounded-xl border border-line-strong bg-surface px-2.5 py-1.5 text-xs text-ink outline-none focus:border-accent"
          >
            <option value={1.15}>1.15 lines</option>
            <option value={1.25}>1.25 lines (Chuẩn đẹp)</option>
            <option value={1.3}>1.3 lines</option>
            <option value={1.5}>1.5 lines (Tối đa)</option>
          </select>
        </label>

        <label className="space-y-1">
          <span className="text-[11px] font-medium text-ink-muted">Thụt đầu dòng</span>
          <select
            value={settings.firstLineIndentCm}
            onChange={(e) => set('firstLineIndentCm', Number(e.target.value) as 1.0 | 1.27)}
            className="w-full rounded-xl border border-line-strong bg-surface px-2.5 py-1.5 text-xs text-ink outline-none focus:border-accent"
          >
            <option value={1.27}>1,27 cm (0.5&quot;)</option>
            <option value={1.0}>1,0 cm</option>
          </select>
        </label>

        <label className="space-y-1">
          <span className="text-[11px] font-medium text-ink-muted">Cách đoạn (≥6 pt)</span>
          <input
            type="number"
            min={6}
            max={18}
            value={settings.spacingAfterPt}
            onChange={(e) =>
              set('spacingAfterPt', Math.max(6, Math.min(18, Number(e.target.value) || 6)))
            }
            className="w-full rounded-xl border border-line-strong bg-surface px-3 py-1.5 font-mono text-xs text-ink outline-none focus:border-accent"
          />
        </label>
      </div>

      <label className="flex cursor-pointer items-center gap-2 text-xs text-ink-muted">
        <input
          type="checkbox"
          checked={settings.includePageNumbers}
          onChange={(e) => set('includePageNumbers', e.target.checked)}
          className="h-4 w-4 rounded accent-[#65a30d]"
        />
        Đánh số trang giữa lề trên ({settings.pageNumberSizePt}pt đứng, ẩn trang thứ nhất)
      </label>
    </div>
  );
}
