'use client';

import {
  DOC_TYPE_LABELS,
  formatNd30Date,
  type Nd30DocumentDraft,
  type Nd30PageSettings,
} from '@/lib/nd30/specs';

interface Nd30A4PreviewProps {
  draft: Nd30DocumentDraft;
  settings: Nd30PageSettings;
}

export function Nd30A4Preview({ draft, settings }: Nd30A4PreviewProps) {
  const docMeta = DOC_TYPE_LABELS[draft.docType];
  const recipients = draft.recipients
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const bodyLines = draft.body
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);
  const ccLines = draft.ccList
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  // Convert mm to % of A4 width (210mm) and height (297mm) so preview scales authentically
  const padTop = `${(settings.topMm / 297) * 100}%`;
  const padBottom = `${(settings.bottomMm / 297) * 100}%`;
  const padLeft = `${(settings.leftMm / 210) * 100}%`;
  const padRight = `${(settings.rightMm / 210) * 100}%`;
  const bodyFontPx = settings.bodyFontSizePt === 14 ? 10.5 : 9.8;

  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-xs text-ink-muted">
        <span className="font-semibold">Xem trước trang A4 (Times New Roman)</span>
        <span className="font-mono text-[11px] text-ink-subtle">
          Lề: {settings.topMm}/{settings.bottomMm}/{settings.leftMm}/{settings.rightMm} mm
        </span>
      </div>

      <div
        className="mx-auto w-full max-w-[540px] overflow-hidden rounded-2xl border border-line-strong bg-white text-black shadow-lg"
        style={{
          aspectRatio: '210 / 297',
          fontFamily: '"Times New Roman", Times, Georgia, serif',
        }}
      >
        <div
          className="flex h-full flex-col overflow-y-auto"
          style={{
            paddingTop: padTop,
            paddingBottom: padBottom,
            paddingLeft: padLeft,
            paddingRight: padRight,
            fontSize: `${bodyFontPx}px`,
            lineHeight: settings.lineSpacing,
          }}
        >
          {/* Header table */}
          <div className="grid grid-cols-12 gap-2 text-center">
            <div className="col-span-5 flex flex-col items-center">
              {draft.parentOrg.trim() ? (
                <p className="text-[0.86em] uppercase leading-tight">
                  {draft.parentOrg.trim()}
                </p>
              ) : null}
              <p className="text-[0.86em] font-bold uppercase leading-tight">
                {draft.issuingOrg.trim() || 'TÊN CƠ QUAN BAN HÀNH'}
              </p>
              <div className="my-1 h-[1px] w-[42%] bg-black" />
              <p className="mt-0.5 text-[0.92em]">
                Số: {draft.docNumber.trim() || '.../...'}
              </p>
              {draft.docType === 'cong-van' && draft.subject.trim() ? (
                <p className="mt-0.5 text-[0.86em] leading-snug">
                  {/^v\/v/i.test(draft.subject.trim())
                    ? draft.subject.trim()
                    : `V/v ${draft.subject.trim()}`}
                </p>
              ) : null}
            </div>

            <div className="col-span-7 flex flex-col items-center">
              <p className="text-[0.86em] font-bold uppercase leading-tight">
                CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM
              </p>
              <p className="text-[0.93em] font-bold leading-tight">
                Độc lập - Tự do - Hạnh phúc
              </p>
              <div className="my-1 h-[1px] w-[62%] bg-black" />
              <p className="mt-0.5 text-[0.93em] italic">
                {formatNd30Date(draft.place, draft.date)}
              </p>
            </div>
          </div>

          {/* Heading & Subject for non-Công văn */}
          {draft.docType !== 'cong-van' ? (
            <div className="mt-4 flex flex-col items-center text-center">
              <p className="text-[1.06em] font-bold uppercase">{docMeta.heading}</p>
              {draft.subject.trim() ? (
                <>
                  <p className="font-bold leading-snug">{draft.subject.trim()}</p>
                  <div className="my-1 h-[1px] w-[28%] bg-black" />
                </>
              ) : null}
            </div>
          ) : (
            <div className="mt-3" />
          )}

          {/* Kính gửi */}
          {recipients.length === 1 ? (
            <p className="my-2 text-center">
              Kính gửi: {recipients[0].replace(/^-\s*/, '')}.
            </p>
          ) : recipients.length > 1 ? (
            <div className="my-2 pl-[18%]">
              <p>Kính gửi:</p>
              <div className="pl-[14%]">
                {recipients.map((rec, i) => (
                  <p key={i}>
                    - {rec.replace(/^-\s*/, '').replace(/[;.]$/, '')}
                    {i === recipients.length - 1 ? '.' : ';'}
                  </p>
                ))}
              </div>
            </div>
          ) : null}

          {/* Body paragraphs */}
          <div className="mt-1 space-y-1.5 text-justify">
            {bodyLines.map((line, i) => {
              if (/^QUYẾT ĐỊNH:$/.test(line)) {
                return (
                  <p key={i} className="my-2 text-center font-bold">
                    {line}
                  </p>
                );
              }
              const article = /^(Điều\s+\d+\.)\s*(.*)$/.exec(line);
              return (
                <p
                  key={i}
                  style={{ textIndent: `${settings.firstLineIndentCm === 1.27 ? 20 : 16}px` }}
                >
                  {article ? (
                    <>
                      <strong>{article[1]} </strong>
                      {article[2]}
                    </>
                  ) : (
                    line
                  )}
                </p>
              );
            })}
          </div>

          {/* Footer: Nơi nhận + Signer */}
          <div className="mt-5 grid grid-cols-2 gap-3">
            <div className="text-left">
              <p className="text-[0.86em] font-bold italic">Nơi nhận:</p>
              <div className="text-[0.78em] leading-snug">
                {(ccLines.length > 0 ? ccLines : ['Như trên;', 'Lưu: VT.']).map((line, i) => (
                  <p key={i}>{line.startsWith('-') ? line : `- ${line}`}</p>
                ))}
              </div>
            </div>

            <div className="flex flex-col items-center text-center">
              {draft.signerAuthority.trim() ? (
                <p className="font-bold uppercase leading-tight">
                  {draft.signerAuthority.trim()}
                </p>
              ) : null}
              <p className="font-bold uppercase leading-tight">
                {draft.signerTitle.trim() || 'CHỨC VỤ NGƯỜI KÝ'}
              </p>
              <div className="h-10" />
              <p className="font-bold">{draft.signerName.trim() || 'Họ và tên'}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
