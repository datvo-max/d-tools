import {
  AlignmentType,
  BorderStyle,
  Document,
  Header,
  LineRuleType,
  Packer,
  PageNumber,
  Paragraph,
  Table,
  TableCell,
  TableRow,
  TextRun,
  UnderlineType,
  WidthType,
} from 'docx';
import {
  cmToTwip,
  DOC_TYPE_LABELS,
  formatNd30Date,
  mmToTwip,
  type Nd30DocumentDraft,
  type Nd30PageSettings,
} from './specs';

const FONT = 'Times New Roman';
const NO_BORDER = { style: BorderStyle.NONE, size: 0, color: 'FFFFFF' } as const;
const NO_BORDERS = {
  top: NO_BORDER,
  bottom: NO_BORDER,
  left: NO_BORDER,
  right: NO_BORDER,
  insideHorizontal: NO_BORDER,
  insideVertical: NO_BORDER,
} as const;
const CELL_NO_BORDERS = {
  top: NO_BORDER,
  bottom: NO_BORDER,
  left: NO_BORDER,
  right: NO_BORDER,
} as const;

/**
 * Measure exact rendered Times New Roman width in twips (1pt = 20 twips).
 * Uses real HTML5 canvas metrics in the browser and falls back to calibrated
 * Times New Roman averages in non-DOM environments.
 */
export function measureTimesNewRomanWidthTwip(
  text: string,
  fontSizePt: number,
  bold = false
): number {
  const sample = text.trim();
  if (!sample) return 0;

  if (typeof document !== 'undefined') {
    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.font = `${bold ? 'bold ' : ''}${fontSizePt}pt "Times New Roman", Times, serif`;
      const px = ctx.measureText(sample).width;
      // CSS 96px = 1 inch = 1440 twips
      return Math.round(px * (1440 / 96));
    }
  }

  // Fallback calibrated estimate for Vietnamese Times New Roman
  const isAllCaps = sample === sample.toUpperCase() && /[A-ZÀ-Ỹ]/.test(sample);
  const avgEm = (isAllCaps ? 0.62 : 0.48) * (bold ? 1.06 : 1);
  return Math.round(sample.length * fontSizePt * avgEm * 20);
}

/**
 * Render a razor-sharp centered horizontal solid line of an EXACT DXA width (twips).
 * Using a 1-cell centered table avoids Word's underline hitting descenders (g, p, đ)
 * and guarantees consistent rule width across Word, LibreOffice, and Google Docs.
 */
function buildExactRuleTable(widthTwip: number, maxWidthTwip?: number): Table {
  const clamped = Math.max(
    280,
    maxWidthTwip ? Math.min(widthTwip, maxWidthTwip) : widthTwip
  );
  return new Table({
    alignment: AlignmentType.CENTER,
    width: { size: clamped, type: WidthType.DXA },
    borders: NO_BORDERS,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: clamped, type: WidthType.DXA },
            margins: { top: 0, bottom: 0, left: 0, right: 0 },
            borders: {
              top: {
                style: BorderStyle.SINGLE,
                size: 6, // 0.75 pt crisp solid line
                color: '000000',
              },
              bottom: NO_BORDER,
              left: NO_BORDER,
              right: NO_BORDER,
            },
            children: [
              new Paragraph({
                spacing: { before: 0, after: 40, line: 20, lineRule: LineRuleType.EXACT },
                children: [new TextRun({ text: '', font: FONT, size: 2 })],
              }),
            ],
          }),
        ],
      }),
    ],
  });
}

function buildPageNumberHeader(sizePt: 13 | 14): Header {
  return new Header({
    children: [
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 0 },
        children: [
          new TextRun({
            children: [PageNumber.CURRENT],
            font: FONT,
            size: sizePt * 2,
            color: '000000',
          }),
        ],
      }),
    ],
  });
}

export async function buildNd30DocxBlob(
  draft: Nd30DocumentDraft,
  settings: Nd30PageSettings
): Promise<Blob> {
  const isParty = draft.docSystem === 'dang';
  const docMeta = DOC_TYPE_LABELS[draft.docType];
  const bodySize = settings.bodyFontSizePt * 2;
  const lineTwip = Math.round(settings.lineSpacing * 240);
  const indentTwip = cmToTwip(settings.firstLineIndentCm);
  const afterTwip = settings.spacingAfterPt * 20;

  // Compute usable A4 content width for clamping rule tables safely inside columns
  const usableWidthTwip = 11906 - mmToTwip(settings.leftMm) - mmToTwip(settings.rightMm);
  const leftColWidthTwip = Math.round(usableWidthTwip * (isParty ? 0.44 : 0.42));
  const rightColWidthTwip = usableWidthTwip - leftColWidthTwip;

  const issuingOrgText = (draft.issuingOrg.trim() || 'TÊN CƠ QUAN BAN HÀNH').toUpperCase();
  const orgFontPt = isParty ? 14 : 12;
  const parentFontPt = isParty ? 14 : 12;
  const issuingRuleTwip = Math.round(
    measureTimesNewRomanWidthTwip(issuingOrgText, orgFontPt, true) * 0.42
  );

  const leftHeaderChildren: Array<Paragraph | Table> = [];
  if (draft.parentOrg.trim()) {
    leftHeaderChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 20 },
        children: [
          new TextRun({
            text: draft.parentOrg.trim().toUpperCase(),
            font: FONT,
            size: parentFontPt * 2,
            color: '000000',
          }),
        ],
      })
    );
  }

  leftHeaderChildren.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 20 },
      children: [
        new TextRun({
          text: issuingOrgText,
          font: FONT,
          size: orgFontPt * 2,
          bold: true,
          color: '000000',
        }),
      ],
    })
  );

  if (isParty) {
    // Văn bản của Đảng: dấu sao (*) đặt cân đối dưới tên cơ quan ban hành
    leftHeaderChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 20, line: 200, lineRule: LineRuleType.AUTO },
        children: [
          new TextRun({
            text: '*',
            font: FONT,
            size: 28, // 14pt
            color: '000000',
          }),
        ],
      })
    );
  } else {
    // 30/2020/NĐ-CP: đường kẻ ngang nét liền dài từ 1/3 đến 1/2 độ dài tên cơ quan
    leftHeaderChildren.push(
      buildExactRuleTable(issuingRuleTwip, leftColWidthTwip - 240)
    );
  }

  const rawDocNo = draft.docNumber.trim() || (isParty ? '...-.../...' : '.../...');
  const numberDisplay = isParty
    ? `Số ${rawDocNo.replace(/^Số:?\s*/i, '')}`
    : `Số: ${rawDocNo.replace(/^Số:?\s*/i, '')}`;

  leftHeaderChildren.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 40, after: 40 },
      children: [
        new TextRun({
          text: numberDisplay,
          font: FONT,
          size: isParty ? 28 : 26, // Đảng 14pt, HC 13pt
          color: '000000',
        }),
      ],
    })
  );

  if (draft.docType === 'cong-van' && draft.subject.trim()) {
    const subj = draft.subject.trim();
    const label = isParty
      ? /^(về việc|v\/v)/i.test(subj)
        ? subj
        : `về việc ${subj}`
      : /^v\/v/i.test(subj)
        ? subj
        : `V/v ${subj}`;

    leftHeaderChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 20, after: 0 },
        children: [
          new TextRun({
            text: label,
            font: FONT,
            size: 24, // 12pt (Đảng: nghiêng, HC: đứng)
            italics: isParty,
            color: '000000',
          }),
        ],
      })
    );
  }

  const rightHeaderChildren: Array<Paragraph | Table> = [];
  if (isParty) {
    const partyTitle = 'ĐẢNG CỘNG SẢN VIỆT NAM';
    const partyTitleRuleTwip = measureTimesNewRomanWidthTwip(partyTitle, 15, true);
    rightHeaderChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 20 },
        children: [
          new TextRun({
            text: partyTitle,
            font: FONT,
            size: 30, // 15pt bold uppercase
            bold: true,
            color: '000000',
          }),
        ],
      }),
      buildExactRuleTable(partyTitleRuleTwip, rightColWidthTwip - 240),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 80, after: 0 },
        children: [
          new TextRun({
            text: formatNd30Date(draft.place, draft.date),
            font: FONT,
            size: 28, // 14pt italic
            italics: true,
            color: '000000',
          }),
        ],
      })
    );
  } else {
    const motto = 'Độc lập - Tự do - Hạnh phúc';
    const mottoRuleTwip = measureTimesNewRomanWidthTwip(motto, 13, true);
    rightHeaderChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 20 },
        children: [
          new TextRun({
            text: 'CỘNG HÒA XÃ HỘI CHỦ NGHĨA VIỆT NAM',
            font: FONT,
            size: 24, // 12pt bold uppercase
            bold: true,
            color: '000000',
          }),
        ],
      }),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 20 },
        children: [
          new TextRun({
            text: motto,
            font: FONT,
            size: 26, // 13pt bold
            bold: true,
            color: '000000',
          }),
        ],
      }),
      // 30/2020/NĐ-CP: đường kẻ ngang liền dài BẰNG 100% dòng Tiêu ngữ
      buildExactRuleTable(mottoRuleTwip, rightColWidthTwip - 240),
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 60, after: 0 },
        children: [
          new TextRun({
            text: formatNd30Date(draft.place, draft.date),
            font: FONT,
            size: 26, // 13pt italic
            italics: true,
            color: '000000',
          }),
        ],
      })
    );
  }

  const headerTable = new Table({
    width: { size: usableWidthTwip, type: WidthType.DXA },
    borders: NO_BORDERS,
    rows: [
      new TableRow({
        children: [
          new TableCell({
            width: { size: leftColWidthTwip, type: WidthType.DXA },
            borders: CELL_NO_BORDERS,
            margins: { top: 0, bottom: 0, left: 0, right: 120 },
            children: leftHeaderChildren,
          }),
          new TableCell({
            width: { size: rightColWidthTwip, type: WidthType.DXA },
            borders: CELL_NO_BORDERS,
            margins: { top: 0, bottom: 0, left: 120, right: 0 },
            children: rightHeaderChildren,
          }),
        ],
      }),
    ],
  });

  const bodyBlocks: Array<Paragraph | Table> = [headerTable];

  if (draft.docType !== 'cong-van') {
    bodyBlocks.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 280, after: 40 },
        children: [
          new TextRun({
            text: docMeta.heading,
            font: FONT,
            size: isParty ? 30 : 28, // Đảng 15pt, HC 14pt
            bold: true,
            color: '000000',
          }),
        ],
      })
    );
    if (draft.subject.trim()) {
      const subj = draft.subject.trim();
      const subjRuleTwip = Math.round(
        measureTimesNewRomanWidthTwip(subj, settings.bodyFontSizePt, true) * 0.42
      );
      bodyBlocks.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 0, after: 40 },
          children: [
            new TextRun({
              text: subj,
              font: FONT,
              size: bodySize,
              bold: true,
              color: '000000',
            }),
          ],
        }),
        buildExactRuleTable(subjRuleTwip, Math.round(usableWidthTwip * 0.55)),
        new Paragraph({ spacing: { before: 80, after: 0 }, children: [] })
      );
    }
  } else {
    bodyBlocks.push(new Paragraph({ spacing: { before: 180, after: 60 }, children: [] }));
  }

  // Kính gửi
  const recipients = draft.recipients
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  if (recipients.length === 1) {
    bodyBlocks.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 60, after: 180, line: lineTwip, lineRule: LineRuleType.AUTO },
        children: [
          new TextRun({
            text: `Kính gửi: ${recipients[0].replace(/^-\s*/, '')}.`,
            font: FONT,
            size: bodySize,
            italics: isParty,
            color: '000000',
          }),
        ],
      })
    );
  } else if (recipients.length > 1) {
    bodyBlocks.push(
      new Paragraph({
        alignment: AlignmentType.LEFT,
        indent: { left: cmToTwip(3.0) },
        spacing: { before: 60, after: 40, line: lineTwip, lineRule: LineRuleType.AUTO },
        children: [
          new TextRun({
            text: 'Kính gửi:',
            font: FONT,
            size: bodySize,
            italics: isParty,
            color: '000000',
          }),
        ],
      })
    );
    recipients.forEach((rec, idx) => {
      const suffix = idx === recipients.length - 1 ? '.' : ';';
      const cleaned = rec.replace(/^-\s*/, '').replace(/[;.]$/, '');
      bodyBlocks.push(
        new Paragraph({
          alignment: AlignmentType.LEFT,
          indent: { left: cmToTwip(4.2) },
          spacing: {
            before: 0,
            after: idx === recipients.length - 1 ? 180 : 40,
            line: lineTwip,
            lineRule: LineRuleType.AUTO,
          },
          children: [
            new TextRun({
              text: `- ${cleaned}${suffix}`,
              font: FONT,
              size: bodySize,
              color: '000000',
            }),
          ],
        })
      );
    });
  }

  // Main body paragraphs
  const contentParagraphs = draft.body
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  for (const para of contentParagraphs) {
    if (/^(QUYẾT ĐỊNH:|QUYẾT NGHỊ:|BAN THƯỜNG VỤ .* QUYẾT ĐỊNH:)$/i.test(para)) {
      bodyBlocks.push(
        new Paragraph({
          alignment: AlignmentType.CENTER,
          spacing: { before: 120, after: 120, line: lineTwip, lineRule: LineRuleType.AUTO },
          children: [
            new TextRun({
              text: para,
              font: FONT,
              size: bodySize,
              bold: true,
              color: '000000',
            }),
          ],
        })
      );
      continue;
    }

    if (/^(I|II|III|IV|V|VI)\.\s+/.test(para)) {
      bodyBlocks.push(
        new Paragraph({
          alignment: AlignmentType.LEFT,
          indent: { firstLine: indentTwip },
          spacing: { before: 80, after: afterTwip, line: lineTwip, lineRule: LineRuleType.AUTO },
          children: [
            new TextRun({
              text: para,
              font: FONT,
              size: bodySize,
              bold: true,
              color: '000000',
            }),
          ],
        })
      );
      continue;
    }

    const articleMatch = /^(Điều\s+\d+\.)\s*(.*)$/.exec(para);
    if (articleMatch) {
      bodyBlocks.push(
        new Paragraph({
          alignment: AlignmentType.JUSTIFIED,
          indent: { firstLine: indentTwip },
          spacing: { before: 0, after: afterTwip, line: lineTwip, lineRule: LineRuleType.AUTO },
          children: [
            new TextRun({
              text: `${articleMatch[1]} `,
              font: FONT,
              size: bodySize,
              bold: true,
              color: '000000',
            }),
            new TextRun({
              text: articleMatch[2],
              font: FONT,
              size: bodySize,
              color: '000000',
            }),
          ],
        })
      );
      continue;
    }

    bodyBlocks.push(
      new Paragraph({
        alignment: AlignmentType.JUSTIFIED,
        indent: { firstLine: indentTwip },
        spacing: { before: 0, after: afterTwip, line: lineTwip, lineRule: LineRuleType.AUTO },
        children: [
          new TextRun({
            text: para,
            font: FONT,
            size: bodySize,
            color: '000000',
          }),
        ],
      })
    );
  }

  // Footer: Nơi nhận + Signer
  const ccLines = draft.ccList
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const leftFooterChildren: Paragraph[] = [
    new Paragraph({
      spacing: { before: 0, after: 40 },
      children: [
        new TextRun({
          text: 'Nơi nhận:',
          font: FONT,
          // Đảng: 14pt đứng gạch chân; Hành chính: 12pt nghiêng đậm
          size: isParty ? 28 : 24,
          bold: !isParty,
          italics: !isParty,
          underline: isParty ? { type: UnderlineType.SINGLE } : undefined,
          color: '000000',
        }),
      ],
    }),
    ...(ccLines.length > 0 ? ccLines : ['Như trên;', 'Lưu: VT.']).map(
      (line) =>
        new Paragraph({
          spacing: { before: 0, after: 20, line: 220, lineRule: LineRuleType.AUTO },
          children: [
            new TextRun({
              text: line.startsWith('-') ? line : `- ${line}`,
              font: FONT,
              // Đảng: 12pt đứng; Hành chính: 11pt đứng
              size: isParty ? 24 : 22,
              color: '000000',
            }),
          ],
        })
    ),
  ];

  const rightFooterChildren: Paragraph[] = [];
  if (draft.signerAuthority.trim()) {
    rightFooterChildren.push(
      new Paragraph({
        alignment: AlignmentType.CENTER,
        spacing: { before: 0, after: 0 },
        children: [
          new TextRun({
            text: draft.signerAuthority.trim().toUpperCase(),
            font: FONT,
            size: bodySize,
            bold: true,
            color: '000000',
          }),
        ],
      })
    );
  }
  rightFooterChildren.push(
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 0 },
      children: [
        new TextRun({
          text: (draft.signerTitle.trim() || 'CHỨC VỤ NGƯỜI KÝ').toUpperCase(),
          font: FONT,
          size: bodySize,
          bold: true,
          color: '000000',
        }),
      ],
    }),
    new Paragraph({ spacing: { before: 640, after: 0 }, children: [] }),
    new Paragraph({
      alignment: AlignmentType.CENTER,
      spacing: { before: 0, after: 0 },
      children: [
        new TextRun({
          text: draft.signerName.trim() || 'Họ và tên',
          font: FONT,
          size: bodySize,
          bold: true,
          color: '000000',
        }),
      ],
    })
  );

  bodyBlocks.push(
    new Paragraph({ spacing: { before: 240, after: 0 }, children: [] }),
    new Table({
      width: { size: usableWidthTwip, type: WidthType.DXA },
      borders: NO_BORDERS,
      rows: [
        new TableRow({
          children: [
            new TableCell({
              width: { size: Math.round(usableWidthTwip / 2), type: WidthType.DXA },
              borders: CELL_NO_BORDERS,
              children: leftFooterChildren,
            }),
            new TableCell({
              width: {
                size: usableWidthTwip - Math.round(usableWidthTwip / 2),
                type: WidthType.DXA,
              },
              borders: CELL_NO_BORDERS,
              children: rightFooterChildren,
            }),
          ],
        }),
      ],
    })
  );

  const doc = new Document({
    creator: 'D-Tools',
    description: isParty
      ? 'Văn bản của Đảng chuẩn hóa theo Quy định 399-QĐ/TW và Hướng dẫn 05-HD/VPTW'
      : 'Văn bản hành chính chuẩn hóa theo Nghị định 30/2020/NĐ-CP',
    sections: [
      {
        properties: {
          titlePage: settings.includePageNumbers,
          page: {
            size: {
              width: 11906,
              height: 16838,
            },
            margin: {
              top: mmToTwip(settings.topMm),
              bottom: mmToTwip(settings.bottomMm),
              left: mmToTwip(settings.leftMm),
              right: mmToTwip(settings.rightMm),
              header: mmToTwip(10),
              footer: mmToTwip(10),
            },
          },
        },
        headers: settings.includePageNumbers
          ? {
              first: new Header({ children: [new Paragraph({ children: [] })] }),
              default: buildPageNumberHeader(settings.pageNumberSizePt),
            }
          : undefined,
        children: bodyBlocks,
      },
    ],
  });

  return Packer.toBlob(doc);
}

export async function buildPlainTextDocxBlob(
  text: string,
  settings: Nd30PageSettings
): Promise<Blob> {
  const bodySize = settings.bodyFontSizePt * 2;
  const lineTwip = Math.round(settings.lineSpacing * 240);
  const indentTwip = cmToTwip(settings.firstLineIndentCm);
  const afterTwip = settings.spacingAfterPt * 20;

  const lines = text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const paragraphs = lines.map(
    (line) =>
      new Paragraph({
        alignment: AlignmentType.JUSTIFIED,
        indent: line.startsWith('-') ? undefined : { firstLine: indentTwip },
        spacing: { before: 0, after: afterTwip, line: lineTwip, lineRule: LineRuleType.AUTO },
        children: [
          new TextRun({
            text: line,
            font: FONT,
            size: bodySize,
            color: '000000',
          }),
        ],
      })
  );

  const doc = new Document({
    creator: 'D-Tools',
    sections: [
      {
        properties: {
          titlePage: settings.includePageNumbers,
          page: {
            size: { width: 11906, height: 16838 },
            margin: {
              top: mmToTwip(settings.topMm),
              bottom: mmToTwip(settings.bottomMm),
              left: mmToTwip(settings.leftMm),
              right: mmToTwip(settings.rightMm),
              header: mmToTwip(10),
              footer: mmToTwip(10),
            },
          },
        },
        headers: settings.includePageNumbers
          ? {
              first: new Header({ children: [new Paragraph({ children: [] })] }),
              default: buildPageNumberHeader(settings.pageNumberSizePt),
            }
          : undefined,
        children: paragraphs.length > 0 ? paragraphs : [new Paragraph({ children: [] })],
      },
    ],
  });

  return Packer.toBlob(doc);
}
